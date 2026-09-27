import { DocumentItem } from "../../../types/documents";

export const MAX_PREVIEW_BYTES = 25 * 1024 * 1024;

const extensionOf = (document: DocumentItem) =>
  document.name.split(".").pop()?.toLowerCase() ?? "";

const matches = (
  document: DocumentItem,
  mimeTypes: string[],
  extensions: string[],
) =>
  mimeTypes.includes(document.mimeType) ||
  extensions.includes(extensionOf(document));

export const isMarkdownDocument = (document: DocumentItem) =>
  matches(document, ["text/markdown", "text/x-markdown"], ["md", "markdown"]);

export const isCsvDocument = (document: DocumentItem) =>
  matches(document, ["text/csv"], ["csv"]);

export const isWorkbookDocument = (document: DocumentItem) =>
  matches(
    document,
    [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "application/vnd.oasis.opendocument.spreadsheet",
    ],
    ["xlsx", "xls", "ods"],
  );

export const isWordDocument = (document: DocumentItem) =>
  matches(
    document,
    ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    ["docx"],
  );

const extensionLabel = (document: DocumentItem) =>
  (document.fileExtension ?? document.name.match(/\.([^.]+)$/)?.[1] ?? "")
    .replace(/^\./, "")
    .toUpperCase();

export const documentKindLabel = (document: DocumentItem) => {
  if (document.type === "folder") return "File folder";
  if (isWordDocument(document)) return "Word document";
  if (isWorkbookDocument(document)) return "Spreadsheet";
  if (isCsvDocument(document)) return "CSV file";
  if (isMarkdownDocument(document)) return "Markdown document";
  if (document.mimeType === "application/pdf") return "PDF document";
  if (document.mimeType.includes("presentation")) return "Presentation";
  const extension = extensionLabel(document);
  const [group] = document.mimeType.split("/");
  if (group === "image") return `${extension} image`.trim();
  if (group === "video") return `${extension} video`.trim();
  if (group === "audio") return `${extension} audio`.trim();
  if (group === "text") return "Text document";
  return extension ? `${extension} file` : "File";
};
