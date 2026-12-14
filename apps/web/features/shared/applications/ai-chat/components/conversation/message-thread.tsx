import type { PropsWithChildren } from "react";

export default function MessageThread({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-0 grow flex-col-reverse overflow-y-auto">
      <div
        role="log"
        aria-label="Conversation"
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
      >
        {children}
      </div>
    </div>
  );
}
