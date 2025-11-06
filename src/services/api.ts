import axios from 'axios'

/**
 * Shared Axios instance configured with the backend base URL.
 * Keeps HTTP configuration in one place and makes it easy to attach interceptors later.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
})

export default apiClient
