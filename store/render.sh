#!/usr/bin/env sh
# Regenerates the Chrome Web Store images in store/images with headless Chrome.
# Usage: sh store/render.sh   (set CHROME=/path/to/chrome if it is elsewhere)
set -e

DIR=$(cd "$(dirname "$0")" && pwd)
OUT="$DIR/images"
CHROME=${CHROME:-"/c/Program Files/Google/Chrome/Application/chrome.exe"}
PROFILE=$(mktemp -d)
mkdir -p "$OUT"

# file:// URL for the store folder (handles Git Bash paths like /c/Users/...)
case "$DIR" in
  /[a-zA-Z]/*) BASE="file:///$(echo "$DIR" | cut -c2)":"$(echo "$DIR" | cut -c3-)" ;;
  *) BASE="file://$DIR" ;;
esac

render() { # size  output  page
  "$CHROME" --headless=new --user-data-dir="$PROFILE" --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --allow-file-access-from-files \
    --autoplay-policy=no-user-gesture-required --window-size="$1" \
    --virtual-time-budget=4000 --screenshot="$OUT/$2" "$BASE/$3" >/dev/null 2>&1
  echo "  $2"
}

for lang in en pt; do
  for shot in 1 2 3; do
    render 1280,800 "screenshot-$shot-$lang.png" "demo.html?shot=$shot&lang=$lang"
  done
  render 440,280 "promo-small-440x280-$lang.png" "promo.html?lang=$lang"
done

rm -rf "$PROFILE"
