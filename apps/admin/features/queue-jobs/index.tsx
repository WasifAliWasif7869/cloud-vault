"use client";

import { Card } from "@cloudvault/ui/components/card";
import PageContainer from "@/components/shared/page-container";
import BackToQueues from "./components/back-to-queues";
import JobsPanel from "./components/jobs-panel";
import JobStateTabs from "./components/job-state-tabs";
import QueueHeader from "./components/queue-header";

export default function QueueJobs() {
  return (
    <PageContainer>
      <BackToQueues />
      <QueueHeader />
      <Card className="gap-0 py-0">
        <JobStateTabs />
        <JobsPanel />
      </Card>
    </PageContainer>
  );
}
