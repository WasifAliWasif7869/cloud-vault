import { QueryTabs } from "@/components/shared/query-tabs";
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Appearance from "./components/appearance";
import PlanBilling from "./components/plan-billing";
import Profile from "./components/profile";
import Security from "./components/security";

export default function Settings() {
  return (
    <QueryTabs defaultValue="profile" queryKey="section" className="gap-6">
      <div className="w-full border-b">
        <TabsList variant="line" className="justify-start">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="plan-billing">Plan & billing</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="profile">
        <Profile />
      </TabsContent>
      <TabsContent value="appearance">
        <Appearance />
      </TabsContent>
      <TabsContent value="security">
        <Security />
      </TabsContent>
      <TabsContent value="plan-billing">
        <PlanBilling />
      </TabsContent>
    </QueryTabs>
  );
}
