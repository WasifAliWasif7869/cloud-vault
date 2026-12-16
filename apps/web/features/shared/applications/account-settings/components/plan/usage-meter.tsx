import { ProgressBar } from "@cloudvault/ui/components/progress-bar";

interface UsageMeterProps {
  label: string;
  used: number;
  limit: number | null;
}

export default function UsageMeter({ label, used, limit }: UsageMeterProps) {
  const percent = limit ? Math.min((used / limit) * 100, 100) : 0;
  const variant =
    percent >= 100 ? "destructive" : percent >= 80 ? "warning" : "primary";
  const summary =
    limit === null
      ? `${used.toLocaleString("en-US")} used · Unlimited`
      : limit === 0
        ? "Not included"
        : `${used.toLocaleString("en-US")} of ${limit.toLocaleString("en-US")}`;

  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-foreground">{label}</span>
        <span
          data-muted={limit === 0 || undefined}
          className="text-xs text-muted-foreground tabular-nums data-muted:text-muted-foreground/70"
        >
          {summary}
        </span>
      </div>
      {limit ? (
        <ProgressBar
          value={percent}
          variant={variant}
          aria-label={label}
          getAriaValueText={() => summary}
        />
      ) : null}
    </li>
  );
}
