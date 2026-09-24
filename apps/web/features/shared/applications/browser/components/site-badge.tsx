import { Globe } from "lucide-react";
import { shortcutInitial, shortcutTone } from "../lib/browser";

export default function SiteBadge({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  if (!url) {
    return <Globe className="size-3.5 shrink-0 text-muted-foreground" />;
  }

  return (
    <span
      aria-hidden
      className={`grid size-4 shrink-0 place-items-center rounded text-[9px] font-semibold ${shortcutTone(url)}`}
    >
      {shortcutInitial(title, url)}
    </span>
  );
}
