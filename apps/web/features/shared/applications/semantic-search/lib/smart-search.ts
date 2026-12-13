import type { DocumentItem } from "@/features/shared/types/documents";

export type MatchSource = "name" | "text" | "visual";

export interface SearchMatch {
  source: MatchSource;
  score: number;
  confidence: number;
  kind?: string;
  text?: string;
  heading?: string;
  page?: number;
  startLine?: number;
  endLine?: number;
  timestamp?: number;
}

export interface SearchResult extends DocumentItem {
  relevance: number;
  matches: SearchMatch[];
  folder: { id: string; name: string | null } | null;
}

export interface SmartSearchResponse extends BaseApiResponse {
  results: SearchResult[];
  tookMs: number;
}

export const KIND_FILTERS = [
  { value: "all", label: "All" },
  { value: "document", label: "Documents" },
  { value: "image", label: "Images" },
  { value: "video", label: "Videos" },
  { value: "audio", label: "Audio" },
] as const;

export type KindFilter = (typeof KIND_FILTERS)[number]["value"];

export const EXAMPLE_QUERIES = [
  "a dog playing on the beach",
  "invoice from last month",
  "someone talking about the budget",
  "screenshot of an error message",
  "sunset over mountains",
  "notes about the database migration",
];

export const resultKind = (
  result: SearchResult,
): Exclude<KindFilter, "all"> => {
  const [group] = result.mimeType.split("/");
  if (group === "image" || group === "video" || group === "audio") return group;
  return "document";
};

export const RELEVANCE_LEVELS = [
  { min: 0.75, label: "Strong match", tone: "success" },
  { min: 0.5, label: "Good match", tone: "info" },
  { min: 0, label: "Possible match", tone: "neutral" },
] as const;

export const relevanceLevel = (relevance: number) =>
  RELEVANCE_LEVELS.find((level) => relevance >= level.min) ??
  RELEVANCE_LEVELS[RELEVANCE_LEVELS.length - 1];

export const isSeekable = (result: SearchResult, match: SearchMatch) =>
  match.timestamp !== undefined && resultKind(result) !== "document";
