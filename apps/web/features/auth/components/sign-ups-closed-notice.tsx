import { UserLock } from "lucide-react";

export default function SignUpsClosedNotice() {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-muted p-3 text-sm text-warning-text"
    >
      <UserLock className="mt-0.5 size-4 shrink-0" />
      <span className="text-pretty">
        Sign-ups are closed right now. If you already have an account, you can
        still sign in.
      </span>
    </div>
  );
}
