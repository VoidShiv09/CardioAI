import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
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

// Phone Number + OTP Authentication
export const sendOtp = (phone) => api.post('/auth/otp/send', { phone })
export const verifyOtp = (phone, otp) => api.post('/auth/otp/verify', { phone, otp })

export const getMe = () => api.get('/auth/me')

export default api
