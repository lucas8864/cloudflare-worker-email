#!/usr/bin/env bash
# Regenerate the committed single-file bundles from source so they never
# drift: deploy/worker/_worker.js (standalone, UI embedded, email handler)
# and deploy/pages/_worker.js (Pages advanced mode, fetch only).
# Uses esbuild from the wrangler dependency tree; run `npm ci` first.
set -euo pipefail
cd "$(dirname "$0")/.."
./node_modules/.bin/esbuild src/standalone.ts --bundle --format=esm \
  --platform=neutral --target=es2022 --charset=utf8 \
  --loader:.html=text --loader:.js=text --loader:.css=text \
  --outfile=deploy/worker/_worker.js
./node_modules/.bin/esbuild src/pages.ts --bundle --format=esm \
  --platform=neutral --target=es2022 --charset=utf8 \
  --outfile=deploy/pages/_worker.js
