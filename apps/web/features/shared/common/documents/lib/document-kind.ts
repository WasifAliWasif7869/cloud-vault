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
