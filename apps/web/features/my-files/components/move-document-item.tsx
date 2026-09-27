import { ContextMenuItem } from "@/components/ui/context-menu";
import { useDocumentsSection } from "../hooks/use-documents-section";

export default function MoveDocumentItem({ onMove }: { onMove: () => void }) {
  const { isTrashed } = useDocumentsSection();
  if (isTrashed) return null;

  return <ContextMenuItem onClick={onMove}>Move to…</ContextMenuItem>;
}
