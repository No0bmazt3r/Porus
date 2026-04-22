# Clerk Authentication Guide

> Full implementation guide for sign up, sign in, sign out, protected routes, and user data in Next.js (App Router).

---

## How Clerk Works

```
Browser → ClerkProvider (reads session cookie)
                │
                ├─ Client: useAuth() / useUser() hooks
                └─ Server: auth() / currentUser() helpers
                           │
                           └─ middleware.ts (gatekeeper before route renders)
```

Clerk sets a session cookie on sign-in. Every request after that is automatically authenticated — you never manage JWTs manually.

---

## Step 1 — Install & Set Up

```bash
npm install @clerk/nextjs
```

### `.env.local`
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

Get your keys from the [Clerk Dashboard](https://dashboard.clerk.com) → your app → API Keys.

---

## Step 2 — Wrap Your App with ClerkProvider

```tsx
// app/layout.tsx
import { ClerkProvider } from '@clerk/nextjs'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
```

`ClerkProvider` boots the Clerk client and exposes React Context so any component can use `useAuth()` or `useUser()`.

---

## Step 3 — Add Middleware (Route Protection)

Create `middleware.ts` at your project root (or `src/middleware.ts`):

```ts
// middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/settings(.*)',
  '/api/(?!webhooks)(.*)',   // protect all API routes except webhooks
])

export default clerkMiddleware((auth, req) => {
  if (isProtectedRoute(req)) {
    auth.protect() // redirects unauthenticated users to /sign-in
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
```

> ⚠️ Use only **one** `middleware.ts` file. Multiple middleware files cause redirect loops.

---

## Step 4 — Sign Up Page

```tsx
// app/sign-up/[[...sign-up]]/page.tsx
import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <SignUp />
    </div>
  )
}
```

The `[[...sign-up]]` catch-all folder is required — Clerk uses sub-routes internally for the multi-step sign-up flow.

---

## Step 5 — Sign In Page

```tsx
// app/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <SignIn />
    </div>
  )
}
```

---

## Step 6 — Sign Out

### Option A — `<UserButton />` (easiest, includes avatar + sign out dropdown)
```tsx
import { UserButton } from '@clerk/nextjs'

export default function Navbar() {
  return (
    <nav>
      <UserButton afterSignOutUrl="/" />
    </nav>
  )
}
```

### Option B — Custom sign out button
```tsx
'use client'
import { useClerk } from '@clerk/nextjs'

export default function SignOutButton() {
  const { signOut } = useClerk()

  return (
    <button onClick={() => signOut({ redirectUrl: '/' })}>
      Sign out
    </button>
  )
}
```

---

## Step 7 — Read Auth State on the Client

### Check if signed in + get userId
```tsx
'use client'
import { useAuth } from '@clerk/nextjs'

export default function Page() {
  const { isLoaded, isSignedIn, userId, sessionId, getToken } = useAuth()

  if (!isLoaded) return <p>Loading...</p>
  if (!isSignedIn) return <p>Not signed in</p>

  return <p>Hello user {userId}!</p>
}
```

### Get full user object (name, email, avatar, etc.)
```tsx
'use client'
import { useUser } from '@clerk/nextjs'

export default function Profile() {
  const { isLoaded, isSignedIn, user } = useUser()

  if (!isLoaded || !isSignedIn) return null

  return (
    <div>
      <img src={user.imageUrl} alt="avatar" />
      <p>{user.fullName}</p>
      <p>{user.emailAddresses[0].emailAddress}</p>
    </div>
  )
}
```

---

## Step 8 — Read Auth State on the Server

### In a Server Component
```tsx
// app/dashboard/page.tsx
import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const { userId } = await auth()

  if (!userId) redirect('/sign-in')

  const user = await currentUser()

  return <h1>Welcome, {user?.firstName}!</h1>
}
```

### In a Route Handler (API route)
```ts
// app/api/me/route.ts
import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'

export async function GET() {
  const { isAuthenticated } = await auth()
  if (!isAuthenticated) {
    return new Response('Unauthorized', { status: 401 })
  }

  const user = await currentUser()
  return NextResponse.json({
    userId: user?.id,
    email: user?.emailAddresses[0].emailAddress,
  })
}
```

> ℹ️ `currentUser()` counts against your Backend API rate limit. Use `useUser()` on the client side when possible, and only use `currentUser()` when you specifically need server-side user data.

---

## Step 9 — Sync User to Your Database (Webhooks)

When a user signs up via Clerk, you'll want to create a record in your own DB. Use a webhook for this.

### Create the webhook endpoint
```ts
// app/api/webhooks/clerk/route.ts
import { Webhook } from 'svix'
import { headers } from 'next/headers'
import { WebhookEvent } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET
  if (!WEBHOOK_SECRET) throw new Error('Missing CLERK_WEBHOOK_SECRET')

  const headerPayload = await headers()
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  const payload = await req.json()
  const body = JSON.stringify(payload)

  const wh = new Webhook(WEBHOOK_SECRET)
  let evt: WebhookEvent

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id!,
      'svix-timestamp': svix_timestamp!,
      'svix-signature': svix_signature!,
    }) as WebhookEvent
  } catch {
    return new Response('Invalid signature', { status: 400 })
  }

  if (evt.type === 'user.created') {
    await db.user.create({
      data: {
        clerkId: evt.data.id,
        email: evt.data.email_addresses[0].email_address,
        name: `${evt.data.first_name ?? ''} ${evt.data.last_name ?? ''}`.trim(),
      },
    })
  }

  if (evt.type === 'user.deleted') {
    await db.user.delete({ where: { clerkId: evt.data.id } })
  }

  return new Response('OK', { status: 200 })
}
```

### Add to `.env.local`
```env
CLERK_WEBHOOK_SECRET=whsec_...
```

Get the webhook secret from Clerk Dashboard → Webhooks → your endpoint → Signing Secret.

---

## Step 10 — Sync Helper (Alternative to Webhooks)

If you don't want to set up webhooks, call this on sign-in:

```ts
// lib/auth.ts
import { auth, currentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function syncUserWithDatabase() {
  const { userId } = await auth()
  if (!userId) return null

  const clerkUser = await currentUser()
  if (!clerkUser) return null

  return db.user.upsert({
    where: { clerkId: clerkUser.id },
    update: {
      email: clerkUser.emailAddresses[0]?.emailAddress,
      name: `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim(),
      imageUrl: clerkUser.imageUrl,
    },
    create: {
      clerkId: clerkUser.id,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? '',
      name: `${clerkUser.firstName ?? ''} ${clerkUser.lastName ?? ''}`.trim(),
      imageUrl: clerkUser.imageUrl,
    },
  })
}
```

---

## File Structure

```
your-app/
├── .env.local
├── middleware.ts                          ← route protection
├── app/
│   ├── layout.tsx                         ← ClerkProvider wraps here
│   ├── sign-in/[[...sign-in]]/page.tsx    ← sign in page
│   ├── sign-up/[[...sign-up]]/page.tsx    ← sign up page
│   ├── dashboard/
│   │   └── page.tsx                       ← protected page
│   └── api/
│       ├── me/route.ts                    ← protected API route
│       └── webhooks/clerk/route.ts        ← user sync webhook
├── components/
│   ├── Navbar.tsx                         ← UserButton lives here
│   └── SignOutButton.tsx                  ← custom sign out
└── lib/
    └── auth.ts                            ← syncUserWithDatabase()
