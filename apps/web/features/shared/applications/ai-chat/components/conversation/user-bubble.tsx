import type { PropsWithChildren } from "react";

export default function UserBubble({
  content,
  children,
}: PropsWithChildren<{ content: string }>) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      {children}
      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary/15 px-4 py-2.5 text-sm whitespace-pre-wrap wrap-anywhere text-foreground-strong">
        {content}
      </div>
    </div>
  );
}
