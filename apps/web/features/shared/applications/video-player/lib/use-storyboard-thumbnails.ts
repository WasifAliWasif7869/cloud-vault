import { useEffect, useState } from "react";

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
        objectUrl = URL.createObjectURL(new Blob([vtt], { type: "text/vtt" }));
        setThumbnails(objectUrl);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [storyboard]);

  return thumbnails;
};
