#!/bin/bash
set -uo pipefail

root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P) || exit 1
url=http://127.0.0.1:3000
state=${XDG_STATE_HOME:-$HOME/.local/state}/olimp
log=$state/launcher.log
mode=${1:-}

fail() {
  printf '%s\n' "$1" >&2
  if [[ $mode != --no-open && -n ${DISPLAY:-}${WAYLAND_DISPLAY:-} ]] && command -v zenity >/dev/null; then
    zenity --error --title='Olimp' --no-markup --text="$1" || true
  fi
  exit 1
}

ready() {
  curl --noproxy '*' -fs --max-time 1 "$url/olimp.svg" | cmp -s - "$root/public/olimp.svg"
}

launch() {
  mkdir -p -- "$state" || return 1
  exec 9>"$state/start.lock" || return 1
  flock -w 20 9 || return 1

  if ready; then return 0; fi
  if [[ ! -x $root/node_modules/.bin/vite ]] || ! command -v npm >/dev/null; then
    printf '%s\n' 'Установите Node.js и выполните npm ci в папке Olimp.' >"$log"
    return 1
  fi

  cd -- "$root" || return 1
  nohup npm run dev -- --strictPort </dev/null >"$log" 2>&1 9>&- &
  local pid=$! deadline=$((SECONDS + 15))
  until ready; do
    if ! kill -0 "$pid" 2>/dev/null || (( SECONDS >= deadline )); then return 1; fi
    sleep 0.2
  done
}

if ! (launch); then
  fail $'Не удалось запустить Olimp. Проверьте, что порт 3000 свободен и зависимости установлены (npm ci).\nЖурнал: '"$log"
fi

if [[ $mode == --no-open ]]; then
  printf '%s/\n' "$url"
else
  xdg-open "$url/" || fail "Olimp запущен. Откройте $url/ вручную."
fi
