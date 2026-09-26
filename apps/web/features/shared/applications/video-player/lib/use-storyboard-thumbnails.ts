import { useEffect, useState } from "react";

const resolveCueImages = (vtt: string, baseUrl: string) =>
  vtt
    .split("\n")
    .map((line) =>
      line.includes("#xywh=") && !/^https?:\/\//.test(line)
        ? new URL(line, baseUrl).href
        : line,
    )
    .join("\n");

export const useStoryboardThumbnails = (
  storyboard: string | null | undefined,
) => {
  const [thumbnails, setThumbnails] = useState<string>();

  useEffect(() => {
    if (!storyboard) return;

    let cancelled = false;
    let objectUrl: string | undefined;

    fetch(storyboard, { credentials: "include" })
      .then((response) => response.text())
      .then((vtt) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(
          new Blob([resolveCueImages(vtt, storyboard)], { type: "text/vtt" }),
        );
        setThumbnails(objectUrl);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [storyboard]);

  return thumbnails;
};
