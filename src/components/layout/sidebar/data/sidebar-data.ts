/**
 * ============================================================================
 * SIDEBAR CONFIGURATION
 * ============================================================================
 *
 * This is the MAIN file for configuring the sidebar navigation.
 * Edit this file to:
 *   - Add/remove/reorder menu items
 *   - Change user info displayed in sidebar
 *   - Modify team/brand info at top of sidebar
 *
 * STRUCTURE:
 *   - user: User info shown at bottom of sidebar
 *   - teams: Brand/logo shown at top of sidebar
 *   - navGroups: Array of navigation groups, each containing items
 *
 * MENU ITEM TYPES:
 *   1. Simple link:    { title, url, icon }
 *   2. With badge:     { title, url, icon, badge: '3' }
 *   3. Dropdown/submenu: { title, icon, items: [...] }
 *
 * ADDING A NEW MENU ITEM:
 *   1. Import icon from 'lucide-react' or custom icon file
 *   2. Add object to appropriate navGroup's items array
 *   3. Create corresponding route in src/routes/_authenticated/
 *
 * ============================================================================
 */
import {
  Construction,
  LayoutDashboard,
  Bug,
  FileX,
  HelpCircle,
  Lock,
  Package,
  ServerOff,
  UserX,
  ShieldCheck,
  Cog,
  PaletteIcon,
} from 'lucide-react'
import { AccountSettingsIcon } from '@/assets/ai-icons/account-settings-icon'
import { AIConsultantIcon } from '@/assets/ai-icons/ai-consultant-icon'
import { AIStudioIcon } from '@/assets/ai-icons/ai-studio-icon'
import { BillingIcon } from '@/assets/ai-icons/billing-icon'
import { ContentLibraryIcon } from '@/assets/ai-icons/content-library-icon'
import { ContentPlannerIcon } from '@/assets/ai-icons/content-planner-icon'
import { ImageGeneratorIcon } from '@/assets/ai-icons/image-generator-icon'
import { NotificationsIcon } from '@/assets/ai-icons/notifications-icon'
import { VideoGeneratorIcon } from '@/assets/ai-icons/video-generator-icon'
import { Logo } from '@/assets/logo'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  // ──────────────────────────────────────────────────────────────────────────
  // USER INFO - Displayed at bottom of sidebar in nav-user.tsx
  // ──────────────────────────────────────────────────────────────────────────
  user: {
    name: 'Sharvin Kanesan',
    email: 'sharvinkanesan6@gmail.com',
    avatar: '/avatars/shadcn.jpg', // Path relative to /public folder
  },

  // ──────────────────────────────────────────────────────────────────────────
  // TEAM/BRAND INFO - Displayed at top of sidebar in team-switcher.tsx
  // ──────────────────────────────────────────────────────────────────────────
  teams: [
    {
      name: 'Porus AI',
      logo: Logo, // Component from src/assets/logo.tsx
      plan: 'Post Faster. Reach Further.',
    },
  ],

  // ──────────────────────────────────────────────────────────────────────────
  // NAVIGATION GROUPS - Main sidebar menu structure
  // Each group has a title and array of items
  // ──────────────────────────────────────────────────────────────────────────
  navGroups: [
    // ════════════════════════════════════════════════════════════════════════
    // GENERAL - Main app features
    // ════════════════════════════════════════════════════════════════════════
    {
      title: 'General',
      items: [
        {
          title: 'Dashboard',
          url: '/',
          icon: LayoutDashboard,
        },
        // Dropdown menu with sub-items
        {
          title: 'AI Studio',
          icon: AIStudioIcon,
          items: [
            {
              title: 'AI Consultant',
              url: '/ai-consultant',
              icon: AIConsultantIcon,
            },
            {
              title: 'Image Generator',
              url: '/image-generator',
              icon: ImageGeneratorIcon,
            },
            {
              title: 'Video Generator',
              url: '/video-generator',
              icon: VideoGeneratorIcon,
            },
          ],
        },
        {
          title: 'Content Planner',
          url: '/content-planner',
          icon: ContentPlannerIcon,
        },
        {
          title: 'Content Library',
          url: '/content-library',
          icon: ContentLibraryIcon,
        },
      ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // PAGES - Secondary/utility pages
    // ════════════════════════════════════════════════════════════════════════
    {
      title: 'Account',
      items: [
        {
          title: 'Settings ',
          icon: Cog,
          items: [
            {
              title: 'Account',
              url: '/settings',
              icon: AccountSettingsIcon,
            },
            {
              title: 'Integrations',
              url: '/settings/integrations',
              icon: Package,
            },
            {
              title: 'Billing / Upgrade',
              url: '/settings/billing',
              icon: BillingIcon,
            },
            {
              title: 'Appearance',
              url: '/settings/appearance',
              icon: PaletteIcon,
            },
            {
              title: 'Notifications',
              url: '/settings/notifications',
              icon: NotificationsIcon,
            },
          ],
        },
        {
          title: 'Help & Support',
          url: '/help-center',
          icon: HelpCircle,
        },
      ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // PAGES - Secondary/utility pages
    // ════════════════════════════════════════════════════════════════════════
    {
      title: 'Pages',
      items: [
        {
          title: 'Auth',
          icon: ShieldCheck,
          items: [
            { title: 'Sign In', url: '/sign-in' },
            { title: 'Sign In (2 Col)', url: '/sign-in-2' },
            { title: 'Sign Up', url: '/sign-up' },
            { title: 'Forgot Password', url: '/forgot-password' },
            { title: 'OTP', url: '/otp' },
          ],
        },
        {
          title: 'Errors',
          icon: Bug,
          items: [
            { title: 'Unauthorized', url: '/errors/unauthorized', icon: Lock },
            { title: 'Forbidden', url: '/errors/forbidden', icon: UserX },
            { title: 'Not Found', url: '/errors/not-found', icon: FileX },
            {
              title: 'Internal Server Error',
              url: '/errors/internal-server-error',
              icon: ServerOff,
            },
            {
              title: 'Maintenance Error',
              url: '/errors/maintenance-error',
              icon: Construction,
            },
          ],
        },
      ],
    },
  ],
}
