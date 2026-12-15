const formatVttTimestamp = (totalSeconds: number) => {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = Math.floor(clamped % 60);
  const milliseconds = Math.round((clamped - Math.floor(clamped)) * 1000);
  const pad = (value: number, size = 2) => value.toString().padStart(size, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(milliseconds, 3)}`;
};

export const buildStoryboardVtt = ({
  spriteUrls,
  columns,
  rows,
  width,
  height,
  totalFrames,
  interval,
  duration,
}: {
  spriteUrls: (string | null | undefined)[];
  columns: number;
  rows: number;
  width: number;
  height: number;
  totalFrames: number;
  interval: number;
  duration?: number;
}) => {
  const framesPerSheet = columns * rows;
  let vttContent = "WEBVTT\n\n";
  for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
    const sheetIndex = Math.floor(frameIndex / framesPerSheet);
    const indexInSheet = frameIndex % framesPerSheet;
    const x = (indexInSheet % columns) * width;
    const y = Math.floor(indexInSheet / columns) * height;
    const startTime = frameIndex * interval;
    const endTime = Math.min((frameIndex + 1) * interval, duration || (frameIndex + 1) * interval);
    const spriteUrl = spriteUrls[sheetIndex];
    if (!spriteUrl) continue;
    vttContent += `${formatVttTimestamp(startTime)} --> ${formatVttTimestamp(endTime)}\n`;
    vttContent += `${spriteUrl}#xywh=${x},${y},${width},${height}\n\n`;
  }
  return vttContent;
};
