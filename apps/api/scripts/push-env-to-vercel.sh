#!/bin/bash
# Run from apps/api: bash scripts/push-env-to-vercel.sh
# Reads .env.production and pushes each var to the Vercel production environment.
# Skips DATABASE_URL and PORT — those are managed by Neon / Vercel automatically.

set -e

SKIP_VARS=("DATABASE_URL" "DATABASE_URL_UNPOOLED" "PORT")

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
  $skip && echo "⏭  Skipping $key (managed)" && continue

  echo "➕ Adding $key..."
  printf '%s' "$value" | vercel env add "$key" production --force 2>&1 | tail -1
done < .env.production

echo ""
echo "✅ Done. Run 'vercel env ls' to verify."
