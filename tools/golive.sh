#!/usr/bin/env bash
# THE ONLY WAY TO PUSH ECHO POP LIVE (19 Dec, after a day of pushes that never reached the site).
# The site publishes from MAIN. This script pushes to main (and release, kept in step), then waits for
# GitHub to report that commit as published. It prints LIVE only when that's true; anything else FAILS loudly.
# Nothing may be called "live" unless this script's last line says LIVE.
#   usage: tools/golive.sh [commit]      (default: HEAD)
set -euo pipefail
cd "$(dirname "$0")/.."
REPO=mazew888-hub/kids-sampler
SHA=$(git rev-parse "${1:-HEAD}")
SHORT=${SHA:0:7}

echo "1/4 pre-build check"
python3 tools/prebuild_check.py | tail -1 | grep -q "ALL CHECKS PASS" || { echo "FAIL: pre-build check did not pass"; exit 1; }

echo "2/4 push $SHORT to main (the branch the site publishes) and release"
git push -q origin "$SHA:main"
git push -q origin "$SHA:release"
[ "$(git ls-remote origin main | cut -c1-40)" = "$SHA" ] || { echo "FAIL: main is not at $SHORT"; exit 1; }

echo "3/4 waiting for GitHub to publish $SHORT"
for i in $(seq 1 40); do
  DEP=$(gh api "repos/$REPO/deployments?sha=$SHA&per_page=1" --jq '.[0].id // empty' 2>/dev/null || true)
  if [ -n "$DEP" ]; then
    ST=$(gh api "repos/$REPO/deployments/$DEP/statuses" --jq '.[0].state // empty' 2>/dev/null || true)
    [ "$ST" = "success" ] && break
    [ "$ST" = "failure" ] || [ "$ST" = "error" ] && { echo "FAIL: GitHub publish $ST for $SHORT"; exit 1; }
  fi
  sleep 6
done
# GitHub can start its build a second too early and publish the commit before this
# one again (it did for v73). main is right, but the site still shows the old app.
# The next commit pushed to main puts it right.
[ "${ST:-}" = "success" ] || { echo "FAIL: $SHORT not published after 4 minutes; newest published is $(gh api "repos/$REPO/deployments?per_page=1" --jq '.[0].sha[:7]')"; exit 1; }

echo "4/4 newest published commit must be $SHORT"
NEWEST=$(gh api "repos/$REPO/deployments?per_page=1" --jq '.[0].sha')
[ "$NEWEST" = "$SHA" ] || { echo "FAIL: newest published is ${NEWEST:0:7}, not $SHORT"; exit 1; }
echo "LIVE $SHORT $(date '+%H:%M')"
