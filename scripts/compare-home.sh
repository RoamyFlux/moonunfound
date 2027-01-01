#!/bin/sh
# Ejecutar desde la raíz del sitio. Cada compilación queda separada.
set -eu
base=$(mktemp -d)
trap 'rm -rf "$base"' EXIT
git archive 38e9e47 | tar -x -C "$base"
ln -s "$PWD/node_modules" "$base/node_modules"
(cd "$base" && npm run build)
npm run preview:file
node scripts/regression.mjs
site="$base/site"
cp -R dist "$site"
cp preview/phone-proof.html "$site/"
mkdir -p "$site"/before
cp -R "$base/dist/_astro" "$site"/before/
sed 's|"/_astro/|"/before/_astro/|g' "$base/dist/index.html" >"$site"/before/index.html
cp scripts/frames.html "$site"/frames.html
echo 'Open /frames.html and /phone-proof.html separately in the foreground.'
python3 -m http.server 4323 --directory "$site" --bind 127.0.0.1
