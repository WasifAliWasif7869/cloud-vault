import { loadWorker } from "@/workers/loader";
import type {
  Sheet,
  SpreadsheetFormat,
  SpreadsheetWorkerResponse,
} from "@/workers/spreadsheet.worker";

export const parseSpreadsheet = (
  buffer: ArrayBuffer,
  format: SpreadsheetFormat,
) =>
  new Promise<Sheet[]>((resolve, reject) => {
    const worker = loadWorker("spreadsheet");
    if (!worker) {
      reject(new Error("Spreadsheet worker is unavailable"));
      return;
    }

    worker.onmessage = (event: MessageEvent<SpreadsheetWorkerResponse>) => {
      worker.terminate();
      if (event.data.status === "error") reject(new Error(event.data.error));
      else resolve(event.data.sheets);
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message));
    };
    worker.postMessage({ buffer, format }, [buffer]);
  });
