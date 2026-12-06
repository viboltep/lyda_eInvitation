#!/usr/bin/env bash
# Run ONCE on a fresh Ubuntu 24.04 DigitalOcean Droplet as root:
#   bash setup-droplet.sh

set -euo pipefail

APP_DIR="/opt/lyda-wedding"

echo "==> 1. Updating system packages..."
apt-get update -y
apt-get install -y ca-certificates curl gnupg ufw sqlite3

echo "==> 2. Configuring 2GB swap (prevents OOM during Docker builds on 1GB Droplets)..."
if ! swapon --show | grep -q '/swapfile'; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl vm.swappiness=10
  echo 'vm.swappiness=10' > /etc/sysctl.d/99-swap.conf
fi

echo "==> 3. Installing Docker Engine & Docker Compose plugin..."
if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "${VERSION_CODENAME}") stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker

echo "==> 4. Configuring UFW firewall (SSH 22, HTTP 80, HTTPS 443)..."
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "==> 5. Creating app directories with container permissions (uid 1001)..."
mkdir -p "${APP_DIR}/data/prisma" "${APP_DIR}/data/uploads" "${APP_DIR}/backups"
chown -R 1001:1001 "${APP_DIR}/data/prisma" "${APP_DIR}/data/uploads"

echo ""
echo "Droplet bootstrap complete!"
echo "Next: from your Mac, run: bash deploy/sync-to-droplet.sh root@<YOUR_DROPLET_IP>"
