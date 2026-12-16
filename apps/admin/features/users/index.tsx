"use client";

import { Card } from "@cloudvault/ui/components/card";
import PageContainer from "@/components/shared/page-container";
import PageHeader from "@/components/shared/page-header";
import UsersCount from "./components/users-count";
import UsersPanel from "./components/users-panel";
import UsersToolbar from "./components/users-toolbar";

export default function Users() {
  return (
    <PageContainer>
      <PageHeader title="Users" description={<UsersCount />} />
      <Card className="gap-0 py-0">
        <UsersToolbar />
        <UsersPanel />
      </Card>
    </PageContainer>
  );
}
