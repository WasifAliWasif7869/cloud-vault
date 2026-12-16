import { format, parseISO } from "date-fns";

export const TILE_GRID = "grid gap-3 sm:grid-cols-2 xl:grid-cols-4";

export const formatSignupDay = (day: string) => format(parseISO(day), "MMM d");

export const share = (part: number, total: number) =>
  total > 0 ? Math.round((part / total) * 100) : 0;
