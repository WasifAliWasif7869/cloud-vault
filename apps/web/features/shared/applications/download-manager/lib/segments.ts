import { DownloadSegment } from "../types";

export const MAX_CONNECTIONS = 8;
export const MIN_SEGMENT_SIZE = 1024 * 1024;
export const MIN_SPLIT_SIZE = 256 * 1024;

export interface LiveSegment extends DownloadSegment {
  received: number;
  active: boolean;
}

export const segmentLength = (segment: DownloadSegment) =>
  segment.end - segment.start + 1;

export const planSegments = (size: number): DownloadSegment[] => {
  if (size <= 0) return [{ start: 0, end: -1, downloaded: 0 }];
  const count = Math.max(
    1,
    Math.min(MAX_CONNECTIONS, Math.floor(size / MIN_SEGMENT_SIZE)),
  );
  const base = Math.floor(size / count);
  return Array.from({ length: count }, (_, index) => ({
    start: index * base,
    end: index === count - 1 ? size - 1 : (index + 1) * base - 1,
    downloaded: 0,
  }));
};

export const toLiveSegments = (segments: DownloadSegment[]): LiveSegment[] =>
  segments.map((segment) => ({
    ...segment,
    received: segment.downloaded,
    active: false,
  }));

export const isSegmentDone = (segment: LiveSegment) =>
  segment.received >= segmentLength(segment);

export const claimSegment = (segments: LiveSegment[]) => {
  const idle = segments.find(
    (segment) => !segment.active && !isSegmentDone(segment),
  );
  if (idle) {
    idle.active = true;
    return idle;
  }

  const largest = segments
    .filter((segment) => segment.active)
    .reduce<LiveSegment | null>((best, segment) => {
      const remaining = segmentLength(segment) - segment.received;
      const bestRemaining = best ? segmentLength(best) - best.received : 0;
      return remaining > bestRemaining ? segment : best;
    }, null);
  if (!largest) return null;

  const cursor = largest.start + largest.received;
  const remaining = largest.end - cursor + 1;
  if (remaining < MIN_SPLIT_SIZE * 2) return null;

  const split = cursor + Math.floor(remaining / 2);
  const stolen: LiveSegment = {
    start: split,
    end: largest.end,
    downloaded: 0,
    received: 0,
    active: true,
  };
  largest.end = split - 1;
  segments.splice(segments.indexOf(largest) + 1, 0, stolen);
  return stolen;
};

export const toPersistedSegments = (
  segments: LiveSegment[],
): DownloadSegment[] =>
  segments.map(({ start, end, downloaded }) => ({ start, end, downloaded }));

export const totalDownloaded = (segments: DownloadSegment[]) =>
  segments.reduce((sum, segment) => sum + segment.downloaded, 0);
