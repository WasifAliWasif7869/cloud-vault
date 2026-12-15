#!/usr/bin/env bash
set -euo pipefail

pulseaudio --exit-idle-time=-1 --disallow-exit -n \
  --load="module-native-protocol-unix" &
until pactl info >/dev/null 2>&1; do sleep 0.2; done

exec node /opt/rbi/server.ts
