# Porus AI Dashboard - Codebase Structure

This guide explains the project structure to help newcomers navigate and edit the codebase efficiently.

---

## 📁 Root Directory Overview

```
src/
├── assets/              # SVG icons and logo components
│   ├── ai-icons/        # AI feature logos (AI Studio, Consultant, etc.)
│   ├── brand-icons/     # Social/brand icons (GitHub, Discord, etc.)
│   └── custom/          # Custom icons for sidebar, themes, layouts
├── components/          # Reusable UI components (shared across features)
│   ├── layout/          # Page layout components
│   │   └── sidebar/     # Sidebar-specific components
│   ├── data-table/      # Data table components
│   └── ui/              # shadcn/ui base components
├── config/              # App configuration (fonts, etc.)
├── context/             # React context providers (theme, layout, etc.)
├── features/            # Feature-based modules (dashboard, users, settings, etc.)
├── hooks/               # Custom React hooks
├── lib/                 # Utility functions and helpers
├── routes/              # TanStack Router route definitions
├── stores/              # State management (Zustand stores)
├── styles/              # Global CSS and theme styles
└── main.tsx             # App entry point
```

---

## 🎨 ASSETS (`src/assets/`)

Custom SVG icons and logos used throughout the app.

| Folder | Purpose |
|--------|---------|
| `logo.tsx` | Main app logo (PNG with theme switching) |
| `ai-icons/` | **AI feature icons** (AI Studio, Consultant, Image/Video Generator) |
| `brand-icons/` | Social/brand icons (GitHub, Discord, etc.) |
| `custom/` | Custom icons for sidebar, themes, layouts |

### AI Icons (`assets/ai-icons/`)

| File | Purpose |
|------|---------|
| `ai-studio-logo.tsx` | AI Studio menu icon |
| `ai-consultant-logo.tsx` | AI Consultant feature icon |
| `image-generator-logo.tsx` | Image Generator feature icon |
| `video-generator-logo.tsx` | Video Generator feature icon |

### To add a new icon:
1. Create a new `.tsx` file in appropriate folder (`ai-icons/`, `brand-icons/`, or `custom/`)
2. Export a React component that renders an SVG
3. Import and use anywhere in the app

---

## 🧩 COMPONENTS (`src/components/`)

Reusable UI components shared across the entire application.

### Layout Components (`components/layout/`)

**These control the overall app structure.**

| File | Purpose | What to edit for |
|------|---------|------------------|
| `header.tsx` | Page header component | Top header styling |
| `main.tsx` | Main content wrapper | Content area layout |
| `authenticated-layout.tsx` | Layout for authenticated pages | Auth wrapper |
| `top-nav.tsx` | Top navigation bar (alternative layout) | Top nav styling |
| `app-title.tsx` | App title component | App name display |

### Sidebar Components (`components/layout/sidebar/`)

**All sidebar-related components are organized here.**

| File | Purpose | What to edit for |
|------|---------|------------------|
| `app-sidebar.tsx` | Main sidebar container | Sidebar behavior/styling |
| `team-switcher.tsx` | Logo/brand display at top of sidebar | App branding |
| `nav-user.tsx` | User profile dropdown at bottom of sidebar | User menu items |
| `nav-group.tsx` | Sidebar navigation group renderer | How nav groups appear |
| `types.ts` | TypeScript types for sidebar | Type definitions |

### Sidebar Data (`components/layout/sidebar/data/`)

| File | Purpose | What to edit for |
|------|---------|------------------|
| `sidebar-data.ts` | **📌 MAIN SIDEBAR CONFIGURATION** | Adding/removing/reordering menu items |

**This is the most commonly edited file for sidebar changes!**

### Data Table Components (`components/data-table/`)

| File | Purpose |
|------|---------|
| `index.ts` | Export barrel |
| `bulk-actions.tsx` | Bulk action buttons |
| `column-header.tsx` | Sortable column headers |
| `faceted-filter.tsx` | Filter dropdowns |
| `pagination.tsx` | Table pagination |
| `toolbar.tsx` | Table toolbar |
| `view-options.tsx` | Column visibility options |

