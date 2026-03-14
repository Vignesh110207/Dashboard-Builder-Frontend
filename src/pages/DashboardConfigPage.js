import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { v4 as uuid } from 'uuid';
import GridLayout from 'react-grid-layout';
import { getDashboardConfig, saveDashboardConfig, getOrders } from '../services/api';
import WidgetConfigPanel from '../components/dashboard/WidgetConfigPanel';
import WidgetRenderer from '../components/widgets/WidgetRenderer';
import { filterOrdersByDate } from '../utils/dashboardUtils';

const WIDGET_CATALOG = [
  { section: 'Charts', items: [
    { type: 'bar', label: 'Bar Chart', icon: '📊' },
    { type: 'line', label: 'Line Chart', icon: '📈' },
    { type: 'pie', label: 'Pie Chart', icon: '🥧' },
    { type: 'area', label: 'Area Chart', icon: '📉' },
    { type: 'scatter', label: 'Scatter Plot', icon: '🔵' },
  ]},
  { section: 'Tables', items: [
    { type: 'table', label: 'Table', icon: '🗃️' },
  ]},
  { section: 'KPIs', items: [
    { type: 'kpi', label: 'KPI Value', icon: '🔢' },
  ]},
];

const DEFAULT_SIZES = {
  kpi: { w: 2, h: 2 },
  bar: { w: 5, h: 5 },
  line: { w: 5, h: 5 },
  pie: { w: 4, h: 4 },
  area: { w: 5, h: 5 },
  scatter: { w: 5, h: 5 },
  table: { w: 4, h: 4 },
};

const DEFAULT_CONFIG = (type, label) => ({
  title: 'Untitled',
  widgetType: label,
  description: '',
  width: DEFAULT_SIZES[type]?.w || 4,
  height: DEFAULT_SIZES[type]?.h || 4,
});

const DATE_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 Days' },
  { value: 'last30', label: 'Last 30 Days' },
  { value: 'last90', label: 'Last 90 Days' },
];

