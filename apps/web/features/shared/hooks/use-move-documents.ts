import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type MoveDocumentsPayload = {
  documentIds: string[];
  targetParentId: string | null;
};

interface MoveDocumentsApiResponse extends BaseApiResponse {
  moved: { documentId: string; previousParentId: string | null }[];
  parentId: string;
}

const groupByPreviousParent = (moved: MoveDocumentsApiResponse["moved"]) => {
  const groups = new Map<string | null, string[]>();
  for (const { documentId, previousParentId } of moved) {
    groups.set(previousParentId, [
      ...(groups.get(previousParentId) ?? []),
      documentId,
    ]);
  }
  return groups;
};

export const useMoveDocuments = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: MoveDocumentsPayload) =>
      (await patch<MoveDocumentsApiResponse>("/documents/move", payload)).data,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });

  const undo = async (moved: MoveDocumentsApiResponse["moved"]) => {
    const results = await Promise.all(
      Array.from(
        groupByPreviousParent(moved),
        ([targetParentId, documentIds]) =>
          mutation
            .mutateAsync({ documentIds, targetParentId })
            .catch(() => null),
      ),
    );
    if (results.every(Boolean)) toast("Move undone");
  };

  const move = async (payload: MoveDocumentsPayload) => {
    const result = await mutation.mutateAsync(payload).catch(() => null);
    if (!result) return false;
    if (result.moved.length === 0) {
      toast("Already in this folder");
      return true;
    }
    toast(result.message, {
      action: { label: "Undo", onClick: () => void undo(result.moved) },
    });
    return true;
  };

  return { move, isPending: mutation.isPending };
};
