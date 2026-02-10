#!/usr/bin/env bash
set -euo pipefail

MODE="--dry-run"
TERMS=()

usage() {
  echo "Usage: $0 [--dry-run|--trash|--delete] <term1> [term2 ...]"
  echo "Examples:"
  echo "  $0 --dry-run us.zoom.xos"
  echo "  $0 --trash us.zoom.xos"
  echo "  $0 --delete us.zoom.xos Zoom"
}

# Parse args: flags set MODE, everything else is a search term
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run|--trash|--delete)
      MODE="$1"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    --)
      shift
      break
      ;;
    -*)
      echo "Unknown option: $1"
      usage
      exit 1
      ;;
    *)
      TERMS+=("$1")
      shift
      ;;
  esac
done

# Collect remaining args (after --) as terms
while [[ $# -gt 0 ]]; do
  TERMS+=("$1")
  shift
done

if [[ ${#TERMS[@]} -eq 0 ]]; then
  echo "Error: provide at least one search term (e.g. us.zoom.xos or Zoom)"
  usage
  exit 1
fi

# Standard per-user locations
USER_PATHS=(
  "$HOME/Library/Application Support"
  "$HOME/Library/Caches"
  "$HOME/Library/Preferences"
  "$HOME/Library/Logs"
  "$HOME/Library/Saved Application State"
  "$HOME/Library/HTTPStorages"
  "$HOME/Library/LaunchAgents"
  "$HOME/Library/Containers"
  "$HOME/Library/Group Containers"
  "$HOME/Library/Application Support/com.apple.sharedfilelist"
)

# Common system locations (read-only listing)
SYSTEM_PATHS=(
  "/Library/Application Support"
  "/Library/LaunchAgents"
  "/Library/LaunchDaemons"
  "/Library/Preferences"
  "/Library/PrivilegedHelperTools"
)

TMP_USER="$(mktemp)"
TMP_SYS="$(mktemp)"
trap 'rm -f "$TMP_USER" "$TMP_SYS"' EXIT

scan_dir() {
  local base="$1"
  [[ -d "$base" ]] || return 0
  for term in "${TERMS[@]}"; do
    find "$base" -maxdepth 4 \( -iname "*$term*" -o -ipath "*$term*" \) 2>/dev/null || true
  done
}

echo "Scanning user locations for leftovers related to: ${TERMS[*]}"
for p in "${USER_PATHS[@]}"; do
  scan_dir "$p" >> "$TMP_USER"
done

# Normalize: remove blanks, de-dupe
sed '/^[[:space:]]*$/d' "$TMP_USER" | sort -u > "${TMP_USER}.uniq"
mv "${TMP_USER}.uniq" "$TMP_USER"
USER_COUNT="$(wc -l < "$TMP_USER" | tr -d ' ')"

if [[ "$USER_COUNT" -eq 0 ]]; then
  echo "No matches found in user Library locations."
else
  echo ""
  echo "Potential leftovers (user-level):"
  sed 's/^/  /' "$TMP_USER"
fi

echo ""
echo "Also scanning common system locations (read-only listing):"
for p in "${SYSTEM_PATHS[@]}"; do
  scan_dir "$p" >> "$TMP_SYS"
done

sed '/^[[:space:]]*$/d' "$TMP_SYS" | sort -u > "${TMP_SYS}.uniq"
mv "${TMP_SYS}.uniq" "$TMP_SYS"
SYS_COUNT="$(wc -l < "$TMP_SYS" | tr -d ' ')"

if [[ "$SYS_COUNT" -eq 0 ]]; then
  echo "  (none found)"
else
  sed 's/^/  /' "$TMP_SYS"
fi

if [[ "$MODE" == "--dry-run" ]]; then
  echo ""
  echo "Dry-run complete."
  echo "Re-run with --trash to move user-level matches to Trash, or --delete to permanently remove them."
  exit 0
fi

if [[ "$USER_COUNT" -eq 0 ]]; then
  echo "Nothing to remove."
  exit 0
fi

echo ""
echo "Mode: $MODE"
echo "This will affect ONLY the user-level items listed above."
read -r -p "Type REMOVE to proceed: " confirm
[[ "$confirm" == "REMOVE" ]] || { echo "Cancelled."; exit 1; }

LOG="$HOME/Desktop/app_leftovers_$(date +%Y%m%d_%H%M%S).log"
echo "Logging to: $LOG"

if [[ "$MODE" == "--trash" ]]; then
  TRASH="$HOME/.Trash"
  while IFS= read -r item; do
    [[ -e "$item" ]] || continue
    echo "mv \"$item\" \"$TRASH/\"" | tee -a "$LOG"
    mv "$item" "$TRASH/" 2>/dev/null || {
      base="$(basename "$item")"
      echo "mv \"$item\" \"$TRASH/${base}_$(date +%s)\"" | tee -a "$LOG"
      mv "$item" "$TRASH/${base}_$(date +%s)"
    }
  done < "$TMP_USER"
  echo "Done. Items moved to Trash."
  exit 0
fi

if [[ "$MODE" == "--delete" ]]; then
  while IFS= read -r item; do
    [[ -e "$item" ]] || continue
    echo "rm -rf \"$item\"" | tee -a "$LOG"
    rm -rf "$item"
  done < "$TMP_USER"
  echo "Done. Items permanently deleted."
  exit 0
fi

echo "Unknown mode: $MODE"
exit 1
