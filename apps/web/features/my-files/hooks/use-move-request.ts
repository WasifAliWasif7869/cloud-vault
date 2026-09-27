import { useDocumentSelection } from "@/stores/use-document-selection";
import { useState } from "react";
import { useSelectionLocation } from "./use-selection-location";

export function useMoveRequest() {
  const location = useSelectionLocation();
  const [movingIds, setMovingIds] = useState<string[] | null>(null);

  const requestMove = (documentIds: string[]) => {
    const selected = useDocumentSelection.getState().byLocation[location]?.ids;
    const [first] = documentIds;
    const useSelection =
      documentIds.length === 1 && first && selected?.has(first);
    setMovingIds(useSelection ? Array.from(selected) : documentIds);
  };

  return { movingIds, requestMove, closeMove: () => setMovingIds(null) };
}
