import { documentKindLabel } from "@/features/shared/common/documents/lib/document-kind";
import { DocumentItem } from "@/features/shared/types/documents";
import { SortField } from "../hooks/use-files-view";

const compareValue = (document: DocumentItem, field: SortField) => {
  switch (field) {
    case "name":
      return document.name.toLowerCase();
    case "size":
      return document.size;
    case "createdAt":
      return new Date(document.createdAt).getTime();
    case "updatedAt":
      return new Date(document.updatedAt).getTime();
    case "type":
      return documentKindLabel(document).toLowerCase();
  }
};

export const sortDocuments = (
  files: DocumentItem[],
  sort: SortField,
  order: "asc" | "desc",
) => {
  const direction = order === "asc" ? 1 : -1;
  return [...files].sort((a, b) => {
    if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
    const valueA = compareValue(a, sort);
    const valueB = compareValue(b, sort);
    if (valueA < valueB) return -1 * direction;
    if (valueA > valueB) return 1 * direction;
    return 0;
  });
};
