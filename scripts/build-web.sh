#!/usr/bin/env bash
# Builds the free web beta (Dec 30): the landing page at BASE/ and the installable app at BASE/app/.
#   scripts/build-web.sh [BASE] [OUT]    BASE defaults to /style-builder (GitHub Pages for this repo); use "" for a site root.
set -euo pipefail
BASE="${1-/style-builder}"
OUT="${2:-dist-web}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
rm -rf "$OUT" && mkdir -p "$OUT"
cp app.json /tmp/app.json.web-backup
trap 'cp /tmp/app.json.web-backup "$ROOT/app.json"' EXIT
node -e '
  const fs = require("fs"); const j = JSON.parse(fs.readFileSync("app.json", "utf8"));
  j.expo.experiments = { ...(j.expo.experiments || {}), baseUrl: process.argv[1] + "/app" };
  j.expo.name = "Style Builder";
  fs.writeFileSync("app.json", JSON.stringify(j, null, 2));
' "$BASE"
npx expo export --platform web --output-dir "$OUT/app" --no-bytecode
cp -R web/site/. "$OUT/"
# The app handles its own routes, so a deep link that GitHub Pages can't find opens the app.
cp "$OUT/app/index.html" "$OUT/404.html"
for f in "$OUT/index.html" "$OUT/app/index.html" "$OUT/404.html" "$OUT/manifest.webmanifest" "$OUT/sw.js"; do
  sed -i "s#__BASE__#${BASE}#g" "$f"
done
# Folders that start with _ (the app's _expo files) are skipped by GitHub Pages without this.
touch "$OUT/.nojekyll"
echo "Built $OUT for ${BASE:-/}"
