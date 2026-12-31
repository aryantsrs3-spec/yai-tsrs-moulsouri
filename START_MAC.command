#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Install Node.js 18+ from https://nodejs.org/ for the complete network."
  open index.html
  exit 1
fi
node server.js --open
