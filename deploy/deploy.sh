#!/usr/bin/env bash
# Build and (re)start SparkBeta Videos on the server.
# First time: clone into /var/www/sparkbeta-videos, create .env.production (chmod 600), then run this.
# Updates: run this again; it pulls the branch, rebuilds and reloads.
set -euo pipefail
APP_DIR=/var/www/sparkbeta-videos
BRANCH=${BRANCH:-feature/site-admin-v1}
PORT=3020
cd "$APP_DIR"
git fetch --quiet origin "$BRANCH"
git checkout --quiet "$BRANCH"
git reset --quiet --hard "origin/$BRANCH"
test -f .env.production || { echo "Missing .env.production"; exit 1; }
mkdir -p "$(grep -E '^UPLOAD_DIR=' .env.production | cut -d= -f2-)"
npm ci --no-audit --no-fund
NEXT_TELEMETRY_DISABLED=1 npm run build
if pm2 describe sparkbeta-videos >/dev/null 2>&1; then
  pm2 reload sparkbeta-videos --update-env
else
  pm2 start npm --name sparkbeta-videos --cwd "$APP_DIR" -- start -- -p "$PORT" -H 127.0.0.1
fi
pm2 save
echo "Deployed $(git rev-parse --short HEAD) on port $PORT"
