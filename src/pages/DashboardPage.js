import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardConfig, getOrders } from '../services/api';
import { filterOrdersByDate } from '../utils/dashboardUtils';
import WidgetRenderer from '../components/widgets/WidgetRenderer';
import GridLayout from 'react-grid-layout';

const DATE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 Days' },
  { value: 'last30', label: 'Last 30 Days' },
  { value: 'last90', label: 'Last 90 Days' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [orders, setOrders] = useState([]);
  const [dateRange, setDateRange] = useState('all');
  const [cols, setCols] = useState(12);

  useEffect(() => {
    getDashboardConfig().then(r => setConfig(r.data)).catch(() => setConfig({ widgets: [] }));
    getOrders().then(r => setOrders(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setCols(w >= 1024 ? 12 : w >= 768 ? 8 : 4);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const filteredOrders = filterOrdersByDate(orders, dateRange);
  const widgets = config?.widgets || [];

  const layout = widgets.map(w => ({
    i: w.id,
    x: w.x ?? 0,
    y: w.y ?? 0,
    w: Math.min(w.width || 4, cols),
    h: w.height || 4,
    isResizable: false,
    isDraggable: false,
  }));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div className="date-filter-bar">
          <span className="date-filter-label">Show data for</span>
          <select className="form-select" style={{ width: 160 }} value={dateRange} onChange={e => setDateRange(e.target.value)}>
            {DATE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard/configure')}>
          ⚙️ Configure Dashboard
        </button>
      </div>

      {widgets.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <div className="empty-state-title">No widgets configured</div>
            <div className="empty-state-text">Click Configure Dashboard to add charts, tables, and KPIs to your dashboard.</div>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard/configure')}>⚙️ Configure Dashboard</button>
          </div>
        </div>
      ) : (
        <GridLayout
          className="layout"
          layout={layout}
          cols={cols}
          rowHeight={80}
          width={window.innerWidth - 280}
          isDraggable={false}
          isResizable={false}
        >
          {widgets.map(widget => (
            <div key={widget.id}>
              <div className="widget-wrapper" style={{ height: '100%' }}>
                <div className="widget-header">
                  <div className="widget-title">{widget.config?.title || 'Untitled'}</div>
                  {widget.config?.description && <div className="widget-desc">{widget.config.description}</div>}
                </div>
                <div className="widget-body">
                  <WidgetRenderer widget={widget} orders={filteredOrders} />
                </div>
              </div>
            </div>
          ))}
        </GridLayout>
      )}
    </div>
  );
}
