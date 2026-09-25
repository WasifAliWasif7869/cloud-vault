"use client";

import { formatRelativeTime } from "@/lib/date";
import { formatBytes } from "@/lib/format";
import { FolderOpen, Loader2 } from "lucide-react";
import { useState } from "react";
import { useBrowserHome } from "../../hooks/use-browser-home";
import { homeBreadcrumbs, matchesAccept } from "../../lib/files";
import HomeFileIcon from "./home-file-icon";
import PickerBreadcrumbs from "./picker-breadcrumbs";
import PickerEmpty from "./picker-empty";
import PickerRow from "./picker-row";
import { useFilePicker } from "./picker-context";
import SaveToCloudVaultButton from "./save-to-cloudvault-button";

export default function HomePanel() {
  const [path, setPath] = useState("Downloads");
  const { data, isPending, isError } = useBrowserHome(path);
  const { choosing, accept, selected, toggle } = useFilePicker();
  const entries = data?.entries ?? [];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PickerBreadcrumbs
        crumbs={homeBreadcrumbs(path).map(({ label, path }) => ({
          label,
          id: path,
        }))}
        onNavigate={setPath}
      />
      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border bg-surface-1 p-1">
        {isPending ? (
          <PickerEmpty icon={<Loader2 className="animate-spin" />}>
            Loading files…
          </PickerEmpty>
        ) : isError ? (
          <PickerEmpty icon={<FolderOpen />}>
            This folder couldn&apos;t be opened.
          </PickerEmpty>
        ) : entries.length === 0 ? (
          <PickerEmpty icon={<FolderOpen />}>
            Nothing here yet. Files you download in the browser land in
            Downloads.
          </PickerEmpty>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {entries.map((entry) => {
              const key = `home:${entry.path}`;
              if (entry.kind === "folder") {
                return (
                  <PickerRow
                    key={key}
                    icon={<HomeFileIcon name={entry.name} folder />}
                    name={entry.name}
                    meta="Folder"
                    onActivate={() => setPath(entry.path)}
                  />
                );
              }
              return (
                <PickerRow
                  key={key}
                  icon={<HomeFileIcon name={entry.name} />}
                  name={entry.name}
                  meta={
                    choosing && !matchesAccept(accept, entry.name)
                      ? "This page doesn't accept this file type"
                      : `${formatBytes(entry.size)} · ${formatRelativeTime(entry.modifiedAt)}`
                  }
                  selected={selected.has(key)}
                  disabled={choosing && !matchesAccept(accept, entry.name)}
                  onActivate={
                    choosing
                      ? () =>
                          toggle({
                            kind: "home",
                            key,
                            path: entry.path,
                            name: entry.name,
                          })
                      : undefined
                  }
                >
                  <SaveToCloudVaultButton path={entry.path} name={entry.name} />
                </PickerRow>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
