import z from "zod";
import { formatBytes } from "../../../../lib/global-functions.js";
import { getStorageBreakdown } from "../../analytics/use-cases/get-storage-breakdown.js";
import { getStorageUsage } from "../../profile/use-cases/get-storage-usage.js";
import { defineChatTool } from "../chat-tools.shared.js";

const LARGEST_FILES = 5;

export const storageBreakdownTool = defineChatTool({
  name: "get_storage_breakdown",
  description:
    "Get what is using the user's storage: totals by file category and type, their largest files, trash and duplicate savings. Use it for questions like 'what's taking up my space?' or 'what are my biggest files?'.",
  status: "Checking your storage…",
  schema: z.object({}),
  run: async (_args, { user }) => {
    const [storage, breakdown] = await Promise.all([getStorageUsage(user), getStorageBreakdown(user)]);
    const share = storage.total > 0 ? ` (${((storage.used / storage.total) * 100).toFixed(1)}%)` : "";
    const categories = breakdown.byCategory
      .map(({ category, bytes, files }) => `${category} ${formatBytes(bytes)} (${files} files)`)
      .join(", ");
    const extensions = breakdown.byExtension
      .map(({ extension, bytes, files }) => `${extension} ${formatBytes(bytes)} (${files})`)
      .join(", ");
    const largest = breakdown.largestFiles
      .slice(0, LARGEST_FILES)
      .map(({ name, size }) => `${name} ${formatBytes(size)}`)
      .join("; ");
    const lines = [
      `Used ${formatBytes(storage.used)} of ${formatBytes(storage.total)}${share}, ${formatBytes(storage.available)} free.`,
      `By category: ${categories || "no files yet"}.`,
      `Top file types: ${extensions || "none"}.`,
      `Largest files: ${largest || "none"}.`,
      `Trash: ${breakdown.trash.files} files, ${formatBytes(breakdown.trash.bytes)}; they still count toward storage until the trash is emptied.`,
      `Duplicate uploads are stored once, saving ${formatBytes(breakdown.dedup.savedBytes)}.`,
    ];
    return { content: lines.join("\n") };
  },
});
