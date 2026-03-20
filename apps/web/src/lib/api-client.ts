import axios from 'axios'
import { getApiBaseUrl } from './api-base-url'
import { useAuthStore } from '@/stores/auth-store'

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add a request interceptor to include the user ID and plan from the auth store
apiClient.interceptors.request.use((config) => {
  const { auth } = useAuthStore.getState()
  const user = auth.user

  if (user) {
    config.headers['x-user-id'] = user.accountNo
    // Default to 'free' if plan is not explicitly in user object, 
    // or handle based on your application's plan logic
    config.headers['x-user-plan'] = 'free' 
  }

  return config
})
