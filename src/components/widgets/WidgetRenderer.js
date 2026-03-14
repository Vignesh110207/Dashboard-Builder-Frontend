import React from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, ScatterChart, Scatter,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LabelList
} from 'recharts';
import { aggregate, groupByField, getChartData, FIELD_MAP, formatValue, getOrderField } from '../../utils/dashboardUtils';

const COLORS = ['#54bd95','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#ec4899','#06b6d4','#84cc16'];

export default function WidgetRenderer({ widget, orders }) {
  const { type, config } = widget;
  if (!config) return <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 24 }}>Configure this widget</div>;

  const color = config.chartColor || '#54bd95';

  if (type === 'kpi') {
    const field = FIELD_MAP[config.selectMetric] || config.selectMetric;
    const val = config.aggregation
      ? aggregate(orders, field, config.aggregation)
      : orders.length;
    return (
      <div className="kpi-card">
        <div className="kpi-value">{formatValue(val, config.dataFormat, config.decimalPrecision)}</div>
        <div className="kpi-label">{config.selectMetric || 'Value'}</div>
      </div>
    );
  }

  if (type === 'bar') {
    const data = getChartData(orders, config.xAxis, config.yAxis);
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="x" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="y" fill={color} radius={[4, 4, 0, 0]}>
            {config.showDataLabel && <LabelList dataKey="y" position="top" style={{ fontSize: 10 }} />}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'line') {
    const data = getChartData(orders, config.xAxis, config.yAxis);
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="x" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="y" stroke={color} strokeWidth={2} dot={{ fill: color }}>
            {config.showDataLabel && <LabelList dataKey="y" position="top" style={{ fontSize: 10 }} />}
          </Line>
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'area') {
    const data = getChartData(orders, config.xAxis, config.yAxis);
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="x" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Area type="monotone" dataKey="y" stroke={color} fill="url(#areaGrad)" strokeWidth={2}>
            {config.showDataLabel && <LabelList dataKey="y" position="top" style={{ fontSize: 10 }} />}
          </Area>
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'scatter') {
    const xF = FIELD_MAP[config.xAxis] || config.xAxis || 'quantity';
    const yF = FIELD_MAP[config.yAxis] || config.yAxis || 'totalAmount';
    const data = orders.map(o => ({ x: Number(o[xF]) || 0, y: Number(o[yF]) || 0 }));
    return (
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="x" name={config.xAxis} tick={{ fontSize: 11 }} />
          <YAxis dataKey="y" name={config.yAxis} tick={{ fontSize: 11 }} />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
          <Scatter data={data} fill={color} />
        </ScatterChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'pie') {
    const field = FIELD_MAP[config.pieData] || config.pieData || 'product';
    const data = groupByField(orders, field);
    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="70%" label>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          {config.showLegend !== false && <Legend />}
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (type === 'table') {
    const cols = config.columns || [];
    const fontSize = config.fontSize || 14;
    const headerBg = config.headerBg || '#54bd95';
    const pageSize = Number(config.pagination) || orders.length;
    let rows = [...orders];

    if (config.sortBy === 'Ascending') rows.sort((a, b) => a.totalAmount - b.totalAmount);
    if (config.sortBy === 'Descending') rows.sort((a, b) => b.totalAmount - a.totalAmount);
    if (config.sortBy === 'Order date') rows.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

    if (config.applyFilter && config.filters?.length) {
      rows = rows.filter(row => config.filters.every(f => {
        const val = String(getOrderField(row, f.field) || '').toLowerCase();
        return val.includes(String(f.value || '').toLowerCase());
      }));
    }

    rows = rows.slice(0, pageSize);
    if (cols.length === 0) return <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', paddingTop: 24 }}>Select columns in settings</div>;

    return (
      <div style={{ overflow: 'auto', height: '100%' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize }}>
          <thead>
            <tr>
              {cols.map(c => (
                <th key={c} style={{ background: headerBg, color: '#fff', padding: '8px 10px', textAlign: 'left', fontSize: fontSize - 1, whiteSpace: 'nowrap' }}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id || i}>
                {cols.map(c => (
                  <td key={c} style={{ padding: '7px 10px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>
                    {getOrderField(row, c)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Unknown widget type: {type}</div>;
}
