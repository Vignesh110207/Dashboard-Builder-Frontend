import { parseISO, isToday, subDays, isAfter } from 'date-fns';

export const PRODUCTS = [
  'Fiber Internet 300 Mbps',
  '5G Unlimited Mobile Plan',
  'Fiber Internet 1 Gbps',
  'Business Internet 500 Mbps',
  'VoIP Corporate Package',
];

export const STATUSES = ['Pending', 'In progress', 'Completed'];
export const CREATED_BY_OPTIONS = [
  'Mr. Michael Harris', 'Mr. Ryan Cooper', 'Ms. Olivia Carter', 'Mr. Lucas Martin',
];
export const COUNTRIES = ['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong'];

export const filterOrdersByDate = (orders, range) => {
  if (!range || range === 'all') return orders;
  const now = new Date();
  return orders.filter(o => {
    const date = o.orderDate ? parseISO(o.orderDate) : null;
    if (!date) return true;
    if (range === 'today') return isToday(date);
    if (range === 'last7') return isAfter(date, subDays(now, 7));
    if (range === 'last30') return isAfter(date, subDays(now, 30));
    if (range === 'last90') return isAfter(date, subDays(now, 90));
    return true;
  });
};

export const aggregate = (orders, field, agg) => {
  const vals = orders.map(o => Number(o[field])).filter(v => !isNaN(v));
  if (vals.length === 0) return 0;
  if (agg === 'Sum') return vals.reduce((a, b) => a + b, 0);
  if (agg === 'Average') return vals.reduce((a, b) => a + b, 0) / vals.length;
  if (agg === 'Count') return vals.length;
  return 0;
};

export const groupByField = (orders, field) => {
  const map = {};
  orders.forEach(o => {
    const key = o[field] || 'Unknown';
    map[key] = (map[key] || 0) + 1;
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
};

export const getChartData = (orders, xField, yField) => {
  const map = {};
  orders.forEach(o => {
    const key = String(o[FIELD_MAP[xField]] || o[xField] || 'Unknown');
    const val = Number(o[FIELD_MAP[yField]] || o[yField]) || 1;
    map[key] = (map[key] || 0) + val;
  });
  return Object.entries(map).map(([x, y]) => ({ x, y }));
};

export const FIELD_MAP = {
  'Product': 'product',
  'Quantity': 'quantity',
  'Unit price': 'unitPrice',
  'Total amount': 'totalAmount',
  'Status': 'status',
  'Created by': 'createdBy',
  'Duration': 'orderDate',
  'Customer ID': 'id',
  'Customer name': 'customerName',
  'Email id': 'email',
  'Address': 'streetAddress',
  'Order date': 'orderDate',
};

export const NUMERIC_FIELDS = ['Quantity', 'Unit price', 'Total amount', 'quantity', 'unitPrice', 'totalAmount'];

export const formatValue = (val, format, precision) => {
  const num = Number(val).toFixed(precision || 0);
  if (format === 'Currency') return `$${Number(num).toLocaleString()}`;
  return Number(num).toLocaleString();
};

export const getOrderField = (order, fieldKey) => {
  const mapped = FIELD_MAP[fieldKey];
  return order[mapped] || order[fieldKey] || '';
};
