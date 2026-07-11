import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { resumeUpload } from "../../lib/upload-manager";

export function ResumeFileButton({ id }: { id: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Resume"
      onClick={() => resumeUpload(id)}
    >
      <Play />
    </Button>
  );
}
