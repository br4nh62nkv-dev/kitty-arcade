#!/bin/bash
# Copy the static Kitty Arcade site into the iOS app bundle.
# Never writes to deploy/. Excludes Cloudflare-only hosting files.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
IOS_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$IOS_DIR/.." && pwd)"
DEPLOY_DIR="$REPO_ROOT/deploy"
WEB_DIR="$IOS_DIR/KittyArcade/Web"
ICON_SVG="$DEPLOY_DIR/assets/brand/paw.svg"
ICON_FALLBACK="$DEPLOY_DIR/apple-touch-icon.png"
APPICON_DIR="$IOS_DIR/KittyArcade/Assets.xcassets/AppIcon.appiconset"
LAUNCH_DIR="$IOS_DIR/KittyArcade/Assets.xcassets/LaunchPaw.imageset"

if [[ ! -d "$DEPLOY_DIR" ]]; then
  echo "Could not find deploy/ at $DEPLOY_DIR" >&2
  exit 1
fi

mkdir -p "$WEB_DIR" "$APPICON_DIR" "$LAUNCH_DIR"

# Refresh the bundled site from deploy/, leaving Cloudflare-only files behind.
rsync -a --delete \
  --exclude '_worker.js' \
  --exclude '_headers' \
  --exclude '_routes.json' \
  --exclude '.DS_Store' \
  "$DEPLOY_DIR/" "$WEB_DIR/"

python3 "$SCRIPT_DIR/apply-ios-adjustments.py"

# The bundled About page no longer uses the website feedback form or Turnstile.
rm -f "$WEB_DIR/about/about.js"

SOURCE_ART="$ICON_SVG"
if [[ ! -f "$SOURCE_ART" ]]; then
  SOURCE_ART="$ICON_FALLBACK"
fi
if [[ ! -f "$SOURCE_ART" ]]; then
  echo "Could not find Kitty Arcade brand artwork for the app icon" >&2
  exit 1
fi

ICON_PNG="$APPICON_DIR/AppIcon-1024.png"
LAUNCH_PNG="$LAUNCH_DIR/LaunchPaw.png"
# Xcode exports an iOS SDKROOT; icon generation must use the macOS Swift toolchain.
if [[ -z "${XCODE_VERSION_ACTUAL:-}" || ! -f "$ICON_PNG" || ! -f "$LAUNCH_PNG" ]]; then
  MACOS_SDK="$(/usr/bin/xcrun --sdk macosx --show-sdk-path)"
  /usr/bin/xcrun --sdk macosx swift -sdk "$MACOS_SDK" "$SCRIPT_DIR/generate-icons.swift" \
    "$SOURCE_ART" \
    "$ICON_PNG" \
    "$LAUNCH_PNG"
fi

# Confirm excluded hosting files were not copied.
for banned in _worker.js _headers _routes.json; do
  if [[ -e "$WEB_DIR/$banned" ]]; then
    echo "Sync left Cloudflare-only file $banned in the iOS bundle" >&2
    exit 1
  fi
done

if grep -R -l -E 'ko-fi\.com|feedbackForm|challenges\.cloudflare\.com' \
  "$WEB_DIR/about" "$WEB_DIR/privacy/index.html" >/dev/null 2>&1; then
  echo "iOS About/Privacy pages still contain donation or Turnstile markup" >&2
  exit 1
fi

python3 - << PY
from pathlib import Path
root = Path("$WEB_DIR")
leftover = []
for path in root.rglob("*"):
    if path.suffix.lower() not in {".html", ".js"} or not path.is_file():
        continue
    text = path.read_text(encoding="utf-8")
    if "in this browser" in text or "on this browser" in text or "About &amp; contact" in text:
        leftover.append(str(path.relative_to(root)))
if leftover:
    raise SystemExit("iOS bundle still contains browser-specific or website contact copy: " + ", ".join(leftover))
PY

GAME_COUNT="$(python3 - << PY
from pathlib import Path
text = Path("$WEB_DIR/games.js").read_text(encoding="utf-8")
print(text.count("id:'"))
PY
)"
echo "Synced Kitty Arcade web assets into $WEB_DIR ($GAME_COUNT games)"
