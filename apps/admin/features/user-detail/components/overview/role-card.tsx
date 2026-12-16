"use client";

import { Label } from "@cloudvault/ui/components/label";
import { Switch } from "@cloudvault/ui/components/switch";
import { ShieldIcon } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import SectionCard from "@/components/shared/section-card";
import { useIsSelf } from "../../hooks/use-is-self";
import { useUpdateUser } from "../../hooks/use-update-user";
import { useUserDetail } from "../../hooks/use-user-detail";

export default function RoleCard() {
  const switchId = useId();
  const { data } = useUserDetail();
  const isSelf = useIsSelf();
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useUpdateUser();
  if (!data) return null;
  const isAdmin = data.user.role === "admin";

  function handleConfirm() {
    mutate(
      { role: isAdmin ? "user" : "admin" },
      {
        onSuccess: () => {
          setOpen(false);
          toast.success(
            isAdmin ? "Admin access removed." : "Admin access granted.",
          );
        },
      },
    );
  }

  return (
    <SectionCard title="Access" description="Who can open the admin portal.">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Label htmlFor={switchId}>Administrator</Label>
          <p className="text-xs text-muted-foreground">
            {isSelf
              ? "You can't change your own role."
              : "Admins can manage users, plans and settings. They still need an emailed code each session."}
          </p>
        </div>
        <Switch
          id={switchId}
          checked={isAdmin}
          disabled={isSelf || isPending}
          onCheckedChange={() => setOpen(true)}
        />
      </div>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        icon={<ShieldIcon />}
        title={isAdmin ? "Remove admin access?" : "Make this person an admin?"}
        description={
          isAdmin
            ? `${data.user.name} will lose access to the admin portal right away.`
            : `${data.user.name} will be able to manage every user, plan and setting.`
        }
        confirmLabel={isAdmin ? "Remove access" : "Make admin"}
        pendingLabel="Saving…"
        confirmVariant={isAdmin ? "destructive" : "default"}
        onConfirm={handleConfirm}
        isPending={isPending}
      />
    </SectionCard>
  );
}
