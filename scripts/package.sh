#!/usr/bin/env bash
# Build deployable zips into dist/ (gitignored).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist/pkg-worker dist/pkg-pages
mkdir -p dist/pkg-worker dist/pkg-pages

# Worker package: full app (email handler + API + UI).
cp -R src public migrations dist/pkg-worker/
cp wrangler.jsonc package.json package-lock.json tsconfig.json .dev.vars.example README.md dist/pkg-worker/
cp deploy/worker/README.md dist/pkg-worker/DEPLOY.md
(cd dist/pkg-worker && zip -qr ../cloudflare-worker-email-worker.zip .)

# Pages package: static UI at root + _worker.js proxying /api to the Worker.
cp -R public/. dist/pkg-pages/
cp deploy/pages/_worker.js dist/pkg-pages/
(cd dist/pkg-pages && zip -qr ../cloudflare-worker-email-pages.zip .)

rm -rf dist/pkg-worker dist/pkg-pages
ls -lh dist/*.zip
