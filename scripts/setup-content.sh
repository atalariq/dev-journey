#!/usr/bin/env bash
# Create missing Grimoire links only after validating the entire layout.
set -euo pipefail

GRIMOIRE="${GRIMOIRE:-$HOME/Grimoire}"
ROOT="$(cd -P "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
content="$ROOT/src/content"
sources=("$GRIMOIRE/logs/weekly" "$GRIMOIRE/notes")
targets=("$content/log" "$content/notes")

if [[ -L "$content" ]]; then
	echo "ERROR: refusing symlinked content root: $content" >&2
	exit 1
fi

for i in "${!sources[@]}"; do
	src="${sources[i]}"
	dest="${targets[i]}"
	if [[ ! -d "$src" ]]; then
		echo "ERROR: source directory not found: $src" >&2
		exit 1
	fi
	sources[i]="$(cd -P -- "$src" && pwd -P)"
	if [[ -L "$dest" ]]; then
		if [[ ! "$dest" -ef "${sources[i]}" ]]; then
			echo "ERROR: refusing foreign or broken symlink: $dest" >&2
			exit 1
		fi
	elif [[ -e "$dest" ]]; then
		echo "ERROR: refusing to replace existing path: $dest" >&2
		exit 1
	fi
done

mkdir -p "$content"
for i in "${!targets[@]}"; do
	dest="${targets[i]}"
	if [[ ! -L "$dest" ]]; then
		ln -sT -- "${sources[i]}" "$dest"
		echo "linked $dest -> ${sources[i]}"
	fi
done
