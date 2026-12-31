#!/bin/sh
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then echo 'Install Node.js 18+ or open index.html'; exit 1; fi
node server.js --open