export default function DashboardConfigPage() {
  const navigate = useNavigate();
  const [widgets, setWidgets] = useState([]);
  const [selectedWidget, setSelectedWidget] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [dateRange, setDateRange] = useState('all');
  const [expandedSections, setExpandedSections] = useState({ Charts: true, Tables: true, KPIs: true });
  const [cols, setCols] = useState(12);
  const [containerWidth, setContainerWidth] = useState(900);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const containerRef = useRef(null);
  const dragItem = useRef(null);

  useEffect(() => {
    getDashboardConfig().then(r => {
      if (r.data?.widgets?.length) setWidgets(r.data.widgets);
    }).catch(() => {});
    getOrders().then(r => setOrders(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setCols(w >= 1024 ? 12 : w >= 768 ? 8 : 4);
      if (containerRef.current) setContainerWidth(containerRef.current.offsetWidth);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const filteredOrders = filterOrdersByDate(orders, dateRange);

  const addWidget = (type, label) => {
    const defSize = DEFAULT_SIZES[type] || { w: 4, h: 4 };
    const newW = {
      id: uuid(),
      type,
      x: 0,
      y: Infinity,
      width: defSize.w,
      height: defSize.h,
      config: DEFAULT_CONFIG(type, label),
    };
    setWidgets(prev => [...prev, newW]);
  };

  const removeWidget = (id) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
    if (selectedWidget?.id === id) { setPanelOpen(false); setSelectedWidget(null); }
    setDeleteConfirm(null);
    toast.info('Widget removed');
  };

  const openSettings = (widget) => {
    setSelectedWidget(widget);
    setPanelOpen(true);
  };

  const updateWidgetConfig = (id, newConfig) => {
    setWidgets(prev => prev.map(w => {
      if (w.id !== id) return w;
      return {
        ...w,
        width: newConfig.width || w.width,
        height: newConfig.height || w.height,
        config: newConfig,
      };
    }));
    setSelectedWidget(prev => prev ? { ...prev, config: newConfig, width: newConfig.width, height: newConfig.height } : null);
  };

  const onLayoutChange = (layout) => {
    setWidgets(prev => prev.map(w => {
      const l = layout.find(l => l.i === w.id);
      if (!l) return w;
      return { ...w, x: l.x, y: l.y };
    }));
  };

  const handleSave = async () => {
    try {
      await saveDashboardConfig({ widgets });
      toast.success('Dashboard saved!');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to save dashboard');
    }
  };

  const layout = widgets.map(w => ({
    i: w.id,
    x: w.x ?? 0,
    y: w.y ?? 0,
    w: Math.min(w.width || 4, cols),
    h: w.height || 4,
  }));

  const toggleSection = (s) => setExpandedSections(prev => ({ ...prev, [s]: !prev[s] }));

  const handleDragStart = (type, label) => { dragItem.current = { type, label }; };

  const handleCanvasDrop = (e) => {
    e.preventDefault();
    if (dragItem.current) {
      addWidget(dragItem.current.type, dragItem.current.label);
      dragItem.current = null;
    }
  };

  return (
    <div style={{ display: 'flex', gap: 20, height: 'calc(100vh - 120px)' }}>
      {/* Left: Widget Catalog */}
      <div style={{ width: 220, flexShrink: 0 }}>
        <div className="card" style={{ height: '100%', padding: 16, overflow: 'auto' }}>
          <div style={{ fontWeight: 700, fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--text-muted)', marginBottom: 12 }}>Widgets</div>
          {WIDGET_CATALOG.map(sec => (
            <div key={sec.section} className="widget-list-section">
              <div className="widget-list-header" onClick={() => toggleSection(sec.section)}>
                <span style={{ flex: 1 }}>{sec.section}</span>
                <span>{expandedSections[sec.section] ? '▾' : '▸'}</span>
              </div>
              {expandedSections[sec.section] && (
                <div className="widget-list-items">
                  {sec.items.map(item => (
                    <div
                      key={item.type}
                      className="widget-list-item"
                      draggable
                      onDragStart={() => handleDragStart(item.type, item.label)}
                      onClick={() => addWidget(item.type, item.label)}
                    >
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div style={{ marginTop: 16, padding: '10px', background: 'var(--primary-light)', borderRadius: 8, fontSize: 12, color: 'var(--primary)', textAlign: 'center' }}>
            Drag or click to add widgets
          </div>
        </div>
      </div>

      {/* Center: Canvas */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="date-filter-bar">
            <span className="date-filter-label">Show data for</span>
            <select className="form-select" style={{ width: 150 }} value={dateRange} onChange={e => setDateRange(e.target.value)}>
              {DATE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }} />
          <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>💾 Save Configuration</button>
        </div>

        <div
          ref={containerRef}
          className="dashboard-canvas"
          style={{ flex: 1, overflow: 'auto' }}
          onDragOver={e => e.preventDefault()}
          onDrop={handleCanvasDrop}
        >
          {widgets.length === 0 && (
            <div className="empty-state" style={{ padding: 40 }}>
              <div className="empty-state-icon">🧩</div>
              <div className="empty-state-title">Drop widgets here</div>
              <div className="empty-state-text">Drag from the left panel or click a widget to add it.</div>
            </div>
          )}
          <GridLayout
            className="layout"
            layout={layout}
            cols={cols}
            rowHeight={80}
            width={containerWidth - 32}
            onLayoutChange={onLayoutChange}
            draggableHandle=".widget-header"
          >
            {widgets.map(widget => (
              <div key={widget.id}>
                <div className="widget-wrapper" style={{ height: '100%' }}>
                  <div className="widget-overlay">
                    <button className="widget-action-btn" title="Settings" onClick={() => openSettings(widget)}>⚙️</button>
                    <button className="widget-action-btn" title="Delete" onClick={() => setDeleteConfirm(widget)}>🗑️</button>
                  </div>
                  <div className="widget-header" style={{ cursor: 'grab' }}>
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
        </div>
      </div>

      {/* Right: Config Panel */}
      <div className={`side-panel ${panelOpen ? 'open' : ''}`}>
        {selectedWidget && (
          <WidgetConfigPanel
            widget={selectedWidget}
            onClose={() => { setPanelOpen(false); setSelectedWidget(null); }}
            onUpdate={updateWidgetConfig}
          />
        )}
      </div>

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <span className="modal-title">Remove Widget</span>
              <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p>Remove <strong>{deleteConfirm.config?.title || 'this widget'}</strong> from the dashboard?</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => removeWidget(deleteConfirm.id)}>Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
