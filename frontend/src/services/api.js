import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use(config => {
    const token = localStorage.getItem('eco_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

API.interceptors.response.use(
    res => res,
    err => {
        if (err.response?.status === 401) {
            localStorage.removeItem('eco_token');
            localStorage.removeItem('eco_user');
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

// Auth
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);

// Resources
export const getResources = (params) => API.get('/resources', { params });
export const addResource = (data) => API.post('/resources', data);
export const addResourcesBulk = (data) => API.post('/resources/bulk', data);
export const deleteResource = (id) => API.delete(`/resources/${id}`);

// Analytics
export const getSummary = () => API.get('/analytics/summary');
export const getTrends = (params) => API.get('/analytics/trends', { params });
export const getBuildings = () => API.get('/analytics/buildings');

// Alerts
export const getAlerts = (params) => API.get('/alerts', { params });
export const detectAnomalies = () => API.post('/alerts/detect');
export const resolveAlert = (id) => API.patch(`/alerts/${id}/resolve`);

// Recommendations
export const getRecommendations = () => API.get('/recommendations');

// Predictions
export const getPredictions = (params) => API.get('/predictions', { params });

// Chatbot
export const sendChatMessage = (message) => API.post('/chatbot/message', { message });

// Buildings Management
export const getAllBuildings = () => API.get('/buildings');
export const getBuildingById = (id) => API.get(`/buildings/${id}`);
export const createBuilding = (data) => API.post('/buildings', data);
export const updateBuilding = (id, data) => API.patch(`/buildings/${id}`, data);
export const deleteBuilding = (id) => API.delete(`/buildings/${id}`);

export default API;
