import JsonBlock from "@/components/shared/json-block";
import { formatDate } from "@/lib/date";
import type { QueueJob } from "../lib/jobs";

const DATE_FORMAT = "MMM d, yyyy, h:mm:ss a";

export default function JobDetails({ job }: { job: QueueJob }) {
  const timeline = [
    { label: "Added", value: job.timestamp },
    { label: "Started", value: job.processedOn },
    { label: "Finished", value: job.finishedOn },
  ];

  return (
    <div className="flex flex-col gap-3 text-xs">
      <dl className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
        {timeline.map(({ label, value }) => (
          <div key={label} className="flex gap-1.5">
            <dt>{label}</dt>
            <dd className="text-foreground tabular-nums">
              {value ? formatDate(value, DATE_FORMAT) : "—"}
            </dd>
          </div>
        ))}
        {job.delay > 0 && (
          <div className="flex gap-1.5">
            <dt>Delay</dt>
            <dd className="text-foreground tabular-nums">
              {Math.round(job.delay / 1000)}s
            </dd>
          </div>
        )}
      </dl>
      {job.failedReason && (
        <div className="flex flex-col gap-1">
          <span className="font-medium text-muted-foreground">
            Failure reason
          </span>
          <pre className="overflow-auto rounded-md border border-destructive/30 bg-destructive/10 p-3 font-mono whitespace-pre-wrap text-destructive-text">
            {job.failedReason}
          </pre>
        </div>
      )}
      <div className="flex flex-col gap-1">
        <span className="font-medium text-muted-foreground">
          Data (sensitive keys hidden)
        </span>
        <JsonBlock value={job.data} />
      </div>
    </div>
  );
}
