# Free VM Deployment

This is the lowest-cost clean deployment path for the current backend.

## Why this shape

- `api` handles HTTP traffic only.
- `worker` handles BullMQ jobs only.
- `cron` handles scheduled maintenance only.
- `postgres`, `redis`, and `minio` stay on the same VM to avoid managed-service costs.
- `caddy` terminates TLS so the Vercel frontend can call the backend over HTTPS.

## Recommended target

- One small Linux VM with Docker and Docker Compose.
- A domain with these DNS records pointed at the VM:
  - `api.example.com`
  - `storage.example.com`
  - `minio.example.com`

## Files

- Compose stack: `apps/api/deploy/docker-compose.free.yml`
- TLS proxy: `apps/api/deploy/Caddyfile`
- VM env example: `apps/api/deploy/.env.vm.example`
- App env example: `apps/api/.env.example`

## Setup

1. Copy the API env file.

   `cp apps/api/.env.example apps/api/.env.production`

2. Edit `apps/api/.env.production` for production.

   Required changes:
   - set `WEB_ORIGIN` to your Vercel domain
   - set `API_PUBLIC_URL` to `https://api.example.com`
   - set `INSTAGRAM_REDIRECT_URI` to `https://api.example.com/v1/integrations/instagram/callback`
   - set `DATABASE_URL` to `postgresql://porus:<password>@postgres:5432/porus_api?schema=public`
   - set `REDIS_URL` to `redis://redis:6379`
   - set `MINIO_ENDPOINT` to `storage.example.com`
   - set `MINIO_PORT` to `443`
   - set `MINIO_USE_SSL` to `true`
   - set `MINIO_ACCESS_KEY` and `MINIO_SECRET_KEY` to the MinIO root credentials

3. Copy the VM env file.

   `cp apps/api/deploy/.env.vm.example apps/api/deploy/.env.vm`

4. Edit `apps/api/deploy/.env.vm` with real domains and passwords.

5. Start the stack.

   `docker compose -f apps/api/deploy/docker-compose.free.yml --env-file apps/api/deploy/.env.vm up -d --build`

6. Point the Vercel frontend at the backend.

   Set `VITE_API_BASE_URL=https://api.example.com` in the Vercel project.

## Notes

- Keep this stack at a single replica. Running multiple `worker` or `cron` instances changes behavior.
- `api` runs `prisma migrate deploy` before boot.
- MinIO presigned URLs are generated from `MINIO_ENDPOINT`, so it must be a public hostname reachable by browsers.
- This is the cheapest path, but the VM becomes your single point of failure.