/**
 * ============================================================================
 * SETTINGS PAGE LAYOUT
 * ============================================================================
 *
 * Main settings page with sidebar navigation.
 * Route: /settings/*
 *
 * Sub-pages:
 *   - Profile (/settings) - User profile and account settings
 *   - Appearance (/settings/appearance) - Theme, layout, font settings
 *   - Notifications (/settings/notifications) - Notification preferences
 *
 * To add a new settings section:
 *   1. Create folder in `features/settings/your-section/`
 *   2. Create route in `routes/_authenticated/settings/your-section.tsx`
 *   3. Add to sidebarNavItems array below
 *
 * ============================================================================
 */

import { Outlet } from '@tanstack/react-router'
import { Bell, Palette, UserCog, Package, CreditCard } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { SidebarNav } from './components/sidebar-nav'

// Settings sidebar navigation items
// Add new settings pages here
const sidebarNavItems = [
  {
    title: 'Profile',
    href: '/settings',
    icon: <UserCog size={18} />,
  },
  {
    title: 'Integrations',
    href: '/settings/integrations',
    icon: <Package size={18} />,
  },
  {
    title: 'Billing / Upgrade',
    href: '/settings/billing',
    icon: <CreditCard size={18} />,
  },
  {
    title: 'Appearance',
    href: '/settings/appearance',
    icon: <Palette size={18} />,
  },
  {
    title: 'Notifications',
    href: '/settings/notifications',
    icon: <Bell size={18} />,
  },
]

export function Settings() {
  return (
    <>
      {/* ===== Top Heading ===== */}
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main fixed>
        <div className='space-y-0.5'>
          <h1 className='text-2xl font-bold tracking-tight md:text-3xl'>
            Settings
          </h1>
          <p className='text-muted-foreground'>
            Manage your account settings and set e-mail preferences.
          </p>
        </div>
        <Separator className='my-4 lg:my-6' />
        <div className='flex flex-1 flex-col space-y-4 overflow-hidden md:space-y-2 lg:flex-row lg:space-y-0 lg:gap-12'>
          <aside className='top-0 shrink-0 lg:sticky lg:w-52'>
            <SidebarNav items={sidebarNavItems} />
          </aside>
          <div className='flex w-full min-w-0 flex-1 overflow-auto p-1'>
            <Outlet />
          </div>
        </div>
      </Main>
    </>
  )
}
