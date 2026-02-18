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

import { Logo } from '@/assets/logo'
import { AIStudioLogo } from '@/assets/ai-icons/ai-studio-logo'
import { AIConsultantLogo } from '@/assets/ai-icons/ai-consultant-logo'
import { ImageGeneratorLogo } from '@/assets/ai-icons/image-generator-logo'
import { VideoGeneratorLogo } from '@/assets/ai-icons/video-generator-logo'
import {
  Construction,
  LayoutDashboard,
  Bug,
  ListTodo,
  FileX,
  HelpCircle,
  Lock,
  Package,
  ServerOff,
  UserX,
  Users,
  MessagesSquare,
  ShieldCheck,
} from 'lucide-react'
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
          icon: AIStudioLogo,
          items: [
            {
              title: 'AI Consultant',
              url: '', // TODO: Add route
              icon: AIConsultantLogo,
            },
            {
              title: 'Image Generator',
              url: '', // TODO: Add route
              icon: ImageGeneratorLogo,
            },
            {
              title: 'Video Generator',
              url: '', // TODO: Add route
              icon: VideoGeneratorLogo,
            },
          ],
        },
        {
          title: 'Tasks',
          url: '/tasks',
          icon: ListTodo,
        },
        {
          title: 'Apps',
          url: '/apps',
          icon: Package,
        },
        {
          title: 'Chats',
          url: '/chats',
          badge: '3', // Optional: shows notification badge
          icon: MessagesSquare,
        },
        {
          title: 'Users',
          url: '/users',
          icon: Users,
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
            { title: 'Internal Server Error', url: '/errors/internal-server-error', icon: ServerOff },
            { title: 'Maintenance Error', url: '/errors/maintenance-error', icon: Construction },
          ],
        },
      ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // OTHER - Help, settings, etc.
    // ════════════════════════════════════════════════════════════════════════
    {
      title: 'Other',
      items: [
        {
          title: 'Help Center',
          url: '/help-center',
          icon: HelpCircle,
        },
      ],
    },
  ],
}
