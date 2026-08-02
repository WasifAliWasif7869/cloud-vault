import { HOME_SECTION_ID } from "../../lib/nav";
import WorkspaceMockup from "../mockup/workspace-mockup";
import Section from "../section";
import SectionHeading from "../section-heading";

export default function WorkspaceSection() {
  return (
    <Section id={HOME_SECTION_ID.WORKSPACE}>
      <SectionHeading
        centered
        eyebrow="The workspace"
        title="A desk, not a file list."
      >
        Open a photo, a clip or a track in its own window. Move them around,
        keep two side by side, and pick up where you left off. Your uploads keep
        running in the tray while you work.
      </SectionHeading>

      <div className="reveal mx-auto mt-14 max-w-5xl">
        <WorkspaceMockup />
      </div>
    </Section>
  );
}
