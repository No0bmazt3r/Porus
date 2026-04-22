# Clerk Auth Integration & API Security Plan

> **Stack:** Next.js (Vercel) · Railway (Backend API) · Clerk Auth  
> **Social Providers:** Google · Apple · Facebook  
> **Environment Strategy:** Clerk Dev Instance (local) → Clerk Prod Instance (live)

---

## Table of Contents

1. [Environment Setup](#1-environment-setup)
2. [Install & Configure Clerk](#2-install--configure-clerk)
3. [Frontend Auth Setup (Next.js)](#3-frontend-auth-setup-nextjs)
4. [Social Login Providers](#4-social-login-providers)
5. [Backend Auth Setup (Railway)](#5-backend-auth-setup-railway)
6. [Endpoint Security Plan](#6-endpoint-security-plan)
7. [Middleware & Route Protection](#7-middleware--route-protection)
8. [Role-Based Access Control (RBAC)](#8-role-based-access-control-rbac)
9. [Error Handling & Auth Responses](#9-error-handling--auth-responses)
10. [Environment Variables Reference](#10-environment-variables-reference)
11. [Go-Live Checklist](#11-go-live-checklist)

---

## 1. Environment Setup

### Two Clerk Instances

| Instance | Used For | Social Login Config |
|----------|----------|---------------------|
| **Development** | `localhost` only | Shared credentials — zero setup |
| **Production** | Vercel live URL + Railway | You provide your own OAuth credentials |

### Local `.env.local`
```env
# Clerk — DEV instance keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_YOUR_DEV_KEY
CLERK_SECRET_KEY=sk_test_YOUR_DEV_SECRET

# Clerk redirect URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Your Railway backend URL
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### Vercel Environment Variables (Dashboard → Settings → Environment Variables)
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_YOUR_PROD_KEY
CLERK_SECRET_KEY=sk_live_YOUR_PROD_SECRET
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_API_URL=https://your-railway-app.up.railway.app
```

### Railway Environment Variables
```env
CLERK_SECRET_KEY=sk_live_YOUR_PROD_SECRET
CLERK_PUBLISHABLE_KEY=pk_live_YOUR_PROD_KEY
NODE_ENV=production
```

---

## 2. Install & Configure Clerk

### Install the SDK
```bash
npm install @clerk/nextjs
```

### Wrap your app — `app/layout.tsx`
```tsx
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

---

## 3. Frontend Auth Setup (Next.js)

### Sign In Page — `app/sign-in/[[...sign-in]]/page.tsx`
```tsx
import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <SignIn />
    </div>
  )
}
```

### Sign Up Page — `app/sign-up/[[...sign-up]]/page.tsx`
```tsx
import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <SignUp />
    </div>
  )
}
```

### User Button (Navbar)
```tsx
import { UserButton, SignedIn, SignedOut, SignInButton } from '@clerk/nextjs'

export function Navbar() {
  return (
    <nav>
      <SignedIn>
        <UserButton afterSignOutUrl="/" />
      </SignedIn>
      <SignedOut>
        <SignInButton />
      </SignedOut>
    </nav>
  )
}
```

### Get Current User in a Server Component
```tsx
import { currentUser } from '@clerk/nextjs/server'

export default async function ProfilePage() {
  const user = await currentUser()

  return <div>Hello, {user?.firstName}</div>
}
```

### Get Current User in a Client Component
```tsx
'use client'
import { useUser } from '@clerk/nextjs'

export function ProfileCard() {
  const { user, isLoaded } = useUser()

  if (!isLoaded) return <div>Loading...</div>

  return <div>Hello, {user?.firstName}</div>
}
```

### Send Auth Token to Backend (Client-side fetch)
```tsx
'use client'
import { useAuth } from '@clerk/nextjs'

export function SomeComponent() {
  const { getToken } = useAuth()

  async function fetchProtectedData() {
    const token = await getToken()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/protected`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await res.json()
    return data
  }
}
```

### Send Auth Token from Server Component / Server Action
```tsx
import { auth } from '@clerk/nextjs/server'

export async function getProtectedData() {
  const { getToken } = auth()
  const token = await getToken()

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/protected`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return res.json()
}
```

---

## 4. Social Login Providers

### Enable in Clerk Dashboard (Dev — zero config)

1. Go to **Clerk Dashboard → your Dev instance**
2. **User & Authentication → Social Connections**
3. Toggle on: **Google**, **Apple**, **Facebook**
4. Done ✅ — works on `localhost` immediately

### Production Setup (do this before going live)

#### Google
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project → **APIs & Services → Credentials → Create OAuth 2.0 Client ID**
3. Set **Authorized redirect URI** to:
   ```
   https://accounts.YOUR-CLERK-DOMAIN.clerk.accounts.dev/v1/oauth_callback
   ```
4. Copy **Client ID** and **Client Secret**
5. In Clerk Dashboard (Prod instance) → Social Connections → Google → paste credentials

#### Apple
1. Go to [developer.apple.com](https://developer.apple.com)
2. **Certificates, Identifiers & Profiles → Identifiers → Services IDs**
3. Create a new Service ID, enable **Sign In with Apple**
4. Set redirect URL to your Clerk callback URL (shown in Clerk dashboard)
5. Create a **Key** with Sign In with Apple enabled → download the `.p8` file
6. In Clerk Dashboard → Social Connections → Apple → paste Services ID, Team ID, Key ID, and Private Key

#### Facebook
1. Go to [developers.facebook.com](https://developers.facebook.com)
2. **Create App → Consumer**
3. Add **Facebook Login** product
4. Set **Valid OAuth Redirect URIs** to your Clerk callback URL
5. Copy **App ID** and **App Secret**
6. In Clerk Dashboard → Social Connections → Facebook → paste credentials

---

## 5. Backend Auth Setup (Railway)

### Install Clerk Backend SDK
```bash
npm install @clerk/backend
# or if using Express/Node directly:
npm install @clerk/express
```

### Express.js — Auth Middleware
```js
// middleware/auth.js
const { clerkClient, verifyToken } = require('@clerk/backend')

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing authorization header' })
    }

    const token = authHeader.split(' ')[1]

    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    })

    req.auth = {
      userId: payload.sub,
      sessionId: payload.sid,
    }

    next()
  } catch (err) {
    console.error('Auth error:', err.message)
    return res.status(401).json({ error: 'Unauthorized' })
  }
}

module.exports = { requireAuth }
```

### Optional: Get Full User Object on Backend
```js
const { clerkClient } = require('@clerk/backend')

async function getUserData(req, res) {
  const { userId } = req.auth
  const user = await clerkClient.users.getUser(userId)

  res.json({
    id: user.id,
    email: user.emailAddresses[0]?.emailAddress,
    name: `${user.firstName} ${user.lastName}`,
    imageUrl: user.imageUrl,
  })
}
```

### CORS Setup for Railway (allow Vercel frontend)
```js
const cors = require('cors')

app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-app.vercel.app',
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
```

---

## 6. Endpoint Security Plan

### Security Tiers

| Tier | Description | Who can access |
|------|-------------|----------------|
| **Public** | No auth needed | Anyone |
| **Authenticated** | Must be logged in | Any signed-in user |
| **Owner** | Must own the resource | The user whose data it is |
| **Admin** | Must have admin role | Admins only |

---

### Endpoint Classification

#### 🟢 PUBLIC — No auth required

| Method | Endpoint | Reason |
|--------|----------|--------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/webhook` | Clerk webhook (uses Clerk signature, not JWT) |
| GET | `/api/products` | Public product listing |
| GET | `/api/products/:id` | Public product detail |
| POST | `/api/contact` | Contact form |
| GET | `/api/categories` | Public category listing |

#### 🔵 AUTHENTICATED — Must be signed in

| Method | Endpoint | Reason |
|--------|----------|--------|
| GET | `/api/user/me` | Get own profile |
| PUT | `/api/user/me` | Update own profile |
| GET | `/api/dashboard` | Dashboard data |
| GET | `/api/orders` | Get own orders |
| POST | `/api/orders` | Create an order |
| GET | `/api/cart` | Get own cart |
| POST | `/api/cart` | Add to cart |
| DELETE | `/api/cart/:id` | Remove from cart |
| GET | `/api/notifications` | Get own notifications |
| POST | `/api/reviews` | Post a review |

#### 🟡 OWNER — Must own the resource

| Method | Endpoint | Reason |
|--------|----------|--------|
| GET | `/api/orders/:id` | View specific order — must be yours |
| PUT | `/api/orders/:id` | Edit order — must be yours |
| DELETE | `/api/orders/:id` | Cancel order — must be yours |
| GET | `/api/reviews/:id` | View review — must be yours |
| PUT | `/api/reviews/:id` | Edit review — must be yours |
| DELETE | `/api/reviews/:id` | Delete review — must be yours |
| GET | `/api/profile/:userId` | View profile — must match your userId |
| PUT | `/api/profile/:userId` | Edit profile — must match your userId |

#### 🔴 ADMIN — Must have admin role

| Method | Endpoint | Reason |
|--------|----------|--------|
| GET | `/api/admin/users` | List all users |
| DELETE | `/api/admin/users/:id` | Delete a user |
| GET | `/api/admin/orders` | View all orders |
| PUT | `/api/admin/orders/:id` | Update any order |
| POST | `/api/admin/products` | Create products |
| PUT | `/api/admin/products/:id` | Edit products |
| DELETE | `/api/admin/products/:id` | Delete products |
| GET | `/api/admin/analytics` | View analytics |

---

## 7. Middleware & Route Protection

### Next.js Middleware — `middleware.ts` (root of project)
```ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/health',
  '/api/products(.*)',
  '/api/categories(.*)',
  '/api/contact',
  '/api/auth/webhook',
])

export default clerkMiddleware((auth, req) => {
  if (!isPublicRoute(req)) {
    auth().protect()
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
```

### Backend: Owner Check Middleware
```js
// middleware/ownerOnly.js
function requireOwner(resourceUserIdGetter) {
  return (req, res, next) => {
    const resourceUserId = resourceUserIdGetter(req)
    const { userId } = req.auth

    if (userId !== resourceUserId) {
      return res.status(403).json({ error: 'Forbidden — you do not own this resource' })
    }

    next()
  }
}

// Usage:
app.get('/api/orders/:id', requireAuth, async (req, res, next) => {
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ error: 'Not found' })

  // Check ownership
  if (order.userId !== req.auth.userId) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  res.json(order)
})
```

### Backend: Admin Check Middleware
```js
// middleware/adminOnly.js
const { clerkClient } = require('@clerk/backend')

async function requireAdmin(req, res, next) {
  try {
    const { userId } = req.auth
    const user = await clerkClient.users.getUser(userId)
    const role = user.publicMetadata?.role

    if (role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden — admin access required' })
    }

    next()
  } catch (err) {
    return res.status(403).json({ error: 'Forbidden' })
  }
}

module.exports = { requireAdmin }
```

### Applying Middleware to Routes
```js
const { requireAuth } = require('./middleware/auth')
const { requireAdmin } = require('./middleware/adminOnly')

// Public
app.get('/api/products', getProducts)

// Authenticated only
app.get('/api/dashboard', requireAuth, getDashboard)
app.get('/api/orders', requireAuth, getMyOrders)
app.post('/api/orders', requireAuth, createOrder)

// Admin only
app.get('/api/admin/users', requireAuth, requireAdmin, getAllUsers)
app.delete('/api/admin/users/:id', requireAuth, requireAdmin, deleteUser)
app.post('/api/admin/products', requireAuth, requireAdmin, createProduct)
```

---

## 8. Role-Based Access Control (RBAC)

### Set Admin Role via Clerk Dashboard
1. Go to **Clerk Dashboard → Users**
2. Find the user → **Edit → Public Metadata**
3. Set:
```json
{
  "role": "admin"
}
```

### Or Set Role Programmatically (e.g., on first user creation)
```js
await clerkClient.users.updateUserMetadata(userId, {
  publicMetadata: {
    role: 'admin',
  },
})
```

### Read Role on Frontend
```tsx
import { useUser } from '@clerk/nextjs'

export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { user } = useUser()
  const role = user?.publicMetadata?.role

  if (role !== 'admin') return null

  return <>{children}</>
}
```

---

## 9. Error Handling & Auth Responses

### Standard Auth Error Response Format
```js
// Always return these shapes for auth errors:

// 401 — Not logged in
res.status(401).json({
  error: 'Unauthorized',
  message: 'You must be signed in to access this resource',
})

// 403 — Logged in but not allowed
res.status(403).json({
  error: 'Forbidden',
  message: 'You do not have permission to access this resource',
})

// 404 — Resource not found (use this instead of 403 to hide existence)
res.status(404).json({
  error: 'Not Found',
  message: 'Resource not found',
})
```

### Frontend: Handle Auth Errors Gracefully
```tsx
async function fetchData() {
  const token = await getToken()

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/protected`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (res.status === 401) {
    // Redirect to sign in
    window.location.href = '/sign-in'
    return
  }

  if (res.status === 403) {
    // Show a not-authorized message
    throw new Error('You do not have permission to do this')
  }

  return res.json()
}
```

### Clerk Webhook (Sync users to your DB)
```js
// app/api/auth/webhook/route.ts (Next.js App Router)
import { Webhook } from 'svix'
import { headers } from 'next/headers'

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

  const headerPayload = headers()
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  const body = await req.text()

  const wh = new Webhook(WEBHOOK_SECRET!)

  let evt: any

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id!,
      'svix-timestamp': svix_timestamp!,
      'svix-signature': svix_signature!,
    })
  } catch (err) {
    return new Response('Webhook verification failed', { status: 400 })
  }

  const { type, data } = evt

  if (type === 'user.created') {
    // Save user to your DB
    await createUserInDB({
      clerkId: data.id,
      email: data.email_addresses[0]?.email_address,
      name: `${data.first_name} ${data.last_name}`,
    })
  }

  if (type === 'user.deleted') {
    // Remove user from your DB
    await deleteUserFromDB(data.id)
  }

  return new Response('OK', { status: 200 })
}
```

---

## 10. Environment Variables Reference

### Frontend (Next.js / Vercel)

| Variable | Dev Value | Prod Value |
|----------|-----------|------------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_test_...` | `pk_live_...` |
| `CLERK_SECRET_KEY` | `sk_test_...` | `sk_live_...` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` | `/dashboard` |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | `https://your-app.railway.app` |
| `CLERK_WEBHOOK_SECRET` | `whsec_...` | `whsec_...` |

