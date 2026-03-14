import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Orders
export const getOrders = () => api.get('/orders');
export const createOrder = (data) => api.post('/orders', data);
export const updateOrder = (id, data) => api.put(`/orders/${id}`, data);
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

// Dashboard config
export const getDashboardConfig = () => api.get('/dashboard/config');
export const saveDashboardConfig = (config) => api.post('/dashboard/config', config);

export default api;
