import { formatChangeValue } from "./audit";
import type { SettingsChange } from "../types/audit";

const MAX_LISTED_CHANGES = 6;

export const describeChanges = (changes: SettingsChange[]) => {
  const listed = changes
    .slice(0, MAX_LISTED_CHANGES)
    .map(
      (change) =>
        `${change.path}: ${formatChangeValue(change.from)} → ${formatChangeValue(change.to)}`,
    );
  const rest = changes.length - listed.length;
  return [...listed, ...(rest > 0 ? [`…and ${rest} more`] : [])].join("\n");
};

export const toNumber = (value: unknown) =>
  value === "" || value === null || value === undefined
    ? Number.NaN
    : Number(value);
