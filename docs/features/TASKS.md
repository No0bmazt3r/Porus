# Tasks Feature Documentation

> **Status**: Removed from active codebase  
> **Original Location**: `src/features/tasks/`  
> **Route**: `/tasks`

## Overview

A task management feature with a data table, filtering, sorting, and CRUD operations.

## Features

- **Task Table**: Sortable, filterable data table
- **Bulk Actions**: Select multiple tasks for batch operations
- **CRUD Operations**: Create, read, update, delete tasks
- **Import/Export**: Import tasks from external sources
- **Status Tracking**: Backlog, Todo, In Progress, Done, Canceled
- **Priority Levels**: Low, Medium, High, Critical
- **Labels**: Bug, Feature, Documentation

## File Structure

```
features/tasks/
├── index.tsx                        # Main Tasks component
├── components/
│   ├── data-table-bulk-actions.tsx  # Bulk selection actions
│   ├── data-table-row-actions.tsx   # Individual row actions
│   ├── tasks-columns.tsx            # Table column definitions
│   ├── tasks-dialogs.tsx            # Dialog container
│   ├── tasks-import-dialog.tsx      # Import tasks dialog
│   ├── tasks-multi-delete-dialog.tsx # Bulk delete confirmation
│   ├── tasks-mutate-drawer.tsx      # Create/Edit drawer
│   ├── tasks-primary-buttons.tsx    # Primary action buttons
│   ├── tasks-provider.tsx           # Context provider
│   └── tasks-table.tsx              # Main table component
└── data/
    ├── data.tsx                     # Labels, statuses, priorities
    ├── schema.ts                    # Zod schema & types
    └── tasks.ts                     # Sample task data
```

## Data Types

```typescript
// Task schema (Zod)
const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.string(),    // 'backlog' | 'todo' | 'in progress' | 'done' | 'canceled'
  label: z.string(),     // 'bug' | 'feature' | 'documentation'
  priority: z.string(),  // 'low' | 'medium' | 'high' | 'critical'
})

type Task = z.infer<typeof taskSchema>
```

## Status Options

| Status      | Icon         |
|-------------|--------------|
| Backlog     | HelpCircle   |
| Todo        | Circle       |
| In Progress | Timer        |
| Done        | CheckCircle  |
| Canceled    | CircleOff    |

## Priority Options

| Priority | Icon        |
|----------|-------------|
| Low      | ArrowDown   |
| Medium   | ArrowRight  |
| High     | ArrowUp     |
| Critical | AlertCircle |

## Label Options

- Bug
- Feature
- Documentation

## Key Components

### TasksProvider (`tasks-provider.tsx`)
- React Context for managing task state
- Provides CRUD operations to child components
- Manages open/close state of dialogs

### TasksTable (`tasks-table.tsx`)
- Uses `@tanstack/react-table` for table functionality
- Supports sorting, filtering, pagination
- Row selection for bulk operations
- Column visibility options

### TasksDialogs (`tasks-dialogs.tsx`)
- Container for all task-related dialogs
- Import dialog, delete confirmation, edit drawer

### TasksMutateDrawer (`tasks-mutate-drawer.tsx`)
- Slide-out drawer for creating/editing tasks
- Form with title, status, priority, label fields

## UI Components Used

- `@/components/data-table/*` - Data table components
- `@/components/ui/button`
- `@/components/ui/dropdown-menu`
- `@/components/ui/dialog`
- `@/components/ui/drawer`
- `@/components/ui/form`
- `@/components/layout/header`
- `@/components/layout/main`

## Dependencies

- `@tanstack/react-table` - Table functionality
- `zod` - Schema validation
- `react-hook-form` - Form management
- `lucide-react` - Icons

## Sample Data Format (`tasks.ts`)

```typescript
export const tasks: Task[] = [
  {
    id: 'TASK-8782',
    title: 'You can\'t compress the program without...',
    status: 'in progress',
    label: 'documentation',
    priority: 'medium',
  },
  // ...
]
```

## Re-integration Steps

1. Create `src/features/tasks/` directory
2. Add all components and data files as shown in structure
3. Create route at `src/routes/_authenticated/tasks/index.tsx`:
   ```tsx
   import { createFileRoute } from '@tanstack/react-router'
   import { Tasks } from '@/features/tasks'

   export const Route = createFileRoute('/_authenticated/tasks/')({
     component: Tasks,
   })
   ```
4. Add sidebar entry in `sidebar-data.ts`:
   ```typescript
   {
     title: 'Tasks',
     url: '/tasks',
     icon: ListTodo,
   }
   ```

## Notes

- Uses TanStack Table for advanced table features
- Context provider pattern for state management
- Good example of CRUD operations with dialogs
- Would need backend integration for persistence
