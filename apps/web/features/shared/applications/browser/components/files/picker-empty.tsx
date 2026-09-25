import type { ReactNode } from "react";

export default function PickerEmpty({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-center text-sm text-muted-foreground [&>svg]:size-8">
      {icon}
      <p className="max-w-xs">{children}</p>
    </div>
  );
}
