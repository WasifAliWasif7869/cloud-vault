"use client";

import { useEffect } from "react";
import { BACKEND_URL, FARO_COLLECTOR_URL } from "@/lib/constants";

const BACKEND_URL_PATTERN = new RegExp(
  `^${BACKEND_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
);

export default function FaroInstrumentation() {
  useEffect(() => {
    if (!FARO_COLLECTOR_URL) return;
    void Promise.all([
      import("@grafana/faro-web-sdk"),
      import("@grafana/faro-web-tracing"),
    ]).then(
      ([
        { faro, getWebInstrumentations, initializeFaro },
        { TracingInstrumentation },
      ]) => {
        if (faro.api) return;
        initializeFaro({
          url: FARO_COLLECTOR_URL,
          app: { name: "admin", environment: process.env.NODE_ENV },
          instrumentations: [
            ...getWebInstrumentations(),
            new TracingInstrumentation({
              instrumentationOptions: {
                propagateTraceHeaderCorsUrls: [BACKEND_URL_PATTERN],
              },
            }),
          ],
        });
      },
    );
  }, []);

  return null;
}
