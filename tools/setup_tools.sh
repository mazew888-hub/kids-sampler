#!/usr/bin/env bash
# Gets the picture, clip and check tools ready. Safe to run again. Installs nothing into the repo.
# usage: PY=$(bash tools/setup_tools.sh) ; "$PY" tools/page_shot.py piano out.png
set -euo pipefail
V="${ECHO_POP_VENV:-${TMPDIR:-/tmp}/echo-pop-tools}"
PWV=$(NODE_PATH="$(npm root -g 2>/dev/null || true)" node -p "require('playwright/package.json').version" 2>/dev/null || true)
[ -x "$V/bin/python" ] || python3 -m venv "$V" >&2
# Match the browser that is already installed, when there is one.
"$V/bin/python" -m pip install -q --disable-pip-version-check "playwright${PWV:+==$PWV}" numpy pillow opencv-python-headless scipy >&2
[ -n "$PWV" ] || "$V/bin/python" -m playwright install chromium >&2
echo "$V/bin/python"