### UI Components (`components/ui/`)

Base shadcn/ui components. **Usually don't need to edit these.**

### Other Shared Components

| File | Purpose |
|------|---------|
| `search.tsx` | Global search component |
| `command-menu.tsx` | Cmd+K command palette |
| `theme-switch.tsx` | Light/dark mode toggle |
| `confirm-dialog.tsx` | Confirmation modal |
| `date-picker.tsx` | Date selection |
| `sign-out-dialog.tsx` | Sign out confirmation |
| `profile-dropdown.tsx` | (Legacy) Profile dropdown |

---

## 🚀 FEATURES (`src/features/`)

**Feature-based architecture - each folder is a self-contained feature.**

| Folder | Purpose | Main Files |
|--------|---------|------------|
| `dashboard/` | Main dashboard page | `index.tsx`, `components/` |
| `content-planner/` | Calendar-based post scheduling | `index.tsx`, `components/` |
| `content-library/` | Media asset and draft management | `index.tsx`, `components/` |
| `ai-consultant/` | Porus Pulse (AI insights) | `index.tsx` |
| `image-generator/` | Porus Canvas (AI image gen) | `index.tsx` |
| `video-generator/` | Porus Motion (AI video gen) | `index.tsx` |
| `settings/` | Settings pages | `index.tsx`, `integrations/`, `billing/` |
| `auth/` | Authentication pages | `sign-in/`, `sign-up/` |
| `errors/` | Error pages | `404/index.tsx` |
| `notifications/` | Notifications feature | `index.tsx` |
| `reports/` | Reports feature | `index.tsx` |

### Feature Structure Pattern

Each feature typically follows this structure:
```
feature-name/
├── index.tsx           # Main page component (exported)
├── components/         # Feature-specific components
│   ├── data-table.tsx  # Table for listing data
│   ├── form.tsx        # Create/edit forms
│   └── columns.tsx     # Table column definitions
├── data/               # Mock data and schemas
│   ├── schema.ts       # Zod validation schemas
│   └── data.ts         # Mock/sample data
└── context.tsx         # Feature-specific context (if needed)
```

### To add a new feature:
1. Create folder in `src/features/your-feature/`
2. Create `index.tsx` with main component
3. Create route in `src/routes/_authenticated/your-feature.tsx`
4. Add to sidebar in `src/components/layout/sidebar/data/sidebar-data.ts`

---

## 🛤️ ROUTES (`src/routes/`)

**TanStack Router file-based routing.**

| Path | Purpose |
|------|---------|
| `__root.tsx` | Root layout (providers, global styles) |
| `_authenticated/` | Routes requiring authentication |
| `(auth)/` | Public auth routes (sign-in, sign-up) |
| `(errors)/` | Error pages |

### Authenticated Routes (`routes/_authenticated/`)

| File | Path | Feature |
|------|------|---------|
| `index.tsx` | `/` | Dashboard |
| `route.tsx` | Layout wrapper | Authenticated layout |
| `content-planner.tsx` | `/content-planner` | Content Planner |
| `content-library.tsx` | `/content-library` | Content Library |
| `ai-consultant.tsx` | `/ai-consultant` | Porus Pulse |
| `image-generator.tsx` | `/image-generator` | Porus Canvas |
| `video-generator.tsx` | `/video-generator` | Porus Motion |
| `settings/` | `/settings/*` | Settings pages |
| `help-center/index.tsx` | `/help-center` | Help center |
| `notifications/index.tsx` | `/notifications` | Notifications |
| `reports/index.tsx` | `/reports` | Reports |


### To add a new route:
1. Create file in `routes/_authenticated/your-route.tsx`
2. Export a `Route` using `createFileRoute`
3. Link to your feature component

