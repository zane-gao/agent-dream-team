#!/usr/bin/env bash
# 依赖 Python 3、agent-browser 和 ImageMagick。浏览器通过本地临时服务读取示例。
set -euo pipefail
site_dir=$(cd "$(dirname "$0")" && pwd)
repo_dir=$(dirname "$site_dir")
renders=$(mktemp -d)
session="adt-render-$$"
python3 - "$repo_dir" "$renders/port" <<'PY' &
import functools
import http.server
import pathlib
import sys

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=sys.argv[1])
with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    pathlib.Path(sys.argv[2]).write_text(str(server.server_port))
    server.serve_forever()
PY
server_pid=$!
cleanup() {
  agent-browser --session "$session" close >/dev/null 2>&1 || true
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  rm -rf "$renders"
}
trap cleanup EXIT
for _ in {1..60}; do
  test ! -s "$renders/port" || break
  sleep .1
done
base_url="http://127.0.0.1:$(cat "$renders/port")"
browser() { agent-browser --session "$session" "$@"; }
browser set viewport 1200 655
browser open "$base_url/showcase/render.html"
browser wait --fn 'document.fonts.status === "loaded"'
browser screenshot "$renders/cover.png"
magick "$renders/cover.png" -strip -colors 256 PNG8:"$site_dir/assets/cover.png"

browser set viewport 960 554
for index in {0..5}; do
  browser eval "showFrame($index)"
  browser wait --fn 'document.fonts.status === "loaded"'
  if [[ $index == 5 ]]; then
    browser wait --fn 'Boolean(document.querySelector("iframe").contentDocument?.querySelector("#query"))'
    browser screenshot "$renders/frame-5.png"
    browser eval '(() => { const query = document.querySelector("iframe").contentDocument.querySelector("#query"); query.value = "LOCKER"; query.dispatchEvent(new Event("input", { bubbles: true })); query.closest("[role=search]").scrollIntoView({ block: "start" }); })()'
    browser screenshot "$renders/frame-6.png"
  else
    browser screenshot "$renders/frame-$index.png"
  fi
done
magick -delay 400 "$renders/frame-0.png" \
  -delay 450 "$renders/frame-1.png" "$renders/frame-2.png" \
  -delay 550 "$renders/frame-3.png" -delay 500 "$renders/frame-4.png" \
  -delay 180 "$renders/frame-5.png" -delay 470 "$renders/frame-6.png" \
  -strip -loop 1 -layers Optimize "$site_dir/assets/replay.gif"

magick -size 512x512 xc:'#f7f2e9' \
  -fill '#252823' -draw 'roundrectangle 26,26 486,486 95,95' \
  -fill '#f0c7b0' -draw 'polygon 131,132 203,132 142,380 70,380' \
  -fill '#c9dfcc' -draw 'polygon 251,132 323,132 262,380 190,380' \
  -fill '#d9d1e6' -draw 'polygon 371,132 443,132 382,380 310,380' \
  -strip "$site_dir/assets/plugin-icon.png"
