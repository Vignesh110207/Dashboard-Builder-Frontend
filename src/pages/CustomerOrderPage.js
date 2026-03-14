import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { getOrders, createOrder, updateOrder, deleteOrder } from '../services/api';
import { PRODUCTS, STATUSES, CREATED_BY_OPTIONS, COUNTRIES } from '../utils/dashboardUtils';

const EMPTY_FORM = {
  firstName: '', lastName: '', email: '', phone: '',
  streetAddress: '', city: '', state: '', postalCode: '', country: '',
  product: '', quantity: 1, unitPrice: '', status: 'Pending', createdBy: '',
};

const FIELD_REQUIRED = Object.keys(EMPTY_FORM).filter(k => k !== 'status');

export default function CustomerOrderPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editOrder, setEditOrder] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [contextMenu, setContextMenu] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const contextRef = useRef(null);

  useEffect(() => { fetchOrders(); }, []);

  useEffect(() => {
    const handler = (e) => {
      if (contextRef.current && !contextRef.current.contains(e.target)) setContextMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setEditOrder(null);
    setShowModal(true);
  };

  const openEdit = (order) => {
    setForm({
      firstName: order.firstName || '',
      lastName: order.lastName || '',
      email: order.email || '',
      phone: order.phone || '',
      streetAddress: order.streetAddress || '',
      city: order.city || '',
      state: order.state || '',
      postalCode: order.postalCode || '',
      country: order.country || '',
      product: order.product || '',
      quantity: order.quantity || 1,
      unitPrice: order.unitPrice || '',
      status: order.status || 'Pending',
      createdBy: order.createdBy || '',
    });
    setErrors({});
    setEditOrder(order);
    setShowModal(true);
    setContextMenu(null);
  };

  const handleChange = (field, val) => {
    setForm(prev => {
      const next = { ...prev, [field]: val };
      if (field === 'quantity' || field === 'unitPrice') {
        next.totalAmount = (Number(next.quantity) * Number(next.unitPrice)) || 0;
      }
      return next;
    });
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    const required = Object.keys(EMPTY_FORM).filter(k => k !== 'totalAmount');
    required.forEach(key => {
      const val = form[key];
      if (val === '' || val === null || val === undefined) errs[key] = 'Please fill the field';
    });
    return errs;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    const payload = {
      ...form,
      totalAmount: Number(form.quantity) * Number(form.unitPrice),
      customerName: `${form.firstName} ${form.lastName}`,
    };
    try {
      if (editOrder) {
        await updateOrder(editOrder.id, payload);
        toast.success('Order updated');
      } else {
        await createOrder(payload);
        toast.success('Order created');
      }
      setShowModal(false);
      fetchOrders();
    } catch {
      toast.error('Failed to save order');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteOrder(id);
      toast.success('Order deleted');
      setShowDeleteConfirm(null);
      setContextMenu(null);
      fetchOrders();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const openContextMenu = (e, order) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, order });
  };

  const statusBadge = (s) => {
    const cls = s === 'Pending' ? 'pending' : s === 'In progress' ? 'in-progress' : 'completed';
    return <span className={`badge badge-${cls}`}>{s}</span>;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Customer Orders</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{orders.length} records</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Create Order</button>
      </div>

      {loading ? (
        <div className="empty-state"><div className="empty-state-icon">⏳</div><div>Loading...</div></div>
      ) : orders.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <div className="empty-state-title">No orders yet</div>
            <div className="empty-state-text">Click Create Order to add your first customer order.</div>
            <button className="btn btn-primary" onClick={openCreate}>+ Create Order</button>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th><th>Customer</th><th>Email</th><th>Product</th>
                <th>Qty</th><th>Unit Price</th><th>Total</th><th>Status</th>
                <th>Created By</th><th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o, i) => (
                <tr key={o.id} onContextMenu={(e) => openContextMenu(e, o)}>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>{o.firstName} {o.lastName}</td>
                  <td>{o.email}</td>
                  <td>{o.product}</td>
                  <td>{o.quantity}</td>
                  <td>${Number(o.unitPrice).toFixed(2)}</td>
                  <td style={{ fontWeight: 700 }}>${Number(o.totalAmount).toFixed(2)}</td>
                  <td>{statusBadge(o.status)}</td>
                  <td>{o.createdBy}</td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={(e) => openContextMenu(e, o)}>⋯</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          ref={contextRef}
          className="context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
          <div className="context-menu-item" onClick={() => openEdit(contextMenu.order)}>✏️ Edit</div>
          <div className="context-menu-item danger" onClick={() => { setShowDeleteConfirm(contextMenu.order); setContextMenu(null); }}>🗑️ Delete</div>
        </div>
      )}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <span className="modal-title">Confirm Delete</span>
              <button className="btn btn-ghost" onClick={() => setShowDeleteConfirm(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this order for <strong>{showDeleteConfirm.firstName} {showDeleteConfirm.lastName}</strong>? This cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(showDeleteConfirm.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{editOrder ? 'Edit Order' : 'Create Order'}</span>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-section-title">Customer Information</div>
              <div className="form-row">
                {[['firstName','First Name'],['lastName','Last Name']].map(([k,l]) => (
                  <div className="form-group" key={k}>
                    <label className="form-label">{l}<span className="required">*</span></label>
                    <input className={`form-input${errors[k]?' error':''}`} value={form[k]} onChange={e=>handleChange(k,e.target.value)} />
                    {errors[k] && <div className="form-error">{errors[k]}</div>}
                  </div>
                ))}
              </div>
              <div className="form-row">
                {[['email','Email ID'],['phone','Phone Number']].map(([k,l]) => (
                  <div className="form-group" key={k}>
                    <label className="form-label">{l}<span className="required">*</span></label>
                    <input className={`form-input${errors[k]?' error':''}`} value={form[k]} onChange={e=>handleChange(k,e.target.value)} />
                    {errors[k] && <div className="form-error">{errors[k]}</div>}
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label className="form-label">Street Address<span className="required">*</span></label>
                <input className={`form-input${errors.streetAddress?' error':''}`} value={form.streetAddress} onChange={e=>handleChange('streetAddress',e.target.value)} />
                {errors.streetAddress && <div className="form-error">{errors.streetAddress}</div>}
              </div>
              <div className="form-row">
                {[['city','City'],['state','State / Province'],['postalCode','Postal Code']].map(([k,l]) => (
                  <div className="form-group" key={k}>
                    <label className="form-label">{l}<span className="required">*</span></label>
                    <input className={`form-input${errors[k]?' error':''}`} value={form[k]} onChange={e=>handleChange(k,e.target.value)} />
                    {errors[k] && <div className="form-error">{errors[k]}</div>}
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label className="form-label">Country<span className="required">*</span></label>
                <select className={`form-select${errors.country?' error':''}`} value={form.country} onChange={e=>handleChange('country',e.target.value)}>
                  <option value="">Select country</option>
                  {COUNTRIES.map(c=><option key={c}>{c}</option>)}
                </select>
                {errors.country && <div className="form-error">{errors.country}</div>}
              </div>

              <div className="form-section-title">Order Information</div>
              <div className="form-group">
                <label className="form-label">Choose Product<span className="required">*</span></label>
                <select className={`form-select${errors.product?' error':''}`} value={form.product} onChange={e=>handleChange('product',e.target.value)}>
                  <option value="">Select product</option>
                  {PRODUCTS.map(p=><option key={p}>{p}</option>)}
                </select>
                {errors.product && <div className="form-error">{errors.product}</div>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Quantity<span className="required">*</span></label>
                  <input type="number" min="1" className={`form-input${errors.quantity?' error':''}`} value={form.quantity} onChange={e=>handleChange('quantity',Math.max(1,Number(e.target.value)))} />
                  {errors.quantity && <div className="form-error">{errors.quantity}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Unit Price ($)<span className="required">*</span></label>
                  <input type="number" min="0" className={`form-input${errors.unitPrice?' error':''}`} value={form.unitPrice} onChange={e=>handleChange('unitPrice',e.target.value)} />
                  {errors.unitPrice && <div className="form-error">{errors.unitPrice}</div>}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Total Amount</label>
                <input className="form-input" readOnly value={`$${(Number(form.quantity)*Number(form.unitPrice)||0).toFixed(2)}`} style={{background:'var(--bg)',color:'var(--text-muted)'}} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Status<span className="required">*</span></label>
                  <select className="form-select" value={form.status} onChange={e=>handleChange('status',e.target.value)}>
                    {STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Created By<span className="required">*</span></label>
                  <select className={`form-select${errors.createdBy?' error':''}`} value={form.createdBy} onChange={e=>handleChange('createdBy',e.target.value)}>
                    <option value="">Select</option>
                    {CREATED_BY_OPTIONS.map(c=><option key={c}>{c}</option>)}
                  </select>
                  {errors.createdBy && <div className="form-error">{errors.createdBy}</div>}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
