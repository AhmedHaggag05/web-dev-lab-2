#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

# Use a normal Node installation, or the runtime bundled with Codex on this PC.
if command -v node >/dev/null 2>&1; then
    movie_node="$(command -v node)"
else
    movie_node="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
fi

if [[ ! -x "$movie_node" ]]; then
    echo 'Install Node.js 22.12 or newer, then run npm install and npm run dev.' >&2
    exit 1
fi

if [[ ! -f node_modules/vite/bin/vite.js ]]; then
    echo 'Dependencies are missing. Run npm install in lab-5 first.' >&2
    exit 1
fi

exec "$movie_node" node_modules/vite/bin/vite.js --host 127.0.0.1
