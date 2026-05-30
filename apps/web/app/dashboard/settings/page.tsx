import Settings from "@/features/settings";

export default function SettingsPage() {
  return (
    <div>
      <div className="section-wrapper">
        <h2 className="h2">Settings</h2>
        <span className="description">
          Profile, appearance, security, and your plan.
        </span>
        <Settings />
      </div>
    </div>
  );
}
