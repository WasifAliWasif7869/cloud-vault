import { getPublicSettings } from "@/lib/public-settings";
import { HOME_SECTION_ID } from "../../lib/nav";
import Section from "../section";
import SectionHeading from "../section-heading";
import DriveMockup from "./drive-mockup";
import DrivePoints from "./drive-points";

export default async function DriveSection() {
  const { features } = await getPublicSettings();
  if (!features.googleDrive) return null;

  return (
    <Section id={HOME_SECTION_ID.DRIVE}>
      <SectionHeading
        eyebrow="Google Drive"
        title="Your Drive, without the second tab."
      >
        Connect once and your Drive folders sit beside your CloudVault files —
        same grid, same search, same shortcuts.
      </SectionHeading>

      <div className="mt-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <DrivePoints />
        <DriveMockup />
      </div>
    </Section>
  );
}
