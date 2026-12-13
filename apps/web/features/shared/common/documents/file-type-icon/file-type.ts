import mime from "mime-types";
import { customExtensions } from "./custom-extensions";

export type FileCategory =
  | "audio"
  | "video"
  | "image"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "presentation"
  | "archive"
  | "code"
  | "other";

const EXTENSION_CATEGORIES: [FileCategory, RegExp][] = [
  ["pdf", /^pdf$/],
  ["spreadsheet", /^(xlsx?|ods|csv|tsv|numbers)$/],
  ["presentation", /^(pptx?|odp|key)$/],
  ["document", /^(docx?|odt|rtf|txt|md|markdown|pages|log)$/],
  ["archive", /^(zip|rar|7z|tar|gz|tgz|bz2|xz)$/],
  [
    "code",
    /^(ts|tsx|js|jsx|mjs|cjs|py|rb|go|rs|java|kt|swift|c|h|cc|cpp|hpp|cs|php|sh|bash|zsh|sql|ya?ml|toml|json|xml|html|css|scss|vue|svelte|dart|lua|r|scala)$/,
  ],
];

const MIME_GROUP_CATEGORIES: Record<string, FileCategory> = {
  audio: "audio",
  video: "video",
  image: "image",
  text: "document",
};

export const FILE_CATEGORY_TONE: Record<FileCategory, string> = {
  audio: "text-file-audio",
  video: "text-file-video",
  image: "text-file-image",
  pdf: "text-file-pdf",
  document: "text-file-doc",
  spreadsheet: "text-file-sheet",
  presentation: "text-primary-text",
  archive: "text-file-archive",
  code: "text-file-default",
  other: "text-file-default",
};

const extensionFromName = (name?: string | null) => {
  const match = name?.match(/\.([a-z0-9]{1,8})$/i);
  return match?.[1]?.toLowerCase() ?? "";
};

const extensionFromMime = (mimeType: string) => {
  const extension = customExtensions[mimeType] || mime.extension(mimeType);
  return typeof extension === "string" ? extension : "";
};

export const resolveFileType = ({
  mimeType,
  name,
  fileExtension,
}: {
  mimeType?: string | null;
  name?: string | null;
  fileExtension?: string | null;
}) => {
  const type = mimeType ?? "";
  const extension =
    extensionFromName(name) ||
    fileExtension?.replace(/^\./, "").toLowerCase() ||
    extensionFromMime(type);
  const group = MIME_GROUP_CATEGORIES[type.split("/")[0] ?? ""];
  const byExtension = EXTENSION_CATEGORIES.find(([, pattern]) =>
    pattern.test(extension),
  )?.[0];
  const category: FileCategory =
    group && group !== "document"
      ? group
      : (byExtension ??
        group ??
        (type === "application/pdf" ? "pdf" : "other"));

  return {
    category,
    label: extension.toUpperCase(),
    tone: FILE_CATEGORY_TONE[category],
  };
};
