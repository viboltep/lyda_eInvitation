# Deploying to DigitalOcean (Droplet + Docker + Caddy)

This guide walks you through hosting the **Khmer Wedding E-Invitation Platform** on a DigitalOcean Droplet using Docker Compose and Caddy.

This setup keeps your existing **SQLite database** (`prisma/dev.db`) and **local media uploads** (`public/uploads`) persisted safely on the Droplet disk, works immediately over your **Droplet IP address**, and upgrades to **automatic HTTPS** in 30 seconds when you add a custom domain later.

---

## 1. Create a DigitalOcean Droplet

1. Log in to [DigitalOcean](https://cloud.digitalocean.com) → **Create** → **Droplets**.
2. Choose **Region**: **Singapore (`sgp1`)** (lowest latency for guests in Cambodia).
3. Choose **Image**: **Ubuntu 24.04 (LTS) x64**.
4. Choose **Size**:
   - **Basic → Regular SSD → \$6/mo** (1 vCPU, 1 GB RAM, 25 GB SSD) — works well with the 2 GB swap file created by `setup-droplet.sh`.
   - Or **\$12/mo** (2 GB RAM) for faster Docker builds and extra headroom on wedding day.
5. Choose **Authentication**: **SSH Key** (recommended — add your Mac's `~/.ssh/id_ed25519.pub` or `~/.ssh/id_rsa.pub`).
6. Click **Create Droplet** and copy the Droplet's public IPv4 address (e.g. `159.223.x.x`).

---

## 2. One-Time Droplet Bootstrap

From your Mac terminal inside this project folder, copy and run the bootstrap script on the Droplet (replace `<DROPLET_IP>` with your Droplet's IP):

```bash
scp deploy/setup-droplet.sh root@<DROPLET_IP>:/root/setup-droplet.sh
ssh root@<DROPLET_IP> "bash /root/setup-droplet.sh"
```

This installs Docker + Docker Compose, configures a 2 GB swap file, enables the UFW firewall (ports `22`, `80`, `443`), and creates `/opt/lyda-wedding/data` with the right container permissions.

---

## 3. Set Up Cloudflare R2 for All Photos, Videos & Music

Hosting your ~200 MB of wedding photos, love-story video, music, and admin uploads on **Cloudflare R2** gives guests fast global CDN delivery with **\$0 egress fees** and keeps your DigitalOcean Droplet lightweight.

1. In the [Cloudflare Dashboard](https://dash.cloudflare.com) → **R2 Object Storage** → **Create bucket** (e.g. `lyda-wedding-media`).
2. Open the bucket → **Settings** → **Public Access**:
   - Enable **R2.dev subdomain** (gives you a URL like `https://pub-xxxxxxxx.r2.dev`), **or** attach a custom domain like `https://media.yourdomain.com`.
3. In **R2 Overview** → **Manage R2 API Tokens** → **Create API token**:
   - Permission: **Object Read & Write** scoped to `lyda-wedding-media`.
   - Copy **Account ID**, **Access Key ID**, and **Secret Access Key**.
4. Add your R2 variables to your local `.env` file:
   ```env
   NEXT_PUBLIC_MEDIA_BASE_URL="https://pub-xxxxxxxx.r2.dev"
   R2_PUBLIC_URL="https://pub-xxxxxxxx.r2.dev"
   R2_ACCOUNT_ID="your-cloudflare-account-id"
   R2_ACCESS_KEY_ID="your-r2-access-key-id"
   R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
   R2_BUCKET_NAME="lyda-wedding-media"
   ```
5. Upload all existing photos, videos, music, and uploads from `public/` to R2 in one command:
   ```bash
   npm run r2:sync
   ```
   (Re-running `npm run r2:sync` skips already-uploaded files automatically.)

6. Add those same 6 R2 lines to `/opt/lyda-wedding/.env.production` on the Droplet (after the first deploy creates `.env.production`, or create it before deploying).

---

## 4. Deploy Your E-Invitation (One Command)

From your Mac terminal inside this project folder:

- **With Cloudflare R2 enabled** (skips uploading ~200 MB of local media to the Droplet):
  ```bash
  SKIP_LOCAL_MEDIA=1 bash deploy/sync-to-droplet.sh root@<DROPLET_IP>
  ```
- **Or standard deploy** (also copies local `public/` media to the Droplet as fallback):
  ```bash
  bash deploy/sync-to-droplet.sh root@<DROPLET_IP>
  ```

> **Important:** Because `NEXT_PUBLIC_MEDIA_BASE_URL` is baked into the Next.js client bundle at build time, whenever you add or change `NEXT_PUBLIC_MEDIA_BASE_URL` in `/opt/lyda-wedding/.env.production`, rebuild the container once:
> ```bash
> ssh root@<DROPLET_IP> "cd /opt/lyda-wedding && set -a && source .env.production && set +a && docker compose up -d --build"
> ```

What this script does automatically:
- Syncs your app code and `public/` assets (`images`, `music`, `video`, `icons`) while excluding `node_modules`, `.next`, and raw `Resouce/` files.
- Uploads your current `prisma/dev.db` and `public/uploads/` **only on the first deploy** (subsequent deploys preserve live RSVPs, guests, gifts, and uploads on the server).
- Generates `/opt/lyda-wedding/.env.production` with a random `JWT_SECRET` on the first deploy.
- Builds the standalone Next.js Docker image, starts `app` + `caddy`, syncs the Prisma schema, and verifies `/api/health`.

> **Note:** The first sync uploads ~200 MB of wedding photos/video/music, and the first Docker build takes ~2–4 minutes. Subsequent deploys only transfer changed files and are much faster.

---

## 4. Verify Your Live Site

Open these URLs in your browser (replace `<DROPLET_IP>`):

- **Health Check**: `http://<DROPLET_IP>/api/health` → should return `{"status":"ok",...}`
- **Public Invitation (Khmer)**: `http://<DROPLET_IP>/km/w/dara-lyda-2026`
- **Public Invitation (English)**: `http://<DROPLET_IP>/en/w/dara-lyda-2026`
- **Admin Dashboard**: `http://<DROPLET_IP>/admin/login`
  - Default seeded email: `admin@lyda-wedding.com`
  - Default seeded password: `Password123!`

> [!IMPORTANT]
> **Security checklist before sharing links:**
> Change the default admin password (`Password123!`) before sending invitations to guests.

---

## 5. Adding a Custom Domain + Automatic HTTPS Later

When you are ready to point a domain (for example `wedding.yourdomain.com`) to your Droplet:

1. At your DNS registrar, create an **A record** pointing `@` (or `wedding`) to `<DROPLET_IP>`.
2. SSH into your Droplet and edit `/opt/lyda-wedding/.env.production`:
   ```bash
   ssh root@<DROPLET_IP>
   nano /opt/lyda-wedding/.env.production
   ```
   Update these two lines:
   ```env
   NEXT_PUBLIC_APP_URL="https://wedding.yourdomain.com"
   SITE_ADDRESS="wedding.yourdomain.com"
   ```
3. Reload Docker Compose so Caddy automatically provisions a free Let's Encrypt TLS certificate and Next.js enables `Secure` cookies:
   ```bash
   cd /opt/lyda-wedding
   set -a && source .env.production && set +a
   docker compose up -d
   ```

Caddy will automatically redirect HTTP → HTTPS and renew the SSL certificate.

---

## 6. Backups & Useful Maintenance Commands

### Schedule Automated Daily Backups (3:00 AM)
On the Droplet:
```bash
ssh root@<DROPLET_IP>
chmod +x /opt/lyda-wedding/deploy/backup-db.sh
(crontab -l 2>/dev/null; echo "0 3 * * * /opt/lyda-wedding/deploy/backup-db.sh >> /opt/lyda-wedding/backups/backup.log 2>&1") | crontab -
```
Backups are saved to `/opt/lyda-wedding/backups/` (last 14 kept automatically).

### View Live Logs
```bash
ssh root@<DROPLET_IP> "cd /opt/lyda-wedding && docker compose logs -f --tail=100"
```

### Restart Containers
```bash
ssh root@<DROPLET_IP> "cd /opt/lyda-wedding && set -a && source .env.production && set +a && docker compose restart"
```

### Re-deploy After Local Code Changes
Just re-run from your Mac:
```bash
bash deploy/sync-to-droplet.sh root@<DROPLET_IP>
```