```tsx
// routes/_authenticated/my-feature.tsx
import { createFileRoute } from '@tanstack/react-router'
import { MyFeature } from '@/features/my-feature'

export const Route = createFileRoute('/_authenticated/my-feature')({
  component: MyFeature,
})
```

---

## 🎛️ CONTEXT PROVIDERS (`src/context/`)

Global state via React Context.

| File | Purpose | What it provides |
|------|---------|------------------|
| `theme-provider.tsx` | Light/dark mode | `useTheme()` hook |
| `layout-provider.tsx` | Layout settings (sidebar style) | Layout state |
| `direction-provider.tsx` | RTL/LTR support | Text direction |
| `font-provider.tsx` | Custom fonts | Font settings |
| `search-provider.tsx` | Global search state | Search context |

---

## 🪝 HOOKS (`src/hooks/`)

Custom React hooks.

| File | Purpose | Usage |
|------|---------|-------|
| `use-mobile.tsx` | Detect mobile viewport | `const isMobile = useMobile()` |
| `use-dialog-state.tsx` | Dialog open/close state | Dialog management |
| `use-table-url-state.ts` | Table state synced with URL | Data tables |

---

## 🧰 LIB (`src/lib/`)

Utility functions.

| File | Purpose |
|------|---------|
| `utils.ts` | Common utilities (cn, etc.) |
| `cookies.ts` | Cookie management |
| `handle-server-error.ts` | Error handling |
| `show-submitted-data.tsx` | Form submission toast |

---

## 🎨 STYLES (`src/styles/`)

| File | Purpose |
|------|---------|
| `index.css` | Main Tailwind imports |
| `theme.css` | CSS variables for theming |

---

## 📦 STORES (`src/stores/`)

Zustand state stores.

| File | Purpose |
|------|---------|
| `auth-store.ts` | Authentication state |

---

## 🔧 COMMON TASKS

### Change Sidebar Menu Items

Edit: `src/components/layout/sidebar/data/sidebar-data.ts`

```ts
// Add a new menu item
{
  title: 'My Feature',
  url: '/my-feature',
  icon: IconName,
}

// Add a submenu
{
  title: 'Parent',
  icon: IconName,
  items: [
    { title: 'Child 1', url: '/parent/child-1' },
    { title: 'Child 2', url: '/parent/child-2' },
  ],
}
```

### Change App Logo

Edit: `src/assets/logo.tsx`
- Update image paths in `/public/images/`

### Change User Display (Sidebar)

Edit: `src/components/layout/sidebar/data/sidebar-data.ts`
- Update the `user` object

### Change Theme Colors

Edit: `src/styles/theme.css`
- Modify CSS variables

### Add a New Page

1. Create feature: `src/features/my-page/index.tsx`
2. Create route: `src/routes/_authenticated/my-page.tsx`
3. Add to sidebar: `src/components/layout/sidebar/data/sidebar-data.ts`

### Add a New Setting

Edit: `src/features/settings/`
- Add to existing section or create new folder
- Update `src/features/settings/index.tsx` for sidebar nav

---

## 📝 File Naming Conventions

| Pattern | Usage |
|---------|-------|
| `kebab-case.tsx` | Components and files |
| `index.tsx` | Main export for a folder |
| `use-*.tsx` | Custom hooks |
| `*-provider.tsx` | Context providers |
| `*-form.tsx` | Form components |
| `*-data.ts` | Data/configuration files |

---

## 🚦 Quick Reference

| I want to... | Edit this file |
|--------------|----------------|
| Change sidebar menu | `src/components/layout/sidebar/data/sidebar-data.ts` |
| Change logo | `src/assets/logo.tsx` |
| Add new page | `src/features/` + `src/routes/_authenticated/` |
| Change theme colors | `src/styles/theme.css` |
| Edit dashboard | `src/features/dashboard/index.tsx` |
| Edit settings | `src/features/settings/` |
| Edit user management | `src/features/users/` |
| Add new component | `src/components/` |
| Add global state | `src/context/` or `src/stores/` |
