import { TabsContent } from "@/components/ui/tabs";
import PlanSectionBody from "../plan/plan-section-body";
import PlanSectionHeader from "../plan/plan-section-header";

export default function PlanSection() {
  return (
    <TabsContent value="plan" className="flex flex-col gap-8">
      <PlanSectionHeader />
      <PlanSectionBody />
    </TabsContent>
  );
}
