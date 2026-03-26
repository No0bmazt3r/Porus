import axios from 'axios'
import { getApiBaseUrl } from './api-base-url'
import { useAuthStore } from '@/stores/auth-store'
import { resolveUserPlan } from './user-plan'

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const { auth } = useAuthStore.getState()
  const token = auth.accessToken

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  // Send resolved plan so the backend can enforce tier limits without a Clerk lookup
  const plan = resolveUserPlan(auth.user)
  config.headers['x-user-plan'] = plan

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
)
