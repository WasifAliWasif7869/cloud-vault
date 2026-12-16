import { TabsContent } from "@cloudvault/ui/components/tabs";
import DevicesSectionBody from "../devices/devices-section-body";

export default function DevicesSection() {
  return (
    <TabsContent value="devices" className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h3>Devices</h3>
        <p className="description">
          Devices currently signed in to your account. Sign out any you
          don&apos;t recognize.
        </p>
      </div>
      <DevicesSectionBody />
    </TabsContent>
  );
}
