# Free VM Deployment

This is the lowest-cost clean deployment path for the current backend.

## Why this shape

- `api` handles HTTP traffic only.
- `worker` handles BullMQ queue jobs (optional for free-tier).
- `cron` handles scheduled maintenance and post publishing.
- Scheduling uses either Redis queue (always-on) or database polling (free-tier friendly).
- `postgres`, `redis`, and `minio` stay on the same VM to avoid managed-service costs.
- `caddy` terminates TLS so the Vercel frontend can call the backend over HTTPS.

**See [SCHEDULER_MODES.md](./SCHEDULER_MODES.md) for detailed setup of queue vs database scheduling.**

## Do I need a domain?

Yes. The backend needs stable public HTTPS hostnames for three reasons:

1. Your Vercel frontend is served over HTTPS and cannot call a plain HTTP IP without browser security errors.
2. Instagram OAuth requires a fixed callback URL registered in your Meta app.
3. MinIO presigned upload/download URLs must be reachable by the browser directly.

If you do not have a domain yet, the cheapest option is a `$1/year` `.xyz` domain from Namecheap or Porkbun. Without it you cannot complete Instagram OAuth or media uploads from production.

**No domain alternative:** See [SCHEDULER_MODES.md](./SCHEDULER_MODES.md) for a Railway/Render approach that uses a provider-issued HTTPS hostname instead.

## Step 1 — Get a VM

Recommended free options:

- **Oracle Cloud Always Free** — 4 OCPU + 24 GB RAM (Ampere A1). Best option but requires approval.
- **Google Cloud Free Tier** — `e2-micro` in `us-west1`, `us-central1`, or `us-east1`. 30 GB disk.
- **AWS Free Tier** — `t2.micro` (750 hrs/month for 12 months).

Minimum spec: 1 CPU, 1 GB RAM, Ubuntu 22.04 or 24.04, open ports 80 and 443 in the firewall/security group.

## Step 2 — Point DNS at the VM

Once you have the VM public IP, add these DNS A records in your domain registrar:

```
api.yourdomain.com      → <VM_PUBLIC_IP>
storage.yourdomain.com → <VM_PUBLIC_IP>
minio.yourdomain.com   → <VM_PUBLIC_IP>  (optional console)
```

Wait for DNS propagation (usually under 5 minutes with Cloudflare, up to 24 hours with others).

Verify:
```bash
dig +short api.yourdomain.com
# should return your VM IP
```

## Step 3 — Install Docker on the VM

SSH into the VM and run:

```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg git
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker "$USER"
newgrp docker
docker --version
docker compose version
```

## Step 4 — Clone the repo

```bash
git clone https://github.com/<your-user>/<your-repo>.git
cd <repo-folder>
git checkout main   # or your production branch
```

## Recommended target for free tier

- One small Linux VM (see Step 1 above).
- A domain with these DNS records pointed at the VM:
  - `api.yourdomain.com`
  - `storage.yourdomain.com`
  - `minio.yourdomain.com` (optional console access)

## Files

- Compose stack: `apps/api/deploy/docker-compose.free.yml`
- TLS proxy: `apps/api/deploy/Caddyfile`
- VM env example: `apps/api/deploy/.env.vm.example`
- App env example: `apps/api/.env.example`
- **Scheduler guide: `apps/api/docs/SCHEDULER_MODES.md`**

## Setup

1. Copy the API env file.

   ```bash
   cp apps/api/.env.example apps/api/.env.production
   ```

2. Edit `apps/api/.env.production` for production.

   **For free-tier (recommended):**

   ```env
   PORT=4000
   DATABASE_URL=postgresql://porus:YOUR_DB_PASSWORD@postgres:5432/porus_api?schema=public
   WEB_ORIGIN=https://your-frontend.vercel.app
   API_PUBLIC_URL=https://api.yourdomain.com

   SCHEDULER_DRIVER=database
   SCHEDULER_PROCESS_BATCH_SIZE=10

   INSTAGRAM_APP_ID=your_meta_app_id
   INSTAGRAM_APP_SECRET=your_meta_app_secret
   INSTAGRAM_REDIRECT_URI=https://api.yourdomain.com/v1/integrations/instagram/callback
   TOKEN_ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef

   MINIO_ENDPOINT=storage.yourdomain.com
   MINIO_PORT=443
   MINIO_USE_SSL=true
   MINIO_ACCESS_KEY=porusminio
   MINIO_SECRET_KEY=YOUR_MINIO_PASSWORD
   MINIO_BUCKET=porus-media
   MINIO_PUBLIC_BASE_URL=https://storage.yourdomain.com
   ```

   Generate the encryption key with:
   ```bash
   openssl rand -hex 32
   ```

3. Copy the VM env file.

   ```bash
   cp apps/api/deploy/.env.vm.example apps/api/deploy/.env.vm
   ```

