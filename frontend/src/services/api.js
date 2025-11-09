import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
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
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
}

// Document APIs
export const documentAPI = {
  generateFIR: (data) => api.post('/documents/generate/fir', data),
  generateRTI: (data) => api.post('/documents/generate/rti', data),
  generateRent: (data) => api.post('/documents/generate/rent', data),
  generateVerification: (data) => api.post('/documents/generate/verification', data),
  generateKYC: (data) => api.post('/documents/generate/kyc', data),
  getHistory: () => api.get('/documents/history'),
  getDocument: (id) => api.get(`/documents/${id}`),
  downloadDocument: (id) => api.get(`/documents/${id}/download`, { responseType: 'blob' }),
  deleteDocument: (id) => api.delete(`/documents/${id}`),
}

// Chat API
export const chatAPI = {
  query: (data) => api.post('/chat/query', data),
}

// Translation API
export const translateAPI = {
  translate: (data) => api.post('/translate', data),
}

export default api

