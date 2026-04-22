#!/bin/bash
# Run from apps/api: bash scripts/push-env-to-vercel.sh
# Reads .env.production and pushes every var to the Vercel production environment.
# Skips PORT — managed by Vercel automatically.

set -e

SKIP_VARS=("PORT")

echo "🚀 Pushing API env vars to Vercel production..."
echo ""

while IFS= read -r line; do
  # Skip blank lines and comment-only lines
  [[ "$line" =~ ^[[:space:]]*$ ]] && continue
  [[ "$line" =~ ^[[:space:]]*# ]] && continue

  # Split on the first = only
  key="${line%%=*}"
  value="${line#*=}"

  # Strip inline comments from value (anything after " #" with a space before)
  value="${value%% #*}"

  # Trim whitespace from key
  key="${key// /}"
  [[ -z "$key" ]] && continue

  # Skip managed vars
  skip=false
  for skip_var in "${SKIP_VARS[@]}"; do
    [[ "$key" == "$skip_var" ]] && skip=true && break
  done
  $skip && echo "⏭  Skipping $key (managed by Vercel)" && continue

  echo "➕ Setting $key..."
  printf '%s' "$value" | vercel env add "$key" production --force 2>&1 | tail -1
done < .env.production

echo ""
echo "✅ Done. Run 'vercel env ls' to verify."
