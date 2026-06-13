export const loadWorker = (name: "hash") => {
  let worker;
  try {
    switch (name) {
      case "hash":
        worker = new Worker(new URL(`./hash.worker.ts`, import.meta.url));
    }

    return worker;
  } catch (error) {
    console.error("Failed to load Worker: ", error);
    return null;
  }
};
