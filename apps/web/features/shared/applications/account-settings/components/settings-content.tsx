import DangerZoneSection from "./sections/danger-zone-section";
import DevicesSection from "./sections/devices-section";
import NotificationsSection from "./sections/notifications-section";
import PlanSection from "./sections/plan-section";
import ProfileSection from "./sections/profile-section";
import SecuritySection from "./sections/security-section";

export default function SettingsContent() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-6">
      <ProfileSection />
      <PlanSection />
      <SecuritySection />
      <DevicesSection />
      <NotificationsSection />
      <DangerZoneSection />
    </div>
  );
}
