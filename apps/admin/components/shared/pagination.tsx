"use client";

import { Button } from "@cloudvault/ui/components/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { usePageParam } from "@/hooks/use-page-param";
import { formatNumber } from "@/lib/format";

export default function Pagination({
  total,
  pageSize,
  queryKey,
}: {
  total: number;
  pageSize: number;
  queryKey?: string;
}) {
  const { page, setPage } = usePageParam(queryKey);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3 border-t border-border px-3 py-2 text-xs text-muted-foreground"
    >
      <span className="tabular-nums">
        {formatNumber(first)}–{formatNumber(last)} of {formatNumber(total)}
      </span>
      <div className="flex items-center gap-1">
        <span className="me-2 tabular-nums">
          Page {formatNumber(page)} of {formatNumber(pageCount)}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Next page"
          disabled={page >= pageCount}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </nav>
  );
}
