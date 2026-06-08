/// <reference types="wicg-file-system-access" />
"use client";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";

type JobState = {
  file: File;
  progress: number;
  hash?: string;
};

export default function MyFiles() {
  const workerRef = useRef<Worker | null>(null);
  // Mirror of jobs used inside the worker message handler to avoid stale closures
  const jobsRef = useRef<Map<string, JobState>>(new Map());
  const [jobs, setJobs] = useState<Map<string, JobState>>(new Map());

  // Legitimate effect: syncing with a non-React system (Web Worker) with cleanup
  useEffect(() => {
    const worker = new Worker(
      new URL("../../workers/hash.worker.ts", import.meta.url),
    );

    worker.onmessage = (event: MessageEvent) => {
      const { type, jobId, progress, hash } = event.data;
      const current = jobsRef.current.get(jobId);
      if (!current) return;

      if (type === "progress") {
        const updated = new Map(jobsRef.current).set(jobId, {
          ...current,
          progress,
        });
        jobsRef.current = updated;
        setJobs(new Map(updated));
      } else if (type === "complete") {
        const updated = new Map(jobsRef.current).set(jobId, {
          ...current,
          progress: 100,
          hash,
        });
        jobsRef.current = updated;
        setJobs(new Map(updated));

        const allDone =
          updated.size > 0 &&
          [...updated.values()].every((j) => j.hash !== undefined);

        if (allDone) {
          console.log(
            [...updated.values()].map((j) => ({ file: j.file, hash: j.hash })),
          );
        }
      }
    };

    workerRef.current = worker;
    return () => worker.terminate();
  }, []);

  const handleUpload = async () => {
    const handles = await window.showOpenFilePicker({ multiple: true });

    const fresh = new Map<string, JobState>();
    for (const handle of handles) {
      const file = await handle.getFile();
      const jobId = crypto.randomUUID();
      fresh.set(jobId, { file, progress: 0 });
      workerRef.current?.postMessage({ fileHandle: handle, jobId });
    }

    jobsRef.current = fresh;
    setJobs(new Map(fresh));
  };

  return (
    <div className="space-y-6 p-4">
      <Button className="w-fit" onClick={handleUpload}>
        Upload Files
      </Button>

      {jobs.size > 0 && (
        <ul className="space-y-4">
          {[...jobs.entries()].map(([jobId, { file, progress, hash }]) => (
            <li key={jobId} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="max-w-sm truncate font-medium">
                  {file.name}
                </span>
                <span className="ml-4 shrink-0 text-muted-foreground">
                  {hash ? "Done" : `${Math.round(progress)}%`}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
