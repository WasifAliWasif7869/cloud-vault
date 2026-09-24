import { QueryTabs } from "@/components/shared/query-tabs";
import SettingsContent from "./components/settings-content";
import SettingsSidebar from "./components/settings-sidebar";

export default function AccountSettings() {
  return (
    <QueryTabs
      queryKey="settings"
      defaultValue="profile"
      orientation="vertical"
      className="min-h-0 flex-1 gap-0"
    >
      <SettingsSidebar />
      <SettingsContent />
    </QueryTabs>
  );
}
