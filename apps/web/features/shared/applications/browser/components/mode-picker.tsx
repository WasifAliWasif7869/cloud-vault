import { BROWSER_MODES } from "../lib/browser";
import ModeOptionCard from "./mode-option-card";

export default function ModePicker() {
  return (
    <div className="@container h-full overflow-y-auto p-6">
      <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center gap-6">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-foreground-strong">
            How do you want to browse?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a session type. You can switch by closing the window and
            opening it again.
          </p>
        </div>

        <div className="flex flex-col gap-3 @2xl:flex-row">
          {BROWSER_MODES.map((option) => (
            <ModeOptionCard key={option.mode} option={option} />
          ))}
        </div>
      </div>
    </div>
  );
}
