/// <reference types="wicg-file-system-access" />
import UploadIcon from "@/components/icons/upload-icon";
import { Button } from "@/components/ui/button";
import { HashWorkerPayload, HashWorkerResponse } from "@/workers/hash.worker";
import { loadWorker } from "@/workers/loader";
import { useRef, useState } from "react";

interface SelectedFile {
  jobId: string;
  file: File;
  hash?: string;
  progress?: number;
  status: "progress" | "complete" | "error";
  fileHandler: FileSystemFileHandle;
}
export default function UploadFilesButton() {
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const workersPool = useRef<Worker[]>([]);
  const handleClick = async () => {
    const handlers = await window.showOpenFilePicker({ multiple: true });
    const initialState = await Promise.all(
      handlers.map(async (handle) => {
        const file = await handle.getFile();
        const initialItemPayload: SelectedFile = {
          file,
          fileHandler: handle,
          jobId: crypto.randomUUID(),
          status: "progress",
          progress: 0,
        };
        return initialItemPayload;
      }),
    );
    setFiles(initialState);
    const poolSize = navigator.hardwareConcurrency || 2;
    if (workersPool.current.length === 0) {
      for (let i = 0; i < poolSize; i++) {
        const worker = loadWorker("hash");
        if (worker) {
          worker.onmessage = (event: MessageEvent<HashWorkerResponse>) => {
            const data = event.data;
            const { jobId, status } = data;
            switch (status) {
              case "error": {
                console.error("something went wrong: ", data.error);
                break;
              }
              case "progress": {
                const { progress } = data;
                setFiles((prev) => {
                  return prev.map((p) =>
                    p.jobId === jobId ? { ...p, progress } : p,
                  );
                });
                break;
              }
              case "complete": {
                const { hash } = data;
                setFiles((prev) => {
                  return prev.map((p) =>
                    p.jobId === jobId ? { ...p, hash, status } : p,
                  );
                });
                break;
              }
            }
          };
          workersPool.current.push(worker);
        }
      }
    }

    for (let i = 0; i < initialState.length; i++) {
      const currentWorker = workersPool.current[i % workersPool.current.length];

      currentWorker.postMessage(initialState[i]);
    }
  };
  console.log(files);
  return (
    <Button size="sm" variant="ghost" onClick={handleClick}>
      <UploadIcon />
      <span>Upload</span>
      <div className="flex flex-col gap-4">
        {files.map((f) => {
          return (
            <div key={f.jobId} className="flex flex-col gap-1">
              <span>name: {f.file.name}</span>
              <span>size: {f.file.size}</span>
              <span>progress: {f.progress}</span>
              <span>{f.hash && <span>Hash: {f.hash}</span>}</span>
            </div>
          );
        })}
      </div>
    </Button>
  );
}