### Backend (Railway)

| Variable | Value |
|----------|-------|
| `CLERK_SECRET_KEY` | `sk_live_...` |
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | `https://your-app.vercel.app` |

---

## 11. Go-Live Checklist

### Before deploying to production:

- [ ] Create Clerk **Production instance** in dashboard
- [ ] Copy prod `pk_live_` and `sk_live_` keys to Vercel and Railway
- [ ] Set up **Google OAuth credentials** in Google Cloud Console → paste into Clerk prod
- [ ] Set up **Apple Sign In** in Apple Developer Portal → paste into Clerk prod
- [ ] Set up **Facebook Login** in Meta Developer Console → paste into Clerk prod
- [ ] Register your **Vercel domain** as authorized origin in Clerk dashboard
- [ ] Set CORS on Railway to allow your Vercel domain only
- [ ] Set up **Clerk Webhook** in dashboard (point to `/api/auth/webhook`) and paste `CLERK_WEBHOOK_SECRET`
- [ ] Test all social logins on production URL
- [ ] Confirm all protected routes return 401 when accessed without auth token
- [ ] Confirm admin routes return 403 for non-admin users
- [ ] Remove any hardcoded user IDs or bypass flags from dev testing

---

*Generated for: Next.js + Vercel + Railway + Clerk Auth stack*
