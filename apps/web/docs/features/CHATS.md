# Chats Feature Documentation

> **Status**: Removed from active codebase  
> **Original Location**: `src/features/chats/`  
> **Route**: `/chats`

## Overview

A real-time messaging/inbox feature with conversation threads and message history.

## Features

- **Inbox View**: List of conversations with search functionality
- **Conversation Threads**: View messages grouped by date
- **New Chat Dialog**: Create new conversations
- **Message Composition**: Text input with attachment options
- **Mobile Responsive**: Separate mobile/desktop views for selected user

## File Structure

```
features/chats/
├── index.tsx                 # Main Chats component
├── components/
│   └── new-chat.tsx          # Dialog for creating new conversations
└── data/
    ├── chat-types.ts         # TypeScript types
    └── convo.json            # Sample conversation data
```

## Data Types

```typescript
// ChatUser - A user with their messages
type ChatUser = {
  id: string
  fullName: string
  avatar: string
  messages: Convo[]
}

// Convo - A single message
type Convo = {
  sender: 'You' | string
  message: string
  timestamp: string // ISO date string
}
```

## Key Components

### Main Chat Component (`index.tsx`)
- State management for selected user, search, mobile view
- Filterable chat list by user name
- Message grouping by date using `date-fns`
- Header with search and theme switch

### New Chat Dialog (`components/new-chat.tsx`)
- Modal for starting new conversations
- User selection interface

## UI Components Used

- `@/components/ui/avatar`
- `@/components/ui/button`
- `@/components/ui/scroll-area`
- `@/components/ui/separator`
- `@/components/layout/header`
- `@/components/layout/main`

## Icons Used (lucide-react)

- `ArrowLeft`, `MoreVertical`, `Edit`
- `Paperclip`, `Phone`, `ImagePlus`
- `Plus`, `Search`, `Send`, `Video`
- `MessagesSquare`

## Dependencies

- `date-fns` - Date formatting
- `react` - State management

## Sample Data Format (`convo.json`)

```json
{
  "conversations": [
    {
      "id": "1",
      "fullName": "John Doe",
      "avatar": "/avatars/01.png",
      "messages": [
        {
          "sender": "You",
          "message": "Hello!",
          "timestamp": "2024-01-15T10:30:00Z"
        }
      ]
    }
  ]
}
```

## Re-integration Steps

1. Create `src/features/chats/` directory
2. Add components and data files as shown in structure
3. Create route at `src/routes/_authenticated/chats/index.tsx`:
   ```tsx
   import { createFileRoute } from '@tanstack/react-router'
   import { Chats } from '@/features/chats'

   export const Route = createFileRoute('/_authenticated/chats/')({
     component: Chats,
   })
   ```
4. Add sidebar entry in `sidebar-data.ts`:
   ```typescript
   {
     title: 'Chats',
     url: '/chats',
     badge: '3',
     icon: MessagesSquare,
   }
   ```

## Notes

- Uses local JSON for demo data
- Would need backend integration for real-time messaging
- Consider WebSocket integration for live updates
