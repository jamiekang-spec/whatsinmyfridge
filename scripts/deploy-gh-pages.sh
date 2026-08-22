#!/bin/bash
# Builds the web export and deploys it to the gh-pages branch.
# Requires a git remote named "origin" with push access already configured
# (e.g. via `git remote set-url origin https://<token>@github.com/...` or SSH).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

REPO_NAME="$(basename -s .git "$(git remote get-url origin)")"
BASE_PATH="/${REPO_NAME}"

echo "Building web export with base path ${BASE_PATH}..."
npx expo export --platform web
node scripts/fix-web-base-path.mjs "$BASE_PATH"

git fetch origin gh-pages 2>/dev/null || true

WORKTREE_DIR="$(mktemp -d)"
trap 'rm -rf "$WORKTREE_DIR"' EXIT

if git ls-remote --exit-code --heads origin gh-pages >/dev/null 2>&1; then
  git worktree add -B gh-pages "$WORKTREE_DIR" origin/gh-pages
else
  git worktree add --detach "$WORKTREE_DIR"
  (cd "$WORKTREE_DIR" && git checkout --orphan gh-pages && git rm -rf . >/dev/null)
fi

rm -rf "${WORKTREE_DIR:?}"/*
cp -r dist/. "$WORKTREE_DIR"/

(
  cd "$WORKTREE_DIR"
  git add -A
  if git diff --cached --quiet; then
    echo "No changes to deploy."
  else
    git commit -m "Deploy web build to GitHub Pages"
    git push origin gh-pages
    echo "Deployed to gh-pages."
  fi
)

git worktree remove "$WORKTREE_DIR" --force
