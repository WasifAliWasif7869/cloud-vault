import JsonBlock from "@/components/shared/json-block";
import { formatChangeValue, getSettingsChanges } from "../../lib/audit";
import type { AuditEntry } from "../../types/audit";

export default function AuditEntryDetails({ entry }: { entry: AuditEntry }) {
  const changes =
    entry.action === "settings.updated"
      ? getSettingsChanges(entry.details)
      : null;

  return (
    <div className="flex flex-col gap-2 text-xs">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        <span>
          Action <span className="font-mono text-foreground">{entry.action}</span>
        </span>
        {entry.targetId && (
          <span>
            Target ID{" "}
            <span className="font-mono text-foreground select-all">
              {entry.targetId}
            </span>
          </span>
        )}
      </div>
      {changes ? (
        <ul className="flex flex-col gap-1 rounded-md border border-border bg-surface-1 p-3 font-mono">
          {changes.map((change) => (
            <li key={change.path} className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-foreground-strong">{change.path}:</span>
              <span className="text-destructive-text line-through decoration-destructive-text/50">
                {formatChangeValue(change.from)}
              </span>
              <span className="text-muted-foreground" aria-label="changed to">
                →
              </span>
              <span className="text-success-text">
                {formatChangeValue(change.to)}
              </span>
            </li>
          ))}
        </ul>
      ) : entry.details ? (
        <JsonBlock value={entry.details} />
      ) : (
        <p className="text-muted-foreground">No extra details were recorded.</p>
      )}
    </div>
  );
}
