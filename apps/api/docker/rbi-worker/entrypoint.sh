#!/usr/bin/env bash
set -euo pipefail

Xvfb "$DISPLAY" -screen 0 "${RBI_SCREEN}x24" -nolisten tcp -noreset &
until xdpyinfo -display "$DISPLAY" >/dev/null 2>&1; do sleep 0.2; done

pulseaudio --exit-idle-time=-1 --disallow-exit -n \
  --load="module-native-protocol-unix" \
  --load="module-null-sink sink_name=${RBI_AUDIO_SINK} sink_properties=device.description=RBI" &
until pactl info >/dev/null 2>&1; do sleep 0.2; done
pactl set-default-sink "$RBI_AUDIO_SINK"

node /opt/rbi/browser-server.js &

video_in=(-thread_queue_size 512 -use_wallclock_as_timestamps 1 -f x11grab -draw_mouse 1 \
  -framerate "$RBI_FRAMERATE" -video_size "$RBI_SCREEN" -i "${DISPLAY}.0")
video_out=(-map 0:v -c:v libvpx -b:v "$RBI_VIDEO_BITRATE" -pix_fmt yuv420p -g "$RBI_FRAMERATE" -deadline realtime \
  -cpu-used "$RBI_CPU_USED" -lag-in-frames 0 -error-resilient 1 \
  -f rtp -payload_type 96 "rtp://${RBI_RTP_HOST}:${RBI_VIDEO_RTP_PORT}")

audio_in=()
audio_out=()
if [ "$RBI_AUDIO_ENABLED" = "1" ]; then
  audio_in=(-thread_queue_size 512 -use_wallclock_as_timestamps 1 -f pulse -i "${RBI_AUDIO_SINK}.monitor")
  audio_out=(-map 1:a -c:a libopus -b:a "$RBI_AUDIO_BITRATE" \
    -f rtp -payload_type 97 "rtp://${RBI_RTP_HOST}:${RBI_AUDIO_RTP_PORT}")
fi

ffmpeg -hide_banner -loglevel warning "${video_in[@]}" "${audio_in[@]}" "${video_out[@]}" "${audio_out[@]}" &

wait -n
