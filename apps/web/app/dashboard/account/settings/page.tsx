import Settings from "@/features/settings";
import { Suspense } from "react";

export default function SettingsPage() {
  return (
    <div>
      <div className="section-wrapper">
        <h2 className="h2">Settings</h2>
        <span className="description">
          Profile, appearance, security, and your plan.
        </span>
        <Suspense>
          <Settings />
        </Suspense>
      </div>
    </div>
  );
}
