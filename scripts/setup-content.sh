#!/usr/bin/env bash
# Create the content symlinks from the private Grimoire vault into src/content.
# Idempotent: removes an existing link/dir at the target before relinking.
set -euo pipefail

GRIMOIRE="${GRIMOIRE:-$HOME/Grimoire}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

link() {
	local src="$1" dest="$2"
	if [[ ! -d "$src" ]]; then
		echo "ERROR: source not found: $src" >&2
		exit 1
	fi
	rm -rf "$dest"
	ln -s "$src" "$dest"
	echo "linked $dest -> $src"
}

mkdir -p "$ROOT/src/content"
link "$GRIMOIRE/Logs/Weekly" "$ROOT/src/content/log"
link "$GRIMOIRE/Notes" "$ROOT/src/content/notes"
