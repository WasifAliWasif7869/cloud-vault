"use client";

import { Button } from "@cloudvault/ui/components/button";
import { ChevronRightIcon } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { QueueJob } from "../lib/jobs";
import JobDetails from "./job-details";

export default function JobRow({
  job,
  colSpan,
  children,
}: {
  job: QueueJob;
  colSpan: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();

  return (
    <>
      <tr
        data-open={open || undefined}
        className="border-b border-border transition-colors duration-(--duration-fast) ease-out-quad hover:bg-muted/40 data-open:border-transparent data-open:bg-muted/40"
      >
        <td className="px-2 py-2 align-middle">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-expanded={open}
            aria-controls={detailsId}
            aria-label={open ? `Hide job ${job.id}` : `Show job ${job.id}`}
            onClick={() => setOpen((current) => !current)}
          >
            <ChevronRightIcon
              data-open={open || undefined}
              className="transition-transform duration-(--duration-fast) ease-out-quad data-open:rotate-90"
            />
          </Button>
        </td>
        {children}
      </tr>
      {open && (
        <tr id={detailsId} className="border-b border-border bg-muted/40">
          <td colSpan={colSpan} className="px-3 pt-1 pb-3 ps-12">
            <JobDetails job={job} />
          </td>
        </tr>
      )}
    </>
  );
}
