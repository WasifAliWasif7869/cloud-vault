import Papa from "papaparse";
import { read, utils } from "xlsx";

export type SpreadsheetFormat = "csv" | "workbook";

export interface Sheet {
  name: string;
  rows: string[][];
}

export type SpreadsheetWorkerResponse =
  { status: "complete"; sheets: Sheet[] } | { status: "error"; error: string };

const parseCsv = (buffer: ArrayBuffer): Sheet[] => {
  const { data } = Papa.parse<string[]>(new TextDecoder().decode(buffer), {
    skipEmptyLines: true,
  });
  return [{ name: "Sheet1", rows: data }];
};

const parseWorkbook = (buffer: ArrayBuffer): Sheet[] => {
  const workbook = read(buffer, { type: "array", dense: true });
  return workbook.SheetNames.map((name) => ({
    name,
    rows: utils.sheet_to_json<string[]>(workbook.Sheets[name]!, {
      header: 1,
      raw: false,
      defval: "",
      blankrows: false,
    }),
  }));
};

self.onmessage = function (
  event: MessageEvent<{ buffer: ArrayBuffer; format: SpreadsheetFormat }>,
) {
  const { buffer, format } = event.data;

  try {
    const sheets = format === "csv" ? parseCsv(buffer) : parseWorkbook(buffer);
    self.postMessage({ status: "complete", sheets });
  } catch (error) {
    self.postMessage({
      status: "error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
