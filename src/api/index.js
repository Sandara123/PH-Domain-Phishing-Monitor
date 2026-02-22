import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Authentication
export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data)
}

// Domains
export const domains = {
  scan: (data) => api.post('/domains/scan', data),
  getAll: (params) => api.get('/domains', { params }),
  getOne: (id) => api.get(`/domains/${id}`),
  getStats: () => api.get('/domains/stats'),
  addToWhitelist: (data) => api.post('/domains/whitelist', data),
  addToBlacklist: (data) => api.post('/domains/blacklist', data)
}

// Quick scan (no auth required)
export const quickScan = () => axios.get(`${API_URL}/scan`)

export default api
