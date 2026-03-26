/**
 * ============================================================================
 * AUTHENTICATED LAYOUT ROUTE
 * ============================================================================
 *
 * This route wraps all authenticated pages with the AuthenticatedLayout.
 * All routes in the `_authenticated/` folder will use this layout.
 *
 * The layout includes:
 *   - Sidebar navigation
 *   - Header with search
 *   - Main content area
 *
 * To add a new authenticated page:
 *   1. Create a new file in `routes/_authenticated/your-page.tsx`
 *   2. Create the feature component in `features/your-feature/`
 *   3. Add menu item in `components/layout/sidebar/data/sidebar-data.ts`
 *
 * ============================================================================
 */
import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { isAuthSessionValid, useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ location }) => {
    if (!isAuthSessionValid()) {
      throw redirect({
        to: '/sign-in',
        search: { redirect: location.href },
      })
    }

    const { auth } = useAuthStore.getState()
    const user = auth.user
    
    // Redirect to onboarding if not done yet
    if (user && !user.isOnboarded && location.pathname !== '/onboarding') {
      throw redirect({
        to: '/onboarding',
      })
    }
  },
  component: AuthenticatedLayout,
})
