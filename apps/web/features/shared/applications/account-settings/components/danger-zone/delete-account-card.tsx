import IconChip from "@/components/shared/icon-chip";
import { TrashIcon } from "lucide-react";
import { DELETED_DATA } from "../../lib/delete-account";
import DeleteAccountButton from "./delete-account-button";
import SubscriptionDeletionNotice from "./subscription-deletion-notice";

export default function DeleteAccountCard() {
  return (
    <section className="flex max-w-2xl flex-col gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
      <header className="flex items-start gap-3">
        <IconChip tone="destructive">
          <TrashIcon />
        </IconChip>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium text-foreground-strong">
            Delete account
          </span>
          <span className="text-xs text-pretty text-muted-foreground">
            Permanently delete your CloudVault account and everything in it.
            This removes:
          </span>
        </div>
      </header>
      <ul className="ms-12 flex list-disc flex-col gap-1 ps-4 text-xs text-muted-foreground marker:text-destructive-text">
        {DELETED_DATA.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <SubscriptionDeletionNotice />
      <div className="ms-12">
        <DeleteAccountButton />
      </div>
    </section>
  );
}
