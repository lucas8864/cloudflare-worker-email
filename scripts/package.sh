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

# Pages package (advanced mode): static UI at root + single-file _worker.js
# bundled from src/pages.ts (fetch only; Pages cannot run the email()
# handler, inbound mail still needs a Worker). Uses esbuild from the
# existing wrangler dependency tree; run `npm ci` first.
cp -R public/. dist/pkg-pages/
./node_modules/.bin/esbuild src/pages.ts --bundle --format=esm \
  --platform=neutral --target=es2022 --outfile=dist/pkg-pages/_worker.js
cp deploy/pages/README.md dist/pkg-pages/DEPLOY.md
(cd dist/pkg-pages && zip -qr ../cloudflare-worker-email-pages.zip .)

# Keep dist/pkg-pages for `wrangler pages deploy dist/pkg-pages`.
rm -rf dist/pkg-worker
ls -lh dist/*.zip
