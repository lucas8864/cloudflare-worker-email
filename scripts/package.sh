#!/usr/bin/env bash
# Build deployable zips into dist/ (gitignored).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist/pkg-worker
mkdir -p dist/pkg-worker

# Worker package: full app (email handler + API + UI).
cp -R src public migrations dist/pkg-worker/
cp wrangler.jsonc package.json package-lock.json tsconfig.json .dev.vars.example README.md dist/pkg-worker/
cp deploy/worker/README.md dist/pkg-worker/DEPLOY.md
(cd dist/pkg-worker && zip -qr ../cloudflare-worker-email-worker.zip .)


rm -rf dist/pkg-worker
ls -lh dist/*.zip
