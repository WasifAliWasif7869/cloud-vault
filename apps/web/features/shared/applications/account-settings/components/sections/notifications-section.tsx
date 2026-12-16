import { TabsContent } from "@cloudvault/ui/components/tabs";
import NotificationsSectionBody from "../notifications/notifications-section-body";

export default function NotificationsSection() {
  return (
    <TabsContent value="notifications" className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h3>Notifications</h3>
        <p className="description">
          Choose how you hear about activity on your account. In-app
          notifications appear while CloudVault is open; emails go to your
          account address.
        </p>
      </div>
      <NotificationsSectionBody />
    </TabsContent>
  );
}
