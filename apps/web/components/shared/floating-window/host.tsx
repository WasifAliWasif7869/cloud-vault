import {
  FLOATING_WINDOW_MIN_HEIGHT,
  FLOATING_WINDOW_MIN_WIDTH,
  resolveWindowAccent,
} from "@/lib/floating-window-constants";
import { useWindowsStore } from "@/stores/use-windows-store";
import { AnimatePresence } from "motion/react";
import type { ComponentType, ReactNode } from "react";
import FloatingWindow from "./floating-window";
import { FloatingWindowContent } from "./content";
import { FloatingWindowHeader } from "./header";

export interface WindowKind {
  label: string;
  Icon: ComponentType<{ className?: string }>;
  render: (data: unknown) => ReactNode;
}

const contentKey = (data: unknown, id: string) =>
  (data as { documentId?: string } | undefined)?.documentId ?? id;

export const FloatingWindowsHost = ({
  registry,
}: {
  registry: Record<string, WindowKind>;
}) => {
  const mounted = useWindowsStore((state) => state.mounted);
  const byId = useWindowsStore((state) => state.byId);
  const order = useWindowsStore((state) => state.order);
  const focusedId = useWindowsStore((state) => state.focusedId);
  const close = useWindowsStore((state) => state.closeWindow);
  const update = useWindowsStore((state) => state.updateData);
  const minimize = useWindowsStore((state) => state.toggleMinimize);
  const maximize = useWindowsStore((state) => state.toggleMaximize);

  return (
    <AnimatePresence initial={false}>
      {mounted.map((id) => {
        const w = byId[id];
        const kind = registry[w.meta.appId ?? id];
        if (!w || !kind) return null;
        return (
          <FloatingWindow
            key={w.id}
            id={w.id}
            rect={w.rect}
            minWidth={FLOATING_WINDOW_MIN_WIDTH}
            minHeight={FLOATING_WINDOW_MIN_HEIGHT}
            zIndex={order.indexOf(w.id) + 1}
            minimized={w.minimized}
            maximized={w.maximized}
            focused={focusedId === w.id}
            accent={
              w.meta.color ? resolveWindowAccent(w.meta.color) : undefined
            }
            data={w.data}
            closeWindow={() => close(w.id)}
            updateData={(data) => update(w.id, data)}
            toggleMinimize={() => minimize(w.id)}
            toggleMaximize={() => maximize(w.id)}
          >
            <FloatingWindowHeader>
              <kind.Icon className="size-5 shrink-0" />
              <span className="truncate" title={w.meta.title}>
                {w.meta.title}
              </span>
            </FloatingWindowHeader>
            <FloatingWindowContent key={contentKey(w.data, w.id)}>
              {kind.render(w.data)}
            </FloatingWindowContent>
          </FloatingWindow>
        );
      })}
    </AnimatePresence>
  );
};
