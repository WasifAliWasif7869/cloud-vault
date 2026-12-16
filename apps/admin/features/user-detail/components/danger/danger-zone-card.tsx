import SectionCard from "@/components/shared/section-card";
import DangerAction from "./danger-action";
import DeleteUserButton from "./delete-user-button";
import ResetUsageButton from "./reset-usage-button";
import SignOutUserButton from "./sign-out-user-button";
import SuspendUserButton from "./suspend-user-button";

export default function DangerZoneCard() {
  return (
    <SectionCard
      title="Danger zone"
      description="These take effect right away and are recorded in the audit log."
      className="ring-destructive/30"
      contentClassName="pt-0"
    >
      <div className="flex flex-col divide-y divide-border">
        <DangerAction
          title="Suspend or restore"
          description="A suspended person is signed out everywhere and can't sign in until restored."
        >
          <SuspendUserButton />
        </DangerAction>
        <DangerAction
          title="Sign out everywhere"
          description="Ends every session on every device. They can sign in again."
        >
          <SignOutUserButton />
        </DangerAction>
        <DangerAction
          title="Reset today's usage"
          description="Sets today's AI, image, search and dictation counters back to zero."
        >
          <ResetUsageButton />
        </DangerAction>
        <DangerAction
          title="Delete account"
          description="Cancels any subscription and permanently deletes files, chats and Drive connections."
        >
          <DeleteUserButton />
        </DangerAction>
      </div>
    </SectionCard>
  );
}
