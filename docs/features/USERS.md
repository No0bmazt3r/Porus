# Users Feature Documentation

> **Status**: Removed from active codebase  
> **Original Location**: `src/features/users/`  
> **Route**: `/users`

## Overview

A user management feature with a data table for managing users, their roles, and statuses.

## Features

- **User Table**: Sortable, filterable data table
- **Bulk Actions**: Select multiple users for batch operations
- **CRUD Operations**: Create, read, update, delete users
- **Invite Users**: Send invitations to new users
- **Role Management**: Superadmin, Admin, Manager, Cashier
- **Status Management**: Active, Inactive, Invited, Suspended
- **URL State**: Persist table state in URL

## File Structure

```
features/users/
├── index.tsx                         # Main Users component
├── components/
│   ├── data-table-bulk-actions.tsx   # Bulk selection actions
│   ├── data-table-row-actions.tsx    # Individual row actions
│   ├── users-action-dialog.tsx       # Edit/view user dialog
│   ├── users-columns.tsx             # Table column definitions
│   ├── users-delete-dialog.tsx       # Single delete confirmation
│   ├── users-dialogs.tsx             # Dialog container
│   ├── users-invite-dialog.tsx       # Invite new user dialog
│   ├── users-multi-delete-dialog.tsx # Bulk delete confirmation
│   ├── users-primary-buttons.tsx     # Primary action buttons
│   ├── users-provider.tsx            # Context provider
│   └── users-table.tsx               # Main table component
└── data/
    ├── data.ts                       # Roles, status styles
    ├── schema.ts                     # Zod schema & types
    └── users.ts                      # Sample user data
```

## Data Types

```typescript
// User Status
type UserStatus = 'active' | 'inactive' | 'invited' | 'suspended'

// User Role
type UserRole = 'superadmin' | 'admin' | 'cashier' | 'manager'

// User schema (Zod)
const userSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  username: z.string(),
  email: z.string(),
  phoneNumber: z.string(),
  status: userStatusSchema,
  role: userRoleSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

type User = z.infer<typeof userSchema>
```

## Status Options

| Status    | Style                                  |
|-----------|----------------------------------------|
| Active    | Green/teal background                  |
| Inactive  | Neutral/gray background                |
| Invited   | Sky blue background                    |
| Suspended | Red/destructive background             |

## Role Options

| Role       | Icon       | Description              |
|------------|------------|--------------------------|
| Superadmin | Shield     | Full system access       |
| Admin      | UserCheck  | Administrative access    |
| Manager    | Users      | Team management access   |
| Cashier    | CreditCard | Transaction access       |

## Key Components

### UsersProvider (`users-provider.tsx`)
- React Context for managing user state
- Provides CRUD operations to child components
- Manages open/close state of dialogs

### UsersTable (`users-table.tsx`)
- Uses `@tanstack/react-table` for table functionality
- Supports sorting, filtering, pagination
- Row selection for bulk operations
- Column visibility options
- URL state persistence via TanStack Router

### UsersDialogs (`users-dialogs.tsx`)
- Container for all user-related dialogs
- Action dialog, delete confirmation, invite dialog

### UsersInviteDialog (`users-invite-dialog.tsx`)
- Form for inviting new users
- Email, role, and description fields

### UsersActionDialog (`users-action-dialog.tsx`)
- View/edit user details
- Change status and role

## UI Components Used

- `@/components/data-table/*` - Data table components
- `@/components/ui/button`
- `@/components/ui/dropdown-menu`
- `@/components/ui/dialog`
- `@/components/ui/form`
- `@/components/ui/badge`
- `@/components/layout/header`
- `@/components/layout/main`

## Dependencies

- `@tanstack/react-table` - Table functionality
- `@tanstack/react-router` - URL state (useSearch, useNavigate)
- `zod` - Schema validation
- `react-hook-form` - Form management
- `lucide-react` - Icons

## Sample Data Format (`users.ts`)

```typescript
export const users: User[] = [
  {
    id: 'usr-001',
    firstName: 'John',
    lastName: 'Doe',
    username: 'johndoe',
    email: 'john.doe@example.com',
    phoneNumber: '+1234567890',
    status: 'active',
    role: 'admin',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  // ...
]
```

## Route Configuration

The route uses search params for table state:

```tsx
import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Users } from '@/features/users'

const usersSearchSchema = z.object({
  page: z.number().optional().catch(undefined),
  pageSize: z.number().optional().catch(undefined),
  sort: z.string().optional().catch(undefined),
  filter: z.string().optional().catch(undefined),
})

export const Route = createFileRoute('/_authenticated/users/')({
  validateSearch: usersSearchSchema,
  component: Users,
})
```

## Re-integration Steps

1. Create `src/features/users/` directory
2. Add all components and data files as shown in structure
3. Create route at `src/routes/_authenticated/users/index.tsx`
4. Add sidebar entry in `sidebar-data.ts`:
   ```typescript
   {
     title: 'Users',
     url: '/users',
     icon: Users,
   }
   ```

## Notes

- Uses TanStack Router for URL state persistence
- Context provider pattern for state management
- Color-coded status badges for quick identification
- Good example of role-based user management
- Would need backend integration for real user data
