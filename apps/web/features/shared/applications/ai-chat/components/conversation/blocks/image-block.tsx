import { Image } from "@cloudvault/ui/components/image";
import { ImageOffIcon } from "lucide-react";
import type { PropsWithChildren } from "react";
import type { ChatBlock } from "../../../lib/chat";

type ImageChatBlock = Extract<ChatBlock, { type: "image" }>;

export default function ImageBlock({
  block,
  children,
}: PropsWithChildren<{ block: ImageChatBlock }>) {
  return (
    <figure className="flex w-full max-w-md flex-col gap-2">
      {block.url ? (
        <a
          href={block.url}
          target="_blank"
          rel="noreferrer"
          aria-label="Open the full-size image in a new tab"
          className="overflow-hidden rounded-lg border border-border bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Image
            src={block.url}
            alt={block.prompt}
            width={block.width}
            height={block.height}
            sizes="28rem"
            unoptimized
            className="h-auto w-full"
          />
        </a>
      ) : (
        <div className="flex aspect-video items-center justify-center gap-2 rounded-lg border border-border bg-muted text-sm text-muted-foreground">
          <ImageOffIcon className="size-4" />
          Image unavailable
        </div>
      )}
      <figcaption className="flex items-center justify-between gap-3">
        <span
          className="line-clamp-2 text-xs text-muted-foreground"
          title={block.prompt}
        >
          {block.prompt}
        </span>
        {children}
      </figcaption>
    </figure>
  );
}
