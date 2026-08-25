"use client";

import IngestionTimeline from "./components/ingestion-timeline";
import LargestFiles from "./components/largest-files";
import StorageComposition from "./components/storage-composition";
import StorageGrowth from "./components/storage-growth";
import SummaryTiles from "./components/summary-tiles";
import VaultInsights from "./components/vault-insights";

export default function Analytics() {
  return (
    <div className="grow overflow-y-auto p-4">
      <div className="mx-auto flex max-w-7xl flex-col gap-3">
        <SummaryTiles />
        <div className="grid gap-3 lg:grid-cols-2">
          <IngestionTimeline />
          <StorageGrowth />
        </div>
        <VaultInsights />
        <div className="grid items-start gap-3 lg:grid-cols-2">
          <StorageComposition />
          <LargestFiles />
        </div>
      </div>
    </div>
  );
}
