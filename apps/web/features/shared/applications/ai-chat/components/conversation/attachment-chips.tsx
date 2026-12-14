import type { PropsWithChildren } from "react";

export default function AttachmentChips({ children }: PropsWithChildren) {
  return (
    <ul
      aria-label="Attached files"
      className="flex max-w-[85%] flex-wrap justify-end gap-1.5"
    >
      {children}
    </ul>
  );
}
