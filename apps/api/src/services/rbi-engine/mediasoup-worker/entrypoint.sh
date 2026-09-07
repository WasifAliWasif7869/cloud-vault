#!/usr/bin/env bash
set -euo pipefail

# One PulseAudio daemon hosts every session's null sink; each session loads and
# unloads its own. X displays are started per session by the worker itself.
pulseaudio --exit-idle-time=-1 --disallow-exit -n \
  --load="module-native-protocol-unix" &
until pactl info >/dev/null 2>&1; do sleep 0.2; done

exec node /opt/rbi/server.ts
