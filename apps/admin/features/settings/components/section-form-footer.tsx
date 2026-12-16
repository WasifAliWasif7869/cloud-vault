import type { SettingsSection } from "@cloudvault/settings";
import { CheckIcon } from "lucide-react";
import FormButton from "@/components/shared/form-button";
import SectionLastChange from "@/features/shared/components/section-last-change";
import ResetToDefaultButton from "./reset-to-default-button";

export default function SectionFormFooter({
  section,
}: {
  section: SettingsSection;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
      <SectionLastChange section={section} />
      <div className="flex items-center gap-2">
        <ResetToDefaultButton section={section} />
        <FormButton type="submit" variant="brand" size="sm">
          <CheckIcon />
          Save
        </FormButton>
      </div>
    </div>
  );
}
