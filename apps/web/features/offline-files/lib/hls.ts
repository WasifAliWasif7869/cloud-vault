const OFFLINE_VIDEO_MAX_HEIGHT = 720;

interface Variant {
  infoLine: string;
  uri: string;
  bandwidth: number;
  height: number;
  audioGroup: string | null;
}

interface MediaRendition {
  line: string;
  uri: string;
  type: string;
  groupId: string | null;
}

export interface OfflinePlaylist {
  url: string;
  body: string;
}

export interface OfflineHlsPlan {
  master: OfflinePlaylist;
  playlistUrls: string[];
  bandwidth: number;
}

const attribute = (line: string, name: string) => {
  const match = line.match(
    new RegExp(`[:,]${name}=(?:"([^"]*)"|([^,]*))`),
  );
  return match ? (match[1] ?? match[2] ?? null) : null;
};

const resolve = (uri: string, base: string) => new URL(uri, base).href;

const parseMaster = (text: string) => {
  const lines = text.split(/\r?\n/);
  const variants: Variant[] = [];
  const renditions: MediaRendition[] = [];

  lines.forEach((line, index) => {
    if (line.startsWith("#EXT-X-STREAM-INF:")) {
      const uri = lines
        .slice(index + 1)
        .find((next) => next.trim() && !next.startsWith("#"));
      if (!uri) return;
      const resolution = attribute(line, "RESOLUTION");
      variants.push({
        infoLine: line,
        uri: uri.trim(),
        bandwidth: Number(attribute(line, "BANDWIDTH") ?? 0),
        height: Number(resolution?.split("x")[1] ?? 0),
        audioGroup: attribute(line, "AUDIO"),
      });
    }
    if (line.startsWith("#EXT-X-MEDIA:")) {
      const uri = attribute(line, "URI");
      if (!uri) return;
      renditions.push({
        line,
        uri,
        type: attribute(line, "TYPE") ?? "",
        groupId: attribute(line, "GROUP-ID"),
      });
    }
  });

  return { lines, variants, renditions };
};

const pickVariant = (variants: Variant[]) => {
  const byHeight = [...variants].sort(
    (a, b) => a.height - b.height || a.bandwidth - b.bandwidth,
  );
  const fitting = byHeight.filter(
    (variant) => variant.height <= OFFLINE_VIDEO_MAX_HEIGHT,
  );
  return fitting.at(-1) ?? byHeight[0];
};

export const planOfflineHls = (
  masterUrl: string,
  masterText: string,
): OfflineHlsPlan => {
  const { lines, variants, renditions } = parseMaster(masterText);
  const variant = pickVariant(variants);
  if (!variant) {
    return {
      master: { url: masterUrl, body: masterText },
      playlistUrls: [],
      bandwidth: 0,
    };
  }

  const audio = renditions.filter(
    (rendition) =>
      rendition.type === "AUDIO" && rendition.groupId === variant.audioGroup,
  );
  const header = lines.filter(
    (line) =>
      line.startsWith("#EXTM3U") ||
      line.startsWith("#EXT-X-VERSION") ||
      line.startsWith("#EXT-X-INDEPENDENT-SEGMENTS"),
  );
  const body = [
    ...header,
    ...audio.map((rendition) => rendition.line),
    variant.infoLine,
    variant.uri,
    "",
  ].join("\n");

  return {
    master: { url: masterUrl, body },
    playlistUrls: [variant.uri, ...audio.map((rendition) => rendition.uri)].map(
      (uri) => resolve(uri, masterUrl),
    ),
    bandwidth: variant.bandwidth,
  };
};

export const mediaPlaylistAssets = (playlistUrl: string, text: string) => {
  const urls: string[] = [];
  let duration = 0;

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#EXTINF:")) {
      duration += Number.parseFloat(trimmed.slice("#EXTINF:".length)) || 0;
    } else if (trimmed.startsWith("#EXT-X-MAP:")) {
      const uri = attribute(trimmed, "URI");
      if (uri) urls.push(resolve(uri, playlistUrl));
    } else if (trimmed && !trimmed.startsWith("#")) {
      urls.push(resolve(trimmed, playlistUrl));
    }
  }

  return { urls, duration };
};

export const storyboardImages = (vttUrl: string, text: string) =>
  Array.from(
    new Set(
      text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.includes("-->") && /\.(webp|jpe?g|png)(#|$)/i.test(line))
        .map((line) => resolve(line.split("#")[0]!, vttUrl)),
    ),
  );
