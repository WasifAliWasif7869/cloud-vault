import { HOME_SECTION_ID } from "../../lib/nav";
import Section from "../section";
import SectionHeading from "../section-heading";
import FilesFeatureGrid from "./files-feature-grid";

export default function FilesSection() {
  return (
    <Section id={HOME_SECTION_ID.FEATURES}>
      <SectionHeading
        centered
        eyebrow="Your files"
        title="Everything you'd expect, nothing you wouldn't."
      >
        Folders, renames, trash, sharing, previews. The ordinary things, done
        carefully.
      </SectionHeading>

      <FilesFeatureGrid />
    </Section>
  );
}
