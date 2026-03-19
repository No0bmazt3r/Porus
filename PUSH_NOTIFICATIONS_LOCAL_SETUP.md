# Push Notifications Setup Guide - Music Post Reminders

## ✅ What's Been Implemented

### Backend (API)
- ✅ New `user_push_subscriptions` table for storing browser subscriptions per user
- ✅ `POST /v1/user/push-subscription` endpoint to save browser subscription  
- ✅ Scheduler now fetches subscription and includes it in worker payload
- ✅ `PushSubscriptionRepository` wired into processor

### Frontend (Web)
- ✅ Service worker (`/public/sw.js`) to handle incoming push notifications
- ✅ `lib/push.ts` utility to request permission + register subscription
- ✅ Auto-registers on sign-in for breadcrumb users
- ✅ New "Push Notifications" section in Settings → Notifications page
- ✅ VAPID public key in `.env.local` ✅ (already configured)

---

## ❌ Currently Missing for Local Testing

### 1. **Backend .env Configuration**
Your **local API needs the Cloudflare Worker URL and auth token** to send reminders.

**Create `/home/sharvin/projects/porus_ttp/Post-Terus-Porus-/apps/api/.env` with:**

```dotenv
# Copy from .env.production or .env.example and fill in:
PORT=4000
DATABASE_URL=postgresql://porus:porus@localhost:5432/porus_api?schema=public
WEB_ORIGIN=http://localhost:5173
API_PUBLIC_URL=http://localhost:4000

SCHEDULER_DRIVER=database
SCHEDULER_PROCESS_BATCH_SIZE=10
SCHEDULER_TRIGGER_TOKEN=your-random-secret-here

# CRITICAL FOR NOTIFICATIONS:
PUSH_NOTIFY_WORKER_URL=https://porus-notifications.sharvinkanesan6.workers.dev
PUSH_NOTIFY_AUTH_TOKEN=5e15f2eb3c7523e5f22ac852c98ada340713d02156aee3b876911dfb612ff8e6

# Other required keys from .env.production...
INSTAGRAM_APP_ID=...
INSTAGRAM_APP_SECRET=...
# ... etc
```

### 2. **Database Migration**
Your local DB needs the new `user_push_subscriptions` table:

```bash
cd /home/sharvin/projects/porus_ttp/Post-Terus-Porus-
pnpm --filter @porus/api prisma:migrate
```

This will apply pending migrations including the new table.

---

## 🚦 How to Test Locally

### Step 1: Start Services
```bash
# Terminal 1: API
cd /home/sharvin/projects/porus_ttp/Post-Terus-Porus-
pnpm --filter @porus/api dev

# Terminal 2: Web
pnpm --filter porus-ai dev    # or pnpm --filter @porus/web dev

# Terminal 3: Cron scheduler
pnpm --filter @porus/api dev:cron
```

### Step 2: Sign In
1. Go to `http://localhost:5173`
2. Sign in (mock credentials work)
3. **Automatically registers for push** on sign-in ✅

### Step 3: Verify Setup (Settings Page)
1. Navigate to: **Settings → Notifications**
2. You'll see: **"Browser Push Notifications"** section (NEW)
3. If already enabled: Green checkmark + "Push notifications enabled"
4. If not: Click **"Enable Push Notifications"** button
5. Browser will ask for permission → **Click "Allow"**

### Step 4: Test Music Post Reminder
1. Go to **Content Planner** → Schedule a new post
2. Check **"This post needs music"** ✅
3. Schedule for ~1 minute from now
4. Wait for scheduler to process (every minute)
5. **In browser console** you should see:
   ```
   [scheduler] processed due posts { processed: 1, succeeded: 1, failed: 0, scanned: 1 }
   ```
6. Check **browser notifications** - you should get a push notification! 🔔

---

## 🔧 Troubl troubleshooting

### Problem: "Push notifications are not supported in this browser"
**Solution:** Use Chrome, Edge, or Firefox. Safari on macOS doesn't support Web Push.

### Problem: Notification button shows but doesn't work
**Check:**
1. `VITE_VAPID_PUBLIC_KEY` is in `/apps/web/.env.local` ✅ (you have this)
2. Service worker loads: Open DevTools → Application → Service Workers → should show `/sw.js` registered

### Problem: No notification received
**Check API logs:**
```bash
# Watch API logs in terminal running `pnpm --filter @porus/api dev`
# Look for: "Notification delivery failed" or "Missing data.subscription"
```

If you see "Missing data.subscription" → means subscription wasn't saved to DB
→ User didn't complete push permission flow on settings page

### Problem: 400 error from Cloudflare Worker
This means Worker received payload but subscription was null/invalid:
```
Notification delivery failed: 400 - Missing data.subscription
```

**Solution:** Make sure user:
1. Clicked "Enable Push Notifications" in settings
2. Granted browser permission
3. Subscription saved to DB after step 2

---

## Files Modified/Added

✅ **New files:**
- `apps/api/src/modules/notifications/push-subscription.repository.ts` - DB access layer
- `apps/api/src/modules/notifications/push-subscription.controller.ts` - API route
- `apps/api/prisma/migrations/20260319153000_user_push_subscriptions/` - DB migration
- `apps/web/public/sw.js` - Service worker for handling notifications
- `apps/web/src/lib/push.ts` - Browser registration utility
- `apps/web/src/features/settings/notifications/push-notifications-form.tsx` - Settings UI

✅ **Modified files:**
- `apps/api/src/app.ts` - Wired push subscription route + repository
- `apps/api/src/modules/scheduler/scheduled-post.processor.ts` - Fetches + includes subscription
- `apps/api/src/runtime/background.ts` - Wired into worker/cron processes
- `apps/web/src/features/auth/sign-in/components/user-auth-form.tsx` - Auto-register on sign-in
- `apps/web/src/features/settings/notifications/notifications-form.tsx` - Added push notifications form

---

## What Happens End-to-End

```
1. User signs in → push.registerPushSubscription() called
2. Browser shows native permission dialog
3. User clicks "Allow" → subscription generated by browser
4. Subscription sent to POST /v1/user/push-subscription
5. Stored in user_push_subscriptions table (keyed by userId)
6. User schedules post with hasMusic=true
7. Scheduler runs → fetches subscription from DB
8. Scheduler sends to Cloudflare Worker with subscription + payload
9. Worker uses subscription to send web push notification
10. Browser shows notification → User clicks → Opens Instagram
```

---

## Next Steps

1. **Copy your `.env.production` to `.env` in `apps/api/`**
2. **Run migrations:** `pnpm --filter @porus/api prisma:migrate`
3. **Test on local** following the steps above
4. **Check browser DevTools → Console** for any errors

Let me know if you hit any issues! 🚀