4. Edit `apps/api/deploy/.env.vm` with your real values.

   Full example:

   ```env
   API_DOMAIN=api.yourdomain.com
   STORAGE_DOMAIN=storage.yourdomain.com
   STORAGE_CONSOLE_DOMAIN=minio.yourdomain.com

   POSTGRES_USER=porus
   POSTGRES_DB=porus_api
   POSTGRES_PASSWORD=change-me-strong-password

   MINIO_ROOT_USER=porusminio
   MINIO_ROOT_PASSWORD=change-me-strong-password
   ```

   Keep `POSTGRES_PASSWORD` the same value you use in `DATABASE_URL` inside `.env.production`.
   Keep `MINIO_ROOT_PASSWORD` the same value you use for `MINIO_SECRET_KEY` inside `.env.production`.

5. Pre-flight check before starting.

   - DNS for `api.yourdomain.com` resolves to the VM IP.
   - Ports 80 and 443 are open in the VM firewall/security group.
   - Both env files are saved and passwords match.
   - Run `docker info` on the VM to confirm Docker is running.

6. Start the stack (free-tier, database scheduler, no Redis worker).

   ```bash
   docker compose -f apps/api/deploy/docker-compose.free.yml \
     --env-file apps/api/deploy/.env.vm \
     up -d api cron postgres minio caddy --build
   ```

   This starts only the essential services. You can omit `--build` if images already exist.

6. Verify health.

   ```bash
   docker compose -f apps/api/deploy/docker-compose.free.yml \
     --env-file apps/api/deploy/.env.vm \
     ps

   # Check logs
   docker compose -f apps/api/deploy/docker-compose.free.yml \
     --env-file apps/api/deploy/.env.vm \
     logs api --tail=50
   ```

7. Test the API.

   ```bash
   curl https://api.yourdomain.com/v1/integrations/catalog
   ```

   Should return JSON.

8. Point the Vercel frontend at the backend.

   Set `VITE_API_BASE_URL=https://api.yourdomain.com` in the Vercel project environment.

## Database Scheduler Details

With `SCHEDULER_DRIVER=database`:

- Posts scheduled for time T are stored in the `scheduled_posts` table with `status=PENDING`
- The `cron` process polls every 60 seconds for posts where `scheduledAt <= now()`
- All due posts (up to `SCHEDULER_PROCESS_BATCH_SIZE`) are published in one batch
- No Redis needed, no always-on worker required

This is the safest free-tier path. 1-minute latency is acceptable for Instagram posting.

## Always-On Queue Mode (if needed later)

If you want exact timing or have paid hosting, switch to queue mode:

1. Set `SCHEDULER_DRIVER=queue` in `.env.production`
2. Add `REDIS_URL=redis://redis:6379` 
3. Include the `worker` service:

   ```bash
   docker compose -f apps/api/deploy/docker-compose.free.yml \
     --env-file apps/api/deploy/.env.vm \
     up -d --build
   ```

See [SCHEDULER_MODES.md](./SCHEDULER_MODES.md) for full details.

## Testing Instagram Publishing

1. Navigate to your Vercel frontend
2. In settings, click the Instagram integration
3. Complete OAuth login
4. Connect an Instagram business account
5. A post should appear in the connected accounts list
6. Use the planner to schedule a post for 1-2 minutes from now
7. Wait for the scheduled time (cron fires every 60 seconds) or manually trigger:

   ```bash
   curl -X POST https://api.yourdomain.com/v1/internal/scheduler/process-due \
     -H "x-scheduler-token: YOUR_SCHEDULER_TRIGGER_TOKEN"
   ```

   Response shows how many posts were processed:

   ```json
   { "data": { "processed": 1, "succeeded": 1, "failed": 0, "scanned": 1 } }
   ```

   The post should appear on your Instagram account.

## Maintenance

Redeploy after pulling new code:

```bash
git pull
docker compose -f apps/api/deploy/docker-compose.free.yml \
  --env-file apps/api/deploy/.env.vm \
  up -d --build
```

View live logs:

```bash
docker compose -f apps/api/deploy/docker-compose.free.yml \
  --env-file apps/api/deploy/.env.vm \
  logs -f
```

Stop the stack:

```bash
docker compose -f apps/api/deploy/docker-compose.free.yml \
  --env-file apps/api/deploy/.env.vm \
  down
```

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `curl` returns connection refused | Port 80/443 blocked in firewall, or Caddy not running |
| Caddy logs show TLS error | DNS not pointing to VM yet, wait and retry |
| API logs show `Invalid environment configuration` | A required env var is missing in `.env.production` |
| Instagram OAuth fails with redirect mismatch | `INSTAGRAM_REDIRECT_URI` in `.env.production` does not match Meta app settings |
| Media upload fails | `MINIO_ENDPOINT` or `MINIO_USE_SSL` is wrong, or bucket does not exist |
| Scheduled posts stay PENDING | `SCHEDULER_DRIVER` not set to `database`, or cron container not running |
| `TOKEN_ENCRYPTION_KEY` error | Key is not exactly 64 hex characters — regenerate with `openssl rand -hex 32` |

## Notes

- Keep this stack at a single replica. Running multiple `cron` instances duplicates work.
- The `api` process runs `prisma migrate deploy` on startup automatically.
- MinIO presigned URLs are generated from `MINIO_ENDPOINT`, so it must be a public hostname reachable by browsers.
- This is the cheapest path, but the VM is your single point of failure. Back up your data regularly.
- Caddy automatically provisions and renews TLS certificates via Let's Encrypt. DNS must resolve before first boot.
