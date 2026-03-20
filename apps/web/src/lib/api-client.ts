import axios from 'axios'
import { getApiBaseUrl } from './api-base-url'
import { useAuthStore } from '@/stores/auth-store'

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const { auth } = useAuthStore.getState()
  const user = auth.user

  if (user) {
    config.headers['x-user-id'] = user.accountNo
    config.headers['x-user-plan'] = 'free'
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
)
