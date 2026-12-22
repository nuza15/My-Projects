#!/usr/bin/env bash
# Builds the portfolio into dist/ and each project into dist/<name>/, ready for GitHub Pages.
set -euo pipefail
export VITE_PAGES=1
npm ci && npx vite build
for app in shop ledgerly wander pulse tidy groove saffron flipside nimbus anbani kino; do
  (cd "projects/$app" && npm ci && npx vite build --outDir "../../dist/$app" --emptyOutDir)
done
touch dist/.nojekyll
