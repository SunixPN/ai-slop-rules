# Deploying to a Linux VPS: hardening, nginx, HTTPS, Docker or PM2, backups
applies_to: Ubuntu 22.04/24.04 or Debian 12 VPS (Timeweb Cloud, Selectel, REG.RU, Beget VPS, any); SSH access given by the owner
verified: imported 2026-12-09
sources: algans/skillgen vps-deploy (facts only); jmilinovich/vps-setup-skill (MIT); Dev-Toolbelt/dev-team-agents vps-linux (MIT); nginx.org, certbot.eff.org, docs.docker.com

## The owner's part
- The VPS itself (a purchase), the domain and its DNS A record → server IP, SSH access (a key for the team; root password only to set it up). Never store the access in the repo.

## 1. First login and hardening
1. `apt update && apt -y upgrade`; timezone (`timedatectl set-timezone Europe/Moscow`); swap 1–2 GB if RAM < 2 GB.
2. A deploy user: `adduser deploy && usermod -aG sudo deploy`, the SSH key into `/home/deploy/.ssh/authorized_keys` (700/600).
3. `/etc/ssh/sshd_config`: `PermitRootLogin no`, `PasswordAuthentication no` — only after the key login works in a second session; `systemctl reload ssh`.
4. Firewall: `ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw enable`; `apt install fail2ban unattended-upgrades` (security updates on).

## 2. App runtime (choose one)
- Docker: install from docs.docker.com (apt repository), `docker compose` plugin; the app in `/opt/<app>/` with `docker-compose.yml`, `.env` (600, not in git), `restart: unless-stopped`, healthchecks; ports bound to `127.0.0.1:<port>`, not 0.0.0.0.
- Node without Docker: Node LTS from NodeSource or nvm, kept on its newest security release (a Node security release patched 17 CVEs on 2026-12-09; the same in the Docker base image and CI), `pm2 start <entry> --name <app>`, `pm2 save && pm2 startup` (survives reboot).
- PHP sites (WordPress, Bitrix without BitrixVM): nginx + php-fpm (8.2/8.3) + MariaDB/MySQL; `mysql_secure_installation`; one DB user per site.
- Python: venv + gunicorn/uvicorn under systemd (`Restart=always`).

## 3. nginx + HTTPS
- `/etc/nginx/sites-available/<domain>`: `server_name <domain> www.<domain>;` + `location / { proxy_pass http://127.0.0.1:<port>; proxy_set_header Host $host; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto $scheme; }` (WebSockets: `proxy_http_version 1.1; Upgrade/Connection` headers). Static sites: `root /var/www/<domain>; try_files $uri $uri/ =404;` (SPA: `/index.html`).
- `ln -s ../sites-available/<domain> /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx`.
- `apt install certbot python3-certbot-nginx && certbot --nginx -d <domain> -d www.<domain> --redirect --agree-tos -m <owner email> --non-interactive`; renewal: `systemctl list-timers | grep certbot`, `certbot renew --dry-run`.
- gzip/brotli on, `client_max_body_size` for uploads, long cache for hashed assets (web-performance.md), security headers (security-web-app.md).

## 4. Deploy and update
- From git: `git pull` (deploy key read-only) → build → restart (`docker compose up -d --build` / `pm2 reload <app>`); a `deploy.sh` with `set -euo pipefail` in the repo; or CI (GitHub Actions over SSH) when the owner wants it.
- Zero-downtime is optional for small projects; at least build before stopping the old version.
- Rollback: previous image tag / git tag (the office tags every accepted sprint).

## 5. Backups and monitoring
- Daily DB dump (`mysqldump` / `pg_dump`) + uploads to off-server storage (S3-compatible: Yandex Object Storage, Selectel), keep 7–14; test a restore once.
- Uptime monitor (UptimeRobot / Uptime Kuma), log rotation, `docker system prune` on a schedule.

## Verify
- `curl -I http://<domain>` → 301 to https; `curl -I https://<domain>` → 200; SSL Labs grade A; app survives `reboot`; `ufw status` shows only 22/80/443; `ss -tlnp` — app ports on 127.0.0.1 only.

## Pitfalls
- Disabling password login before the key works locks everyone out.
- Docker publishes ports past ufw rules (`ports: "3000:3000"` is open to the world) — bind to 127.0.0.1.
- certbot fails while DNS still points elsewhere: check `dig +short <domain>` first.
- `.env` in git or world-readable.
