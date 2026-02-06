import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (userData) => api.post('/auth/register', userData),
  registerAdmin: (username, password) => api.post('/auth/register-admin', { username, password }),
  getMe: () => api.get('/auth/me'),
};

// Matches API
export const matchesAPI = {
  create: (matchData) => api.post('/matches', matchData),
  getById: (matchId) => api.get(`/matches/${matchId}`),
  getAll: () => api.get('/matches'),
  updateResult: (matchId, resultData) => api.put(`/matches/${matchId}/result`, resultData),
  updateStatus: (matchId, status) => api.put(`/matches/${matchId}/status`, { status }),
};

// Attendance API
export const attendanceAPI = {
  create: (attendanceData) => api.post('/attendance', attendanceData),
  getByMatchId: (matchId) => api.get(`/attendance/${matchId}`),
};

// Messages API
export const messagesAPI = {
  send: (matchId, messageData) => api.post('/messages', { matchId, ...messageData }),
  getByMatchId: (matchId) => api.get(`/messages/match/${matchId}`),
};

// Photos API
export const photosAPI = {
  upload: (matchId, photoData) => api.post('/photos', { matchId, ...photoData }),
  getByMatchId: (matchId) => api.get(`/photos/match/${matchId}`),
};

// Payments API
export const paymentsAPI = {
  create: (matchId, paymentData) => api.post('/payments', { matchId, ...paymentData }),
  getByMatchId: (matchId) => api.get(`/payments/match/${matchId}`),
  updateStatus: (paymentId, status) => api.put(`/payments/${paymentId}/status`, { status }),
};

export default api;
