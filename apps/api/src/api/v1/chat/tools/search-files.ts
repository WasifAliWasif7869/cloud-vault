import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import z from "zod";
import { CHAT_SEARCH_RESULT_LIMIT } from "../../../../config/constants.js";
import { formatBytes } from "../../../../lib/global-functions.js";
import { searchDocuments } from "../../search/use-cases/search-documents.js";
import { defineChatTool } from "../chat-tools.shared.js";

const KINDS = ["any", "document", "image", "video", "audio"] as const;

const kindOf = (mimeType: string | null | undefined) => {
  const group = (mimeType ?? "").split("/")[0];
  return group === "image" || group === "video" || group === "audio" ? group : "document";
};

export const searchFilesTool = defineChatTool({
  name: "search_files",
  description:
    "Search the user's CloudVault files by meaning: file names, text inside documents, speech in videos and audio, and what appears in images. Use it whenever the user wants to find, locate or open their files. The matches are shown to the user as clickable file cards.",
  status: "Searching your files…",
  schema: z.object({
    query: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .describe(
        "A short phrase describing the file or what's in it, using singular words, e.g. 'tax return 2024' or 'bee collecting honey'",
      ),
    kind: z.enum(KINDS).default("any").describe("Only return this kind of file"),
  }),
  run: async ({ query, kind }, { user, timezone, signal }) => {
    const results = (await searchDocuments(user, { q: query }, signal))
      .filter((result) => kind === "any" || kindOf(result.mimeType) === kind)
      .slice(0, CHAT_SEARCH_RESULT_LIMIT);
    if (!results.length) {
      return {
        content: `No files matched "${query}". Try once more with a single singular keyword, which also matches file names, before telling the user nothing was found.`,
      };
    }

    const lines = results.map((result, index) => {
      const updatedAt = (result as { updatedAt?: Date }).updatedAt;
      const snippet = result.matches
        .find((match) => match.text)
        ?.text?.replace(/\s+/g, " ")
        .slice(0, 160);
      return [
        `${index + 1}. ${result.name} (${kindOf(result.mimeType)}, ${formatBytes(result.size ?? 0)}`,
        result.folder?.name ? `, in folder "${result.folder.name}"` : "",
        updatedAt ? `, updated ${format(new TZDate(updatedAt, timezone), "MMM d, yyyy")}` : "",
        ")",
        snippet ? ` — matched: "${snippet}"` : "",
      ].join("");
    });
    return {
      content: `These files are now shown to the user as clickable cards. Don't repeat them as a list, add links or say where the cards appear:\n${lines.join("\n")}`,
      block: {
        type: "files",
        query,
        files: results.map(({ documentId, name }) => ({ documentId: documentId ?? "", name: name ?? "" })),
      },
    };
  },
});
