"use client";

import { DocumentIcon } from "@/features/shared/common/documents/components";
import { formatBytes } from "@/lib/format";
import { Cloud, Loader2 } from "lucide-react";
import { useState } from "react";
import { useCloudVaultFiles } from "../../hooks/use-cloudvault-files";
import { matchesAccept } from "../../lib/files";
import AddToHomeButton from "./add-to-home-button";
import PickerBreadcrumbs from "./picker-breadcrumbs";
import PickerEmpty from "./picker-empty";
import PickerRow from "./picker-row";
import { useFilePicker } from "./picker-context";

export default function CloudVaultPanel() {
  const [parentId, setParentId] = useState<string | null>(null);
  const { data, isPending, isError } = useCloudVaultFiles(parentId);
  const { choosing, accept, selected, toggle } = useFilePicker();
  const documents = (data?.files ?? []).filter((doc) => !doc.trashed);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PickerBreadcrumbs
        crumbs={[
          { label: "CloudVault", id: "" },
          ...(data?.breadcrumbs ?? []).map((crumb) => ({
            label: crumb.name,
            id: crumb.id,
          })),
        ]}
        onNavigate={(id) => setParentId(id || null)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border bg-surface-1 p-1">
        {isPending ? (
          <PickerEmpty icon={<Loader2 className="animate-spin" />}>
            Loading your files…
          </PickerEmpty>
        ) : isError ? (
          <PickerEmpty icon={<Cloud />}>
            Your CloudVault files couldn&apos;t be loaded.
          </PickerEmpty>
        ) : documents.length === 0 ? (
          <PickerEmpty icon={<Cloud />}>This folder is empty.</PickerEmpty>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {documents.map((doc) => {
              const key = `cloudvault:${doc.documentId}`;
              const icon = <DocumentIcon document={doc} className="size-8" />;
              if (doc.type === "folder") {
                return (
                  <PickerRow
                    key={key}
                    icon={icon}
                    name={doc.name}
                    meta={`${doc.childCount ?? 0} items`}
                    onActivate={() => setParentId(doc.documentId)}
                  />
                );
              }
              return (
                <PickerRow
                  key={key}
                  icon={icon}
                  name={doc.name}
                  meta={
                    choosing && !matchesAccept(accept, doc.name, doc.mimeType)
                      ? "This page doesn't accept this file type"
                      : formatBytes(doc.size)
                  }
                  selected={selected.has(key)}
                  disabled={
                    choosing && !matchesAccept(accept, doc.name, doc.mimeType)
                  }
                  onActivate={
                    choosing
                      ? () =>
                          toggle({
                            kind: "cloudvault",
                            key,
                            documentId: doc.documentId,
                            name: doc.name,
                          })
                      : undefined
                  }
                >
                  {!choosing && (
                    <AddToHomeButton
                      documentId={doc.documentId}
                      name={doc.name}
                    />
                  )}
                </PickerRow>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
