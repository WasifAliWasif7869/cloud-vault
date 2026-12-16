"use client";

import { useEffect } from "react";
import { SERVICE_WORKER_URL } from "@/lib/constants";

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register(SERVICE_WORKER_URL, { scope: "/", updateViaCache: "none" })
      .catch((error) =>
        console.error("Service worker registration failed:", error),
      );
  }, []);

  return null;
}
