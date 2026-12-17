#!/usr/bin/env bash
# Tuhfat Al-Ilm Academy - Git Synchronization Helper
# Requires GITHUB_TOKEN in the shell environment (never hardcoded in source).

set -e

REPO_URL="https://github.com/AneesAttari/Tuhfat-Al-Ilm-Academy-.git"
GITHUB_USER="${GITHUB_USER:-AneesAttari}"
GITHUB_EMAIL="${GITHUB_EMAIL:-aneesattari67@gmail.com}"
GITHUB_TOKEN="${GITHUB_TOKEN:-}"

if [ -z "$GITHUB_TOKEN" ]; then
  echo "Error: GITHUB_TOKEN environment variable is not set."
  echo "Use the Google AI Studio GitHub sync panel or export GITHUB_TOKEN before running this script."
  exit 1
fi

echo "=== Tuhfat Al-Ilm Git Sync Engine ==="

git config --global --add safe.directory /app/applet 2>/dev/null || true

if [ ! -d ".git" ]; then
  echo "Initializing git repository..."
  git init -b main
fi
git remote add origin "$REPO_URL" 2>/dev/null || git remote set-url origin "$REPO_URL"

git config user.name "$GITHUB_USER"
git config user.email "$GITHUB_EMAIL"

echo "https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com" > ~/.git-credentials
chmod 600 ~/.git-credentials
git config --global credential.helper store

echo "Fetching remote refs from GitHub..."
git fetch origin main master Domain || true

git branch -M main

if ! git rev-parse --verify HEAD >/dev/null 2>&1; then
  if git rev-parse --verify origin/main >/dev/null 2>&1; then
    echo "Aligning with origin/main..."
    git reset --soft origin/main || true
  else
    echo "Setting up initial commit on main..."
    git add -A
    git commit -m "feat: initial commit from project files" || true
  fi
fi

git add -A

if ! git diff-index --quiet HEAD --; then
  COMMIT_MSG="${1:-feat: sync latest changes and verified fixes}"
  echo "Committing changes: $COMMIT_MSG"
  git commit -m "$COMMIT_MSG"
else
  echo "Working tree is clean. No new changes to commit."
fi

echo "Pushing to GitHub (main, master, Domain)..."
git push origin main
git push origin main:master
git push origin main:Domain

echo "=== Git synchronization completed successfully! ==="
