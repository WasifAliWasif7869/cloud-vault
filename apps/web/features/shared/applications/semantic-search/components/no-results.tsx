import EmptyState from "@/components/shared/empty-state";
import { SearchXIcon } from "lucide-react";

export default function NoResults() {
  return (
    <EmptyState
      icon={<SearchXIcon />}
      tone="neutral"
      title="No matching files"
      description="Try describing it differently, or use fewer, more specific words. Files that are still processing can't be found yet."
      className="max-w-md py-10"
    />
  );
}
