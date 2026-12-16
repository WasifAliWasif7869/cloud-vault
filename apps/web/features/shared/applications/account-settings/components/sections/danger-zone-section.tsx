import { TabsContent } from "@cloudvault/ui/components/tabs";
import DeleteAccountCard from "../danger-zone/delete-account-card";

export default function DangerZoneSection() {
  return (
    <TabsContent value="danger-zone" className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h3>Danger Zone</h3>
        <p className="description">
          Actions here are permanent and can&apos;t be undone.
        </p>
      </div>
      <DeleteAccountCard />
    </TabsContent>
  );
}
