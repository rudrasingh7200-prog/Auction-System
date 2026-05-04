import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auction_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auction_token');
      localStorage.removeItem('auction_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

// Auctions
export const auctionAPI = {
  getAll: (params) => api.get('/auctions', { params }),
  getOne: (id) => api.get(`/auctions/${id}`),
  create: (data) => api.post('/auctions', data),
  update: (id, data) => api.put(`/auctions/${id}`, data),
  delete: (id) => api.delete(`/auctions/${id}`),
  getMyListings: (params) => api.get('/auctions/my/listings', { params }),
  getMyBidAuctions: () => api.get('/auctions/my/bids'),
  toggleWatch: (id) => api.post(`/auctions/${id}/watch`),
};

// Bids
export const bidAPI = {
  place: (data) => api.post('/bids', data),
  getAuctionBids: (auctionId, params) => api.get(`/bids/auction/${auctionId}`, { params }),
  getMyBids: (params) => api.get('/bids/my', { params }),
};

// Users
export const userAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  getDashboard: () => api.get('/users/dashboard'),
};

export default api;
