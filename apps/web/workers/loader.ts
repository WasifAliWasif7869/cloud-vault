export const loadWorker = (name: "hash" | "spreadsheet") => {
  let worker;
  try {
    switch (name) {
      case "hash":
        worker = new Worker(new URL(`./hash.worker.ts`, import.meta.url));
        break;
      case "spreadsheet":
        worker = new Worker(
          new URL(`./spreadsheet.worker.ts`, import.meta.url),
        );
    }

    return worker;
  } catch (error) {
    console.error("Failed to load Worker: ", error);
    return null;
  }
};
