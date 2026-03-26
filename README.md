# Porus AI - Post Terus Porus

> **Automated Content Pipeline:** AI Caption Generation · Content Scheduling · Analytics Insights · Media Management

---

## 🚀 Recent Updates & Features

### **Authentication & Security**

- **Clerk Auth Integration**: Full end-to-end authentication with Clerk (Social Logins: Google, Apple, Facebook).
- **User Data Syncing**: Automatic syncing of Clerk user data (Name, Email, Avatar) to local PostgreSQL via Svix Webhooks.
- **Splat Routing**: Support for Clerk's nested auth paths (e.g., email verification) in TanStack Router.
- **Rate Limiting**: Intelligent general and auth rate limiting, with exemptions for static assets to ensure smooth UI performance.

### **AI & Analytics**

- **Instagram Demographic Fix**: Updated follower demographic fetching to comply with new Meta API requirements (metric_type and breakdown parameters).
- **Analytics Service Refactor**: Refactored the 500+ line `AnalyticsService` into modular, SOLID-compliant sub-services (`PerformanceService`, `ContentService`, `Utils`).
- **AI Consultant Enhancements**: Fixed UI overlaps in the chat interface and synced real user avatars from Clerk into the chat bubbles.

---

## 🛠️ Project Structure

- `apps/api`: Express.js backend (Railway)
- `apps/web`: React + TanStack Router frontend (Vercel)
- `packages/ui`: Shared UI component library
- `prisma`: Database schema and migrations

---

## ⚙️ Getting Started

### **Backend Setup (apps/api)**

1. Copy `.env.example` to `.env`.
2. **Clerk Configuration**:
   - `CLERK_SECRET_KEY`: Found in Clerk Dashboard > API Keys.
   - `CLERK_WEBHOOK_SECRET`: Found in Clerk Dashboard > Webhooks (Signing Secret).
3. **Run Migrations**:
   ```bash
   pnpm prisma migrate dev
   ```

### **Frontend Setup (apps/web)**

1. Copy `.env.example` to `.env.local`.
2. Add `VITE_CLERK_PUBLISHABLE_KEY`.

---

## 🚢 Deployment & CI/CD

### **GitHub Actions**

- **deploy-api.yml**: Handles linting, building, and pushing the API to Railway.
- **deploy-web.yml**: Handles linting and building the frontend for Vercel.

### **Database Migrations on Railway**

The deployment uses the `start:prod` script in `apps/api/package.json`:

```bash
prisma migrate deploy && pnpm run db:seed && node dist/main.js
```

This ensures that **every deployment automatically applies new Prisma migrations** before the server starts. You do not need to run migrations manually in production.

---

## 🔑 Environment Variables Checklist (Railway)

Ensure these are set in your Railway project variables:

- `DATABASE_URL`
- `CLERK_SECRET_KEY`
- `CLERK_WEBHOOK_SECRET`
- `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY`
- `REDIS_URL`
- `GEMINI_API_KEY`
