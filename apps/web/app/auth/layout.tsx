import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "@/components/shared/link";
import AuthBrandMark from "@/features/auth/components/auth-brand-mark";
import AuthLeftPanel from "@/features/auth/components/left-panel";
import SessionLimitModal from "@/features/auth/components/session-limit/session-limit-modal";
import { ROUTES } from "@/lib/routes";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex grow overflow-hidden">
      <div className="order-last flex grow flex-col overflow-y-auto bg-auth-gradient bg-fixed lg:bg-none">
        <header className="flex shrink-0 items-center px-6 py-6 sm:px-10">
          <Link
            href={ROUTES.HOME}
            variant="none"
            className="-ml-2 flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground-strong focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </Link>
        </header>

        <main className="flex grow items-center justify-center px-6 pb-16 sm:px-10">
          <div className="flex w-full max-w-md flex-col gap-8 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 motion-safe:fill-mode-both">
            <AuthBrandMark className="lg:hidden" />
            <div className="flex flex-col gap-6 sm:bg-surface-2 sm:rounded-xl sm:border sm:shadow-window sm:p-8">
              {children}
            </div>
          </div>
        </main>
      </div>

      <AuthLeftPanel />
      <SessionLimitModal />
    </div>
  );
}
