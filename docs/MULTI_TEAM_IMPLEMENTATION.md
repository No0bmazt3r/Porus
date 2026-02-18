# Multi-Team Implementation Guide

This document provides a comprehensive technical guide for implementing the multi-team feature in Porus AI.

## Overview

The team switching functionality allows users to belong to multiple teams/organizations and switch between them. This affects data isolation, permissions, and context throughout the application.

---

## Current Architecture

### Key Files

| File | Purpose |
|------|---------|
| `src/components/layout/sidebar/team-switcher.tsx` | UI component for team selection dropdown |
| `src/components/layout/sidebar/data/sidebar-data.ts` | Static team data configuration |
| `src/components/layout/sidebar/app-sidebar.tsx` | Integrates TeamSwitcher into sidebar |

### Current Data Structure

```typescript
// src/components/layout/sidebar/data/sidebar-data.ts
teams: [
  {
    name: 'Porus AI',
    logo: Logo,
    plan: 'Porus AI',
  },
]
```

### TeamSwitcher Props

```typescript
type TeamSwitcherProps = {
  teams: {
    name: string
    logo: React.ElementType
    plan: string
  }[]
}
```

---

## Implementation Steps

### Step 1: Extend Team Data Model

Create a proper Team type with all necessary fields:

```typescript
// src/types/team.ts
export interface Team {
  id: string
  name: string
  slug: string
  logo?: string | null
  plan: 'free' | 'pro' | 'enterprise'
  role: 'owner' | 'admin' | 'member' | 'viewer'
  createdAt: Date
  updatedAt: Date
}

export interface TeamMembership {
  teamId: string
  userId: string
  role: Team['role']
  joinedAt: Date
}
```

### Step 2: Create Team Store

Use Zustand for global team state management:

```typescript
// src/stores/team-store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Team } from '@/types/team'

interface TeamState {
  teams: Team[]
  activeTeam: Team | null
  isLoading: boolean
  error: string | null
  
  // Actions
  setTeams: (teams: Team[]) => void
  setActiveTeam: (team: Team) => void
  addTeam: (team: Team) => void
  removeTeam: (teamId: string) => void
  updateTeam: (teamId: string, updates: Partial<Team>) => void
  fetchTeams: () => Promise<void>
}

export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      teams: [],
      activeTeam: null,
      isLoading: false,
      error: null,

      setTeams: (teams) => set({ teams }),
      
      setActiveTeam: (team) => set({ activeTeam: team }),
      
      addTeam: (team) => set((state) => ({ 
        teams: [...state.teams, team] 
      })),
      
      removeTeam: (teamId) => set((state) => ({
        teams: state.teams.filter((t) => t.id !== teamId),
        activeTeam: state.activeTeam?.id === teamId ? null : state.activeTeam,
      })),
      
      updateTeam: (teamId, updates) => set((state) => ({
        teams: state.teams.map((t) => 
          t.id === teamId ? { ...t, ...updates } : t
        ),
        activeTeam: state.activeTeam?.id === teamId 
          ? { ...state.activeTeam, ...updates } 
          : state.activeTeam,
      })),

      fetchTeams: async () => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch('/api/teams')
          const teams = await response.json()
          set({ teams, activeTeam: teams[0] || null, isLoading: false })
        } catch (error) {
          set({ error: 'Failed to fetch teams', isLoading: false })
        }
      },
    }),
    {
      name: 'team-storage',
      partialize: (state) => ({ activeTeam: state.activeTeam }),
    }
  )
)
```

### Step 3: Create Team Context Provider

