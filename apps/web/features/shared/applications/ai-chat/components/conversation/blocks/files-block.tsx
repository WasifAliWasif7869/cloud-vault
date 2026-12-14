import type { PropsWithChildren } from "react";

export default function FilesBlock({
  query,
  children,
}: PropsWithChildren<{ query: string }>) {
  return (
    <section
      aria-label={`Files matching ${query}`}
      className="flex w-full max-w-md flex-col gap-1 rounded-xl border border-border bg-card p-1.5"
    >
      <h3 className="px-3 pt-1.5 text-xs font-medium text-muted-foreground">
        Files matching “{query}”
      </h3>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}
