/**
 * ============================================================================
 * APPLICATION ENTRY POINT
 * ============================================================================
 *
 * This is where the React application starts. It sets up:
 *   - React Query (data fetching/caching)
 *   - TanStack Router (file-based routing)
 *   - Global providers (Theme, Font, Direction)
 *   - Error handling for API calls
 *
 * Provider hierarchy (outer to inner):
 *   QueryClientProvider → FontProvider → DirectionProvider → ThemeProvider → RouterProvider
 *
 * To add a new global provider:
 *   1. Create provider in `context/` folder
 *   2. Wrap around existing providers below
 *
 * ============================================================================
 */
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import { AxiosError } from 'axios'
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { ClerkSessionSync } from '@/context/clerk-session-sync'
import { handleServerError } from '@/lib/handle-server-error'
import { DirectionProvider } from './context/direction-provider'
import { FontProvider } from './context/font-provider'
import { ThemeProvider } from './context/theme-provider'
// Generated Routes
import { routeTree } from './routeTree.gen'
// Styles
import './styles/index.css'

const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

function getClerkKeyValidationErrors(value: unknown): string[] {
  if (typeof value !== 'string') {
    return ['VITE_CLERK_PUBLISHABLE_KEY is missing']
  }

  const trimmedValue = value.trim()
  const errors: string[] = []

  if (trimmedValue.length === 0) {
    errors.push('VITE_CLERK_PUBLISHABLE_KEY is empty')
  }

  if (trimmedValue.includes('YOUR_DEV_KEY')) {
    errors.push('VITE_CLERK_PUBLISHABLE_KEY is still using placeholder value')
  }

  if (trimmedValue.length > 0 && !/^pk_(test|live)_/.test(trimmedValue)) {
    errors.push('VITE_CLERK_PUBLISHABLE_KEY does not look like a Clerk publishable key')
  }

  return errors
}

const clerkKeyValidationErrors = getClerkKeyValidationErrors(clerkPublishableKey)
const hasValidClerkKey = clerkKeyValidationErrors.length === 0

if (import.meta.env.DEV && !hasValidClerkKey) {
  // eslint-disable-next-line no-console
  console.warn('[Clerk Config] Invalid VITE_CLERK_PUBLISHABLE_KEY:', clerkKeyValidationErrors)
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // eslint-disable-next-line no-console
        if (import.meta.env.DEV) console.log({ failureCount, error })

        if (failureCount >= 0 && import.meta.env.DEV) return false
        if (failureCount > 3 && import.meta.env.PROD) return false

        return !(
          error instanceof AxiosError &&
          [401, 403].includes(error.response?.status ?? 0)
        )
      },
      refetchOnWindowFocus: import.meta.env.PROD,
      staleTime: 10 * 1000, // 10s
    },
    mutations: {
      onError: (error) => {
        handleServerError(error)

        if (error instanceof AxiosError) {
          if (error.response?.status === 304) {
            toast.error('Content not modified!')
          }
        }
      },
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          toast.error('Session expired!')
          useAuthStore.getState().auth.reset()
          const redirect = `${router.history.location.href}`
          router.navigate({ to: '/sign-in', search: { redirect } })
        }
        if (error.response?.status === 500) {
          toast.error('Internal Server Error!')
          // Only navigate to error page in production to avoid disrupting HMR in development
          if (import.meta.env.PROD) {
            router.navigate({ to: '/500' })
          }
        }
        if (error.response?.status === 403) {
          // router.navigate("/forbidden", { replace: true });
        }
      }
    },
  }),
})

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)

  if (!hasValidClerkKey) {
    root.render(
      <StrictMode>
        <div style={{ fontFamily: 'sans-serif', padding: '2rem', lineHeight: 1.5 }}>
          <h1 style={{ marginTop: 0 }}>Missing or invalid Clerk key</h1>
          <p>
            Set <strong>VITE_CLERK_PUBLISHABLE_KEY</strong> in
            <strong> apps/web/.env.local</strong> with your real Clerk publishable key,
            then restart the Vite dev server.
          </p>
        </div>
      </StrictMode>
    )
  } else {
  root.render(
    <StrictMode>
      <ClerkProvider 
        publishableKey={clerkPublishableKey}
        routerPush={(to) => router.navigate({ to })}
        routerReplace={(to) => router.navigate({ to, replace: true })}
      >
        <ClerkSessionSync />
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <FontProvider>
              <DirectionProvider>
                <RouterProvider router={router} />
              </DirectionProvider>
            </FontProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </ClerkProvider>
    </StrictMode>
  )
  }
}
