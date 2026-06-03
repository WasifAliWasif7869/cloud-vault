import IntegrationsTable from "@/features/integrations/components/integrations-table";

export default function IntegrationsPage() {
  return (
    <div className="section-wrapper">
      <h2 className="h2">Integrations</h2>
      <span className="description">
        Bring files from other clouds into Stash. We&apos;ll never modify
        content in connected sources
      </span>
      <IntegrationsTable />
    </div>
  );
}
