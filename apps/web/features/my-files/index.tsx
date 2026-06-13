"use client";

import { QueryTabs } from "@/components/shared/query-tabs";
import { Button, buttonVariants } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function MyFiles() {
  return (
    <section className="section-container">
      <div className="section-header bg-muted-background-hover">
        <QueryTabs defaultValue="all-files">
          <TabsList className="flex gap-1">
            <TabsTrigger
              value="all-files"
              className={buttonVariants({
                variant: "active-primary",
                size: "sm",
              })}
            >
              All sources
            </TabsTrigger>
            <TabsTrigger
              value="local"
              className={buttonVariants({
                variant: "active-primary",
                size: "sm",
              })}
            >
              Local
            </TabsTrigger>
            <TabsTrigger
              value="googleDrive"
              className={buttonVariants({
                variant: "active-primary",
                size: "sm",
              })}
            >
              Google Drive
            </TabsTrigger>
          </TabsList>
        </QueryTabs>
      </div>
    </section>
  );
}