```typescript
// src/context/team-provider.tsx
import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useTeamStore } from '@/stores/team-store'
import type { Team } from '@/types/team'

interface TeamContextValue {
  teams: Team[]
  activeTeam: Team | null
  isLoading: boolean
  switchTeam: (team: Team) => void
  createTeam: (data: CreateTeamInput) => Promise<Team>
}

const TeamContext = createContext<TeamContextValue | null>(null)

export function TeamProvider({ children }: { children: ReactNode }) {
  const { teams, activeTeam, isLoading, setActiveTeam, fetchTeams } = useTeamStore()

  useEffect(() => {
    fetchTeams()
  }, [fetchTeams])

  const switchTeam = (team: Team) => {
    setActiveTeam(team)
    // Optionally: Redirect to team-specific dashboard
    // window.location.href = `/${team.slug}/dashboard`
  }

  const createTeam = async (data: CreateTeamInput): Promise<Team> => {
    const response = await fetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const team = await response.json()
    useTeamStore.getState().addTeam(team)
    return team
  }

  return (
    <TeamContext.Provider value={{ teams, activeTeam, isLoading, switchTeam, createTeam }}>
      {children}
    </TeamContext.Provider>
  )
}

export const useTeam = () => {
  const context = useContext(TeamContext)
  if (!context) {
    throw new Error('useTeam must be used within a TeamProvider')
  }
  return context
}
```

### Step 4: Update TeamSwitcher Component

```typescript
// src/components/layout/sidebar/team-switcher.tsx
import * as React from 'react'
import { ChevronsUpDown, Plus, Settings, Users } from 'lucide-react'
import { useTeam } from '@/context/team-provider'
import { CreateTeamDialog } from './create-team-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export function TeamSwitcher() {
  const { isMobile } = useSidebar()
  const { teams, activeTeam, switchTeam } = useTeam()
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false)

  if (!activeTeam) return null

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size='lg'
                className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
              >
                <Avatar className='size-8 rounded-lg'>
                  <AvatarImage src={activeTeam.logo || undefined} alt={activeTeam.name} />
                  <AvatarFallback className='rounded-lg'>
                    {activeTeam.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className='grid flex-1 text-start text-sm leading-tight'>
                  <span className='truncate font-semibold'>{activeTeam.name}</span>
                  <span className='truncate text-xs capitalize'>{activeTeam.plan}</span>
                </div>
                <ChevronsUpDown className='ms-auto' />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
              align='start'
              side={isMobile ? 'bottom' : 'right'}
              sideOffset={4}
            >
              <DropdownMenuLabel className='text-xs text-muted-foreground'>
                Teams
              </DropdownMenuLabel>
              {teams.map((team, index) => (
                <DropdownMenuItem
                  key={team.id}
                  onClick={() => switchTeam(team)}
                  className='gap-2 p-2'
                >
                  <Avatar className='size-6 rounded-sm'>
                    <AvatarImage src={team.logo || undefined} alt={team.name} />
                    <AvatarFallback className='rounded-sm text-xs'>
                      {team.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className='flex-1 truncate'>{team.name}</span>
                  {team.id === activeTeam.id && (
                    <span className='size-2 rounded-full bg-primary' />
                  )}
                  <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className='gap-2 p-2'
                onClick={() => setCreateDialogOpen(true)}
              >
                <div className='flex size-6 items-center justify-center rounded-md border bg-background'>
                  <Plus className='size-4' />
                </div>
                <span className='font-medium text-muted-foreground'>Create team</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      
      <CreateTeamDialog 
        open={createDialogOpen} 
        onOpenChange={setCreateDialogOpen} 
      />
    </>
  )
}
```

### Step 5: Create Team Dialog Component

