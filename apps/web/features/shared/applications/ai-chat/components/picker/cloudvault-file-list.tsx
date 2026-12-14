"use client";

import PickerBreadcrumbs from "@/features/shared/applications/browser/components/files/picker-breadcrumbs";
import PickerEmpty from "@/features/shared/applications/browser/components/files/picker-empty";
import PickerRow from "@/features/shared/applications/browser/components/files/picker-row";
import { useCloudVaultFiles } from "@/features/shared/applications/browser/hooks/use-cloudvault-files";
import { matchesAccept } from "@/features/shared/applications/browser/lib/files";
import { DocumentIcon } from "@/features/shared/common/documents/components";
import { formatBytes } from "@/lib/format";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { CloudIcon, Loader2Icon } from "lucide-react";
import { useState } from "react";
import { CLOUDVAULT_ACCEPT } from "../../lib/chat";

export default function CloudVaultFileList() {
  const [parentId, setParentId] = useState<string | null>(null);
  const { data, isPending, isError } = useCloudVaultFiles(parentId);
  const selection = useAiChatStore((state) => state.pickerSelection);
  const toggle = useAiChatStore((state) => state.togglePickerSelection);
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
          <PickerEmpty icon={<Loader2Icon className="animate-spin" />}>
            Loading your files…
          </PickerEmpty>
        ) : isError ? (
          <PickerEmpty icon={<CloudIcon />}>
            Your CloudVault files couldn&apos;t be loaded.
          </PickerEmpty>
        ) : documents.length === 0 ? (
          <PickerEmpty icon={<CloudIcon />}>This folder is empty.</PickerEmpty>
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
              const readable = matchesAccept(
                CLOUDVAULT_ACCEPT,
                doc.name,
                doc.mimeType,
              );
              return (
                <PickerRow
                  key={key}
                  icon={icon}
                  name={doc.name}
                  meta={
                    readable
                      ? formatBytes(doc.size)
                      : "The AI can't read this file type"
                  }
                  selected={selection.has(key)}
                  disabled={!readable}
                  onActivate={() =>
                    toggle({
                      key,
                      source: "cloudvault",
                      name: doc.name,
                      size: doc.size,
                      mimeType: doc.mimeType,
                      documentId: doc.documentId,
                    })
                  }
                />
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
