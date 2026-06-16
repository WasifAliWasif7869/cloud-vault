import type { PropsWithChildren } from "react";

/** Styled section heading for a file group. Compose the label/count as children. */
export function UploadGroupHeader({ children }: PropsWithChildren) {
  return (
    <h3 className="bg-white/2 px-3 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {children}
    </h3>
  );
}
