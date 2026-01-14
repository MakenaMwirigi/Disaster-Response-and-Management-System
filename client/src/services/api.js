import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL + '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('drs_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('drs_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Disaster API
export const getDisasters = () => api.get('/disasters');
export const reportDisaster = (disasterData) => api.post('/disasters', disasterData);

// Alert API
export const getAlerts = () => api.get('/alerts');
export const createAlert = (alertData) => api.post('/alerts', alertData);

// Resource API
export const getResources = () => api.get('/resources');
export const createResource = (resourceData) => api.post('/resources', resourceData);
export const updateResource = (id, resourceData) => api.put(`/resources/${id}`, resourceData);

// Volunteer API
export const getVolunteers = () => api.get('/volunteers');
export const registerVolunteer = (volunteerData) => api.post('/volunteers', volunteerData);

export default api;