#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
GRIMOIRE="${GRIMOIRE:-$HOME/Grimoire}"

verify_symlink() {
	local collection="$1" expected="$2"
	local link_path="src/content/$collection"
	if [[ ! -L "$link_path" ]]; then
		echo "ERROR: $link_path must be a symlink to $expected (run bun run setup:content)." >&2
		exit 1
	fi
	if [[ ! -d "$expected" ]]; then
		echo "ERROR: vault target directory missing: $expected" >&2
		exit 1
	fi
	if [[ ! "$link_path" -ef "$expected" ]]; then
		echo "ERROR: $link_path does not resolve to $expected (points to $(readlink "$link_path"))." >&2
		exit 1
	fi
}

case "${1:-}" in
	--pre-build)
		verify_symlink log "$GRIMOIRE/logs/weekly"
		verify_symlink notes "$GRIMOIRE/notes"
		echo "Content symlinks verified against $GRIMOIRE."
		;;
	--post-build)
		for collection in log notes; do
			if ! find "dist/$collection" -mindepth 2 -type f -name index.html -size +0c -print -quit | grep -q .; then
				echo "ERROR: no published HTML entries under dist/$collection/" >&2
				exit 1
			fi
		done
		echo "Published log and notes routes verified."
		;;
	*)
		echo "Usage: $0 --pre-build | --post-build" >&2
		exit 2
		;;
esac
