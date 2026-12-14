import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 45000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token if present
api.interceptors.request.use(config => {
  const token = localStorage.getItem('cardioai_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const predictRisk = (data) => api.post('/predict', data)
export const getModelInfo = () => api.get('/model-info')
export const getStatistics = () => api.get('/statistics')
export const getHealth = () => api.get('/health')

/**
 * Upload single or multiple medical reports and ECG images at once.
 */
export const uploadReport = (files) => {
  const form = new FormData()
  if (Array.isArray(files)) {
    files.forEach(f => form.append('files', f))
  } else if (files instanceof FileList) {
    Array.from(files).forEach(f => form.append('files', f))
  } else if (files instanceof File) {
    form.append('files', files)
  }
  return api.post('/reports/extract', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const downloadReportPdf = (data) => api.post('/reports/pdf', data, { responseType: 'blob' })

// Firebase Session & Profile Sync
export const syncFirebaseSession = () => api.post('/auth/session')
export const getMe = () => api.get('/auth/me')
export const updateUserProfile = (data) => api.put('/auth/profile', data)

// Multilingual Medical & Project-Support AI Assistant
export const getAssistantLanguages = () => api.get('/assistant/languages')
export const sendAssistantMessage = (data) => api.post('/assistant/chat', data)
export const getAssistantPreference = () => api.get('/assistant/preference')
export const saveAssistantPreference = (language) => api.put('/assistant/preference', { language })

export default api