```typescript
// src/components/layout/create-team-dialog.tsx
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTeam } from '@/context/team-provider'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const createTeamSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens only'),
  plan: z.enum(['free', 'pro', 'enterprise']),
})

type CreateTeamInput = z.infer<typeof createTeamSchema>

interface CreateTeamDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateTeamDialog({ open, onOpenChange }: CreateTeamDialogProps) {
  const { createTeam } = useTeam()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<CreateTeamInput>({
    resolver: zodResolver(createTeamSchema),
    defaultValues: {
      name: '',
      slug: '',
      plan: 'free',
    },
  })

  const onSubmit = async (data: CreateTeamInput) => {
    setIsLoading(true)
    try {
      await createTeam(data)
      form.reset()
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to create team:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    form.setValue('slug', slug)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle>Create team</DialogTitle>
          <DialogDescription>
            Create a new team to collaborate with others.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Team name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Acme Inc.'
                      {...field}
                      onChange={(e) => {
                        field.onChange(e)
                        handleNameChange(e.target.value)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='slug'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Team URL</FormLabel>
                  <FormControl>
                    <div className='flex items-center'>
                      <span className='text-sm text-muted-foreground'>app.porus.ai/</span>
                      <Input placeholder='acme-inc' {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='plan'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Plan</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select a plan' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='free'>Free</SelectItem>
                      <SelectItem value='pro'>Pro</SelectItem>
                      <SelectItem value='enterprise'>Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type='submit' disabled={isLoading}>
                {isLoading ? 'Creating...' : 'Create team'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
```

---

## Backend API Requirements

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teams` | List user's teams |
| POST | `/api/teams` | Create new team |
| GET | `/api/teams/:id` | Get team details |
| PATCH | `/api/teams/:id` | Update team |
| DELETE | `/api/teams/:id` | Delete team |
| GET | `/api/teams/:id/members` | List team members |
| POST | `/api/teams/:id/members` | Invite member |
| DELETE | `/api/teams/:id/members/:userId` | Remove member |

### Database Schema (Prisma)

```prisma
model Team {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  logo      String?
  plan      Plan     @default(FREE)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  members   TeamMember[]
  
  @@index([slug])
}

model TeamMember {
  id       String   @id @default(cuid())
  teamId   String
  userId   String
  role     TeamRole @default(MEMBER)
  joinedAt DateTime @default(now())
  
  team Team @relation(fields: [teamId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([teamId, userId])
  @@index([userId])
}

enum Plan {
  FREE
  PRO
  ENTERPRISE
}

enum TeamRole {
  OWNER
  ADMIN
  MEMBER
  VIEWER
}
```

---

## URL-Based Team Routing

For team-scoped routes, update the router configuration:

```typescript
// src/routes/_authenticated/$teamSlug/index.tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/$teamSlug/')({
  component: TeamDashboard,
  loader: async ({ params }) => {
    const team = await fetchTeam(params.teamSlug)
    if (!team) throw notFound()
    return { team }
  },
})

function TeamDashboard() {
  const { team } = Route.useLoaderData()
  return <Dashboard team={team} />
}
```

---

## Data Isolation

Ensure all API requests include the active team context:

```typescript
// src/lib/api-client.ts
import { useTeamStore } from '@/stores/team-store'

export const apiClient = {
  fetch: async (url: string, options: RequestInit = {}) => {
    const activeTeam = useTeamStore.getState().activeTeam
    
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'X-Team-ID': activeTeam?.id || '',
      },
    })
  },
}
```

---

## Testing Checklist

- [ ] Create new team
- [ ] Switch between teams
- [ ] Team-specific data isolation
- [ ] Invite members to team
- [ ] Remove members from team
- [ ] Update team settings
- [ ] Delete team (owner only)
- [ ] Role-based permissions
- [ ] Logo upload and display
- [ ] Keyboard shortcuts (⌘1, ⌘2, etc.)

---

## Security Considerations

1. **Authorization**: Always verify team membership on the backend
2. **Data isolation**: Use middleware to scope queries to active team
3. **Role checks**: Implement role-based access control for team actions
4. **Audit logging**: Log team-related actions for compliance

---

## Migration Path

1. Create database tables/collections for teams
2. Create default team for existing users
3. Migrate existing data to be team-scoped
4. Deploy backend API endpoints
5. Update frontend with new TeamProvider
6. Enable "Add team" button in TeamSwitcher
7. Monitor and iterate

---

## Resources

- [shadcn/ui Dropdown Menu](https://ui.shadcn.com/docs/components/dropdown-menu)
- [Zustand Persist Middleware](https://github.com/pmndrs/zustand#persist-middleware)
- [TanStack Router Params](https://tanstack.com/router/latest/docs/framework/react/guide/route-params)
