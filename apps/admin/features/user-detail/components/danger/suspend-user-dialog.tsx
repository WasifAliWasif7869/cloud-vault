"use client";

import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { BanIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import IconChip from "@/components/shared/icon-chip";
import TextareaField from "@/components/shared/textarea-field";
import { useUserAction } from "../../hooks/use-user-action";
import { useUserDetail } from "../../hooks/use-user-detail";
import {
  suspendUserSchema,
  type SuspendUserFormValues,
} from "../../schemas/suspend-user.schema";

export default function SuspendUserDialog({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const { data } = useUserDetail();
  const { mutate, isPending } =
    useUserAction<SuspendUserFormValues>("suspend");
  const form = useForm<SuspendUserFormValues>({
    resolver: standardSchemaResolver(suspendUserSchema),
    defaultValues: { reason: "" },
  });

  function onSubmit(values: SuspendUserFormValues) {
    mutate(values, {
      onSuccess: () => {
        setOpen(false);
        toast.success(`${data?.user.name} is suspended and signed out.`);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
      <DialogContent className="sm:max-w-md" showCloseButton={!isPending}>
        <DialogHeader className="items-start gap-3">
          <IconChip tone="destructive">
            <BanIcon />
          </IconChip>
          <DialogTitle>Suspend {data?.user.name}?</DialogTitle>
          <DialogDescription>
            They&apos;ll be signed out on every device and won&apos;t be able
            to sign in until you restore the account. Their files stay put.
          </DialogDescription>
        </DialogHeader>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          disabled={isPending}
          isPending={isPending}
          className="flex flex-col gap-4"
        >
          <TextareaField
            name="reason"
            label="Reason"
            placeholder="For example: payment fraud reported by Stripe"
            description="Saved in the audit log. The person doesn't see it."
            maxLength={500}
            required
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <FormButton type="submit" variant="destructive">
              {!isPending && <BanIcon />}
              {isPending ? "Suspending…" : "Suspend account"}
            </FormButton>
          </DialogFooter>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
