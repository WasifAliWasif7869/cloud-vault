import { getPublicSettings } from "@/lib/public-settings";
import { getFileFeatures } from "../../lib/features";
import FeatureCard from "../feature-card";

export default async function FilesFeatureGrid() {
  const { features } = await getPublicSettings();

  return (
    <div className="reveal mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {getFileFeatures(features).map((feature) => (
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
