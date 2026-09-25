import { formatBytes } from "@/lib/format";
import { toast } from "sonner";
import { cancelHomeSave, type BrowserTransfer } from "./apis";

const settled = new Set<string>();

const progressOf = ({ loaded, total }: BrowserTransfer) =>
  total > 0
    ? `${formatBytes(loaded)} of ${formatBytes(total)} · ${Math.min(100, Math.round((loaded / total) * 100))}%`
    : formatBytes(loaded);

export const showTransferToast = (transfer: BrowserTransfer) => {
  const { transferId: id, name, status } = transfer;
  if (settled.has(id)) return;

  if (status === "transferring") {
    toast.loading(`Saving ${name} to CloudVault`, {
      id,
      description: progressOf(transfer),
      duration: Infinity,
      action: {
        label: "Cancel",
        onClick: () => {
          void cancelHomeSave(id).catch(() =>
            toast.error("That save could not be cancelled.", { id }),
          );
        },
      },
    });
    return;
  }

  settled.add(id);
  const done = {
    id,
    description: undefined,
    action: undefined,
    duration: 5000,
  };
  if (status === "saved") toast.success(`${name} saved to CloudVault`, done);
  else if (status === "exist")
    toast.info(`${name} is already in CloudVault`, done);
  else if (status === "cancelled") toast(`Stopped saving ${name}`, done);
  else toast.error(transfer.error ?? `Could not save ${name}`, done);
};
