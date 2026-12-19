import { register } from "node:module";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-proto";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { ParentBasedSampler, type Sampler, SamplingDecision } from "@opentelemetry/sdk-trace";
import { createAddHookMessageChannel } from "import-in-the-middle";
import { config } from "./config/index.js";

const UNTRACED_ROOT_SPANS = /^startStalledCheckTimer /;

const rootSampler: Sampler = {
  shouldSample: (_context, _traceId, spanName) => ({
    decision: UNTRACED_ROOT_SPANS.test(spanName) ? SamplingDecision.NOT_RECORD : SamplingDecision.RECORD_AND_SAMPLED,
  }),
  toString: () => "CloudVaultRootSampler",
};

if (config.otlpEndpoint) {
  const { registerOptions, waitForAllMessagesAcknowledged } = createAddHookMessageChannel();
  register("@opentelemetry/instrumentation/hook.mjs", import.meta.url, registerOptions);

  const sdk = new NodeSDK({
    serviceName: config.serviceName,
    sampler: new ParentBasedSampler({ root: rootSampler }),
    traceExporter: new OTLPTraceExporter({ url: `${config.otlpEndpoint}/v1/traces` }),
    instrumentations: [
      getNodeAutoInstrumentations({
        "@opentelemetry/instrumentation-fs": { enabled: false },
        "@opentelemetry/instrumentation-dns": { enabled: false },
        "@opentelemetry/instrumentation-net": { enabled: false },
        "@opentelemetry/instrumentation-router": { enabled: false },
        "@opentelemetry/instrumentation-http": {
          ignoreIncomingRequestHook: (req) => req.url === "/" || req.url === "/metrics",
        },
      }),
    ],
  });
  sdk.start();
  await waitForAllMessagesAcknowledged();

  const shutdown = () => void sdk.shutdown();
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}
