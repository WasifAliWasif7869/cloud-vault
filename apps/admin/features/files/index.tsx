"use client";

import { Card } from "@cloudvault/ui/components/card";
import {
  TabsContent,
  TabsList,
} from "@cloudvault/ui/components/tabs";
import PageContainer from "@/components/shared/page-container";
import SegmentedTabsTrigger from "@/components/shared/segmented-tabs-trigger";
import PageHeader from "@/components/shared/page-header";
import { QueryTabs } from "@/components/shared/query-tabs";
import FailedFilesPanel from "./components/failed-files-panel";
import LargestFilesPanel from "./components/largest-files-panel";
import { FILE_TABS } from "./lib/files";

export default function Files() {
  return (
    <PageContainer>
      <PageHeader
        title="Files"
        description="Uploads that failed processing, and the biggest files in storage."
      />
      <QueryTabs defaultValue="failed" className="gap-3">
        <TabsList>
          {FILE_TABS.map((tab) => (
            <SegmentedTabsTrigger
              key={tab.value}
              value={tab.value}
            >
              {tab.label}
            </SegmentedTabsTrigger>
          ))}
        </TabsList>
        <Card className="gap-0 py-0">
          <TabsContent value="failed">
            <FailedFilesPanel />
          </TabsContent>
          <TabsContent value="largest">
            <LargestFilesPanel />
          </TabsContent>
        </Card>
      </QueryTabs>
    </PageContainer>
  );
}
