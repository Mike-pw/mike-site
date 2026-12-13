#!/bin/sh
# Deploy the site to Cloudflare Pages, leaving out drafts and repo-only files.
# Drafts: any file or folder whose name starts with "_" (except _headers).
set -eu
cd "$(dirname "$0")"

out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT

rsync -a \
  --exclude '.*' \
  --include '_headers' --exclude '_*' \
  --exclude 'README.md' \
  --exclude 'deploy.sh' \
  ./ "$out/"

echo "Drafts left out:"
find . -name '_*' ! -name '_headers' ! -path './.git/*' | sed 's/^/  /'

npx --yes wrangler pages deploy "$out" --project-name mike-site --commit-dirty=true "$@"
