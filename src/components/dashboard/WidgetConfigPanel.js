import React, { useState, useEffect } from 'react';

const CHART_AXIS_OPTIONS = ['Product', 'Quantity', 'Unit price', 'Total amount', 'Status', 'Created by', 'Duration'];
const PIE_OPTIONS = ['Product', 'Quantity', 'Unit price', 'Total amount', 'Status', 'Created by'];
const METRIC_OPTIONS = ['Customer ID','Customer name','Email id','Address','Order date','Product','Created by','Status','Total amount','Unit price','Quantity'];
const NUMERIC_FIELDS = ['Total amount','Unit price','Quantity'];
const TABLE_COLUMNS = ['Customer ID','Customer name','Email id','Phone number','Address','Order ID','Order date','Product','Quantity','Unit price','Total amount','Status','Created by'];

export default function WidgetConfigPanel({ widget, onClose, onUpdate }) {
  const [cfg, setCfg] = useState(widget.config || {});
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

  useEffect(() => { setCfg(widget.config || {}); }, [widget.id]);

  const set = (key, val) => setCfg(prev => ({ ...prev, [key]: val }));

  const handleApply = () => { onUpdate(widget.id, cfg); };

  const isChart = ['bar','line','area','scatter'].includes(widget.type);
  const isPie = widget.type === 'pie';
  const isTable = widget.type === 'table';
  const isKPI = widget.type === 'kpi';

  const numericDisabled = cfg.selectMetric && !NUMERIC_FIELDS.includes(cfg.selectMetric);

  return (
    <>
      <div className="side-panel-header">
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Widget Settings</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{cfg.widgetType || widget.type}</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
      </div>
      <div className="side-panel-body">
        {/* Common fields */}
        <div className="form-group">
          <label className="form-label">Widget Title<span className="required">*</span></label>
          <input className="form-input" value={cfg.title || ''} onChange={e => set('title', e.target.value)} placeholder="Untitled" />
        </div>
        <div className="form-group">
          <label className="form-label">Widget Type</label>
          <input className="form-input" readOnly value={cfg.widgetType || widget.type} style={{ background: 'var(--bg)' }} />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={cfg.description || ''} onChange={e => set('description', e.target.value)} rows={2} />
        </div>

        {/* Widget Size */}
        <div className="form-section-title">Widget Size</div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Width (Columns)<span className="required">*</span></label>
            <input type="number" min="1" max="12" className="form-input" value={cfg.width || ''} onChange={e => set('width', Math.max(1, Number(e.target.value)))} />
          </div>
          <div className="form-group">
            <label className="form-label">Height (Rows)<span className="required">*</span></label>
            <input type="number" min="1" className="form-input" value={cfg.height || ''} onChange={e => set('height', Math.max(1, Number(e.target.value)))} />
          </div>
        </div>

        {/* KPI Settings */}
        {isKPI && (
          <>
            <div className="form-section-title">Data Settings</div>
            <div className="form-group">
              <label className="form-label">Select Metric<span className="required">*</span></label>
              <select className="form-select" value={cfg.selectMetric || ''} onChange={e => set('selectMetric', e.target.value)}>
                <option value="">Select</option>
                {METRIC_OPTIONS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Aggregation<span className="required">*</span></label>
              <select className="form-select" value={cfg.aggregation || ''} disabled={numericDisabled} onChange={e => set('aggregation', e.target.value)}>
                <option value="">Select</option>
                {['Sum','Average','Count'].map(a => <option key={a}>{a}</option>)}
              </select>
              {numericDisabled && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Only numeric fields support aggregation</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Data Format<span className="required">*</span></label>
              <select className="form-select" value={cfg.dataFormat || 'Number'} onChange={e => set('dataFormat', e.target.value)}>
                {['Number','Currency'].map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Decimal Precision<span className="required">*</span></label>
              <input type="number" min="0" className="form-input" value={cfg.decimalPrecision ?? 0} onChange={e => set('decimalPrecision', Math.max(0, Number(e.target.value)))} />
            </div>
          </>
        )}

        {/* Chart Settings */}
        {isChart && (
          <>
            <div className="form-section-title">Data Settings</div>
            <div className="form-group">
              <label className="form-label">X-Axis Data<span className="required">*</span></label>
              <select className="form-select" value={cfg.xAxis || ''} onChange={e => set('xAxis', e.target.value)}>
                <option value="">Select</option>
                {CHART_AXIS_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Y-Axis Data<span className="required">*</span></label>
              <select className="form-select" value={cfg.yAxis || ''} onChange={e => set('yAxis', e.target.value)}>
                <option value="">Select</option>
                {CHART_AXIS_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-section-title">Styling</div>
            <div className="form-group">
              <label className="form-label">Chart Color</label>
              <div className="color-picker-row">
                <div
                  className="color-swatch"
                  style={{ background: cfg.chartColor || '#54bd95' }}
                  onClick={() => setColorPickerOpen(v => !v)}
                />
                <input
                  className="form-input color-hex"
                  value={cfg.chartColor || '#54bd95'}
                  onChange={e => set('chartColor', e.target.value)}
                  placeholder="#54bd95"
                />
              </div>
              {colorPickerOpen && (
                <input type="color" value={cfg.chartColor || '#54bd95'}
                  onChange={e => { set('chartColor', e.target.value); }}
                  style={{ marginTop: 8, width: '100%', height: 40, border: 'none', cursor: 'pointer', borderRadius: 6 }}
                />
              )}
            </div>
            <div className="form-group">
              <label className="form-checkbox">
                <input type="checkbox" checked={cfg.showDataLabel || false} onChange={e => set('showDataLabel', e.target.checked)} />
                Show data labels
              </label>
            </div>
          </>
        )}

        {/* Pie Chart */}
        {isPie && (
          <>
            <div className="form-section-title">Data Settings</div>
            <div className="form-group">
              <label className="form-label">Chart Data<span className="required">*</span></label>
              <select className="form-select" value={cfg.pieData || ''} onChange={e => set('pieData', e.target.value)}>
                <option value="">Select</option>
                {PIE_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-checkbox">
                <input type="checkbox" checked={cfg.showLegend !== false} onChange={e => set('showLegend', e.target.checked)} />
                Show legend
              </label>
            </div>
          </>
        )}

        {/* Table */}
        {isTable && (
          <>
            <div className="form-section-title">Data Settings</div>
            <div className="form-group">
              <label className="form-label">Choose Columns<span className="required">*</span></label>
              <div className="multiselect">
                {TABLE_COLUMNS.map(col => (
                  <label key={col} className="multiselect-item">
                    <input
                      type="checkbox"
                      checked={(cfg.columns || []).includes(col)}
                      onChange={e => {
                        const cols = cfg.columns || [];
                        set('columns', e.target.checked ? [...cols, col] : cols.filter(c => c !== col));
                      }}
                      style={{ accentColor: 'var(--primary)' }}
                    />
                    {col}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Sort By</label>
              <select className="form-select" value={cfg.sortBy || ''} onChange={e => set('sortBy', e.target.value)}>
                <option value="">None</option>
                {['Ascending','Descending','Order date'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Pagination</label>
              <select className="form-select" value={cfg.pagination || ''} onChange={e => set('pagination', e.target.value)}>
                <option value="">None</option>
                {['5','10','15'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-checkbox">
                <input type="checkbox" checked={cfg.applyFilter || false} onChange={e => set('applyFilter', e.target.checked)} />
                Apply Filter
              </label>
            </div>
            {cfg.applyFilter && (
              <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 8, marginTop: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Filters</div>
                {(cfg.filters || []).map((f, i) => (
                  <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                    <select className="form-select" style={{ flex: 1, fontSize: 12 }} value={f.field || ''} onChange={e => {
                      const filters = [...(cfg.filters || [])];
                      filters[i] = { ...filters[i], field: e.target.value };
                      set('filters', filters);
                    }}>
                      <option value="">Field</option>
                      {TABLE_COLUMNS.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <input className="form-input" style={{ flex: 1, fontSize: 12 }} placeholder="Value" value={f.value || ''} onChange={e => {
                      const filters = [...(cfg.filters || [])];
                      filters[i] = { ...filters[i], value: e.target.value };
                      set('filters', filters);
                    }} />
                    <button className="btn btn-ghost btn-sm" onClick={() => {
                      const filters = (cfg.filters || []).filter((_, j) => j !== i);
                      set('filters', filters);
                    }}>✕</button>
                  </div>
                ))}
                <button className="btn btn-secondary btn-sm" onClick={() => set('filters', [...(cfg.filters || []), { field: '', value: '' }])}>+ Add Filter</button>
              </div>
            )}
            <div className="form-section-title">Styling</div>
            <div className="form-group">
              <label className="form-label">Font Size (12–18)</label>
              <input type="number" min="12" max="18" className="form-input" value={cfg.fontSize || 14} onChange={e => set('fontSize', Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">Header Background</label>
              <div className="color-picker-row">
                <div className="color-swatch" style={{ background: cfg.headerBg || '#54bd95' }} />
                <input className="form-input color-hex" value={cfg.headerBg || '#54bd95'} onChange={e => set('headerBg', e.target.value)} />
              </div>
            </div>
          </>
        )}
      </div>
      <div className="side-panel-footer">
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleApply}>Apply</button>
      </div>
    </>
  );
}
