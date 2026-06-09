#!/usr/bin/env bash
# Verifies that every jam card class in index.html has a matching swatch
# color rule in styles.css. Prevents shipping a jam without a swatch color.

set -euo pipefail

HTML_FILE="index.html"
CSS_FILE="styles.css"

if [[ ! -f "$HTML_FILE" || ! -f "$CSS_FILE" ]]; then
  echo "error: expected $HTML_FILE and $CSS_FILE in repo root" >&2
  exit 2
fi

# Extract every jam-<name> class from <article class="jam-card jam-<name>">.
mapfile -t jam_names < <(
  grep -oE 'class="jam-card jam-[a-z]+"' "$HTML_FILE" \
    | sed -E 's/.*jam-card jam-([a-z]+)".*/\1/' \
    | sort -u
)

if [[ ${#jam_names[@]} -eq 0 ]]; then
  echo "error: no jam cards found in $HTML_FILE" >&2
  exit 1
fi

echo "Found ${#jam_names[@]} jam card(s): ${jam_names[*]}"

missing=()
for name in "${jam_names[@]}"; do
  if ! grep -qE "\.jam-${name}[[:space:]]+\.jam-swatch[[:space:]]*\{" "$CSS_FILE"; then
    missing+=("$name")
  fi
done

if [[ ${#missing[@]} -gt 0 ]]; then
  echo
  echo "::error::Missing swatch CSS rule for jam(s): ${missing[*]}"
  echo "Each jam-<name> card must have a corresponding"
  echo "  .jam-<name> .jam-swatch { background: ...; }"
  echo "rule in $CSS_FILE."
  exit 1
fi

echo "All ${#jam_names[@]} jam cards have matching swatch colors."