```

---

## Quick Reference

| What you need | Use |
|---|---|
| Is user signed in? (client) | `useAuth().isSignedIn` |
| User's name/email/avatar (client) | `useUser().user` |
| userId in server component | `await auth()` |
| Full user object on server | `await currentUser()` |
| Sign out button | `<UserButton />` or `useClerk().signOut()` |
| Protect a route | `auth.protect()` in `middleware.ts` |
| Sync user to your DB | Webhook on `user.created` |
| Get token for external API | `useAuth().getToken()` |

---

## Common Pitfalls

> ⚠️ **Only one `middleware.ts`** — don't create separate middleware files per route group. Put all auth logic in one file using `createRouteMatcher`.

> ⚠️ **Wrong import** — `@clerk/nextjs` is client-side. `@clerk/nextjs/server` is server-side. Using the wrong one breaks your build.

> ⚠️ **Don't manually redirect on protected pages** — let the middleware handle it. Manual redirects + middleware redirects = redirect loops.

> ⚠️ **Don't expose the full `currentUser()` object to the frontend** — it includes `privateMetadata`. Only pass the fields you need.

> ℹ️ **Index `clerkId`** in your User table — you'll be querying by it constantly.

---

## Related Docs

- [Clerk Next.js Quickstart](https://clerk.com/docs/nextjs/getting-started/quickstart)
- [clerkMiddleware() reference](https://clerk.com/docs/reference/nextjs/clerk-middleware)
- [auth() reference](https://clerk.com/docs/reference/nextjs/app-router/auth)
- [currentUser() reference](https://clerk.com/docs/reference/nextjs/app-router/current-user)
- [Custom sign-out flow](https://clerk.com/docs/guides/development/custom-flows/authentication/sign-out)
