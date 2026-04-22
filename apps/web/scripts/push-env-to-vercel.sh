#!/bin/bash
# Run from apps/web: bash scripts/push-env-to-vercel.sh
# Reads .env.production and pushes every var to the Vercel production environment.

set -e

echo "🚀 Pushing Web env vars to Vercel production..."
echo ""

while IFS= read -r line; do
  # Skip blank lines and comment-only lines
  [[ "$line" =~ ^[[:space:]]*$ ]] && continue
  [[ "$line" =~ ^[[:space:]]*# ]] && continue

  # Split on the first = only
  key="${line%%=*}"
  value="${line#*=}"

  # Strip inline comments from value
  value="${value%% #*}"

  # Trim whitespace from key
  key="${key// /}"
  [[ -z "$key" ]] && continue

  echo "➕ Setting $key..."
  printf '%s' "$value" | vercel env add "$key" production --force 2>&1 | tail -1
done < .env.production

echo ""
echo "✅ Done. Run 'vercel env ls' to verify."
