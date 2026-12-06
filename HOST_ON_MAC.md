# Hosting the E-Invitation Directly on Your Mac

Your wedding e-invitation can run directly on your Mac in **production mode** and be shared publicly over **HTTPS** with guests anywhere in the world using Cloudflare Tunnel (`cloudflared`) — with no port-forwarding or router changes needed.

---

## Quick Commands

| Action | Command |
|---|---|
| **Start hosting (app + public HTTPS)** | `npm run host:start` |
| **Check status & health** | `npm run host:status` |
| **Print live URLs** | `npm run host:url` |
| **Rebuild & restart app** (keeps tunnel URL alive) | `npm run host:restart` |
| **View live logs** | `npm run host:logs` |
| **Stop hosting** | `npm run host:stop` |

---

## Important Tips When Hosting on a Mac

1. **Keep your Mac awake**:
   - If your Mac goes to sleep or you close the lid without power, the server pauses until it wakes up.
   - To keep your Mac awake while hosting, run in a terminal tab:
     ```bash
     caffeinate -s
     ```
     (Or enable **System Settings → Battery → Options → Prevent automatic sleeping on power adapter when the display is off**.)

2. **Quick Tunnel URL vs. Permanent Custom Domain**:
   - By default, `npm run host:start` uses a **Cloudflare Quick Tunnel** (`https://xxxx.trycloudflare.com`), which is free and needs no account, **but the URL changes each time you run `host:stop` + `host:start`**. (Using `npm run host:restart` rebuilds the app while keeping the same tunnel URL!)
   - **Want a permanent URL (e.g. `https://wedding.yourdomain.com`)?**
     1. In [Cloudflare Zero Trust](https://one.dash.cloudflare.com) → **Networks → Tunnels → Create a tunnel → Cloudflared**.
     2. Copy the **Tunnel Token** and add it to your `.env`:
        ```env
        CLOUDFLARE_TUNNEL_TOKEN="eyJhIjoi..."
        NEXT_PUBLIC_APP_URL="https://wedding.yourdomain.com"
        ```
     3. In the Cloudflare Tunnel's **Public Hostname** tab, point `wedding.yourdomain.com` → `http://127.0.0.1:3000`.
     4. Run `npm run host:start` — your Mac will automatically connect to your permanent domain over HTTPS!

3. **Using Cloudflare R2 for Photos & Videos**:
   - You can combine Mac hosting with **Cloudflare R2** so photos and videos load directly from Cloudflare's CDN instead of your home upload bandwidth.
   - Just add the 6 R2 variables from `.env.example` to `.env`, run `npm run r2:sync`, and run `npm run host:restart`.
