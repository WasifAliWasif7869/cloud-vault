import { FILE_FEATURES } from "../../lib/features";
import FeatureCard from "../feature-card";

export default function FilesFeatureGrid() {
  return (
    <div className="reveal mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {FILE_FEATURES.map((feature) => (
        <FeatureCard
          key={feature.title}
          icon={feature.icon}
          tone={feature.tone}
          title={feature.title}
        >
          {feature.body}
        </FeatureCard>
      ))}
    </div>
  );
}
