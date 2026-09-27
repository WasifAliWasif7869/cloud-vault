import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { cancelDownload } from "../lib/download-manager";

export default function CancelDownloadButton({ id }: { id: string }) {
  return (
    <Button variant="ghost" size="sm" onClick={() => cancelDownload(id)}>
      <X />
      Cancel
    </Button>
  );
}
