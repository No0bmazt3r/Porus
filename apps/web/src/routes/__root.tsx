/**
 * ============================================================================
 * ROOT ROUTE
 * ============================================================================
 *
 * This is the root layout that wraps ALL pages in the application.
 * It sets up:
 *   - Navigation progress bar
 *   - Toast notifications (Sonner)
 *   - Dev tools (React Query & Router devtools in development)
 *   - Global error boundaries (404, general errors)
 *
 * Modify this file to:
 *   - Add global providers
 *   - Change error handling
 *   - Add global UI elements
 *
 * ============================================================================
 */
import { type QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { Toaster } from '@/components/ui/sonner'
import { NavigationProgress } from '@/components/navigation-progress'
import { GeneralError } from '@/features/errors/general-error'
import { NotFoundError } from '@/features/errors/not-found-error'
import { ClerkSessionSync } from '@/context/clerk-session-sync'
import { IdleTimer } from '@/context/idle-timer'

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: () => {
    return (
      <>
        <ClerkSessionSync />
        <IdleTimer />
        <NavigationProgress />
        <Outlet />
        <Toaster duration={5000} />
        {import.meta.env.MODE === 'development' && (
          <>
            <ReactQueryDevtools buttonPosition='bottom-left' />
            <TanStackRouterDevtools position='bottom-right' />
          </>
        )}
      </>
    )
  },
  notFoundComponent: NotFoundError,
  errorComponent: GeneralError,
})
