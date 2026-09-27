"use client";

import EmptyState from "@/components/shared/empty-state";
import Loader from "@/components/shared/loader";
import { FileTextIcon } from "lucide-react";
import { PropsWithChildren } from "react";
import { useMarkdownSource } from "../hooks/use-markdown-source";
import { useMarkdownEditor } from "../lib/markdown-editor-context";
import MarkdownEditorRoot from "./markdown-editor-root";

export default function MarkdownDocument({ children }: PropsWithChildren) {
  const { document } = useMarkdownEditor();
  const { data, isPending, isError } = useMarkdownSource(document!);

  if (isPending) return <Loader size="lg" />;

  if (isError) {
    return (
      <EmptyState
        className="grow p-8"
        tone="destructive"
        icon={<FileTextIcon />}
        title={`Couldn't open ${document!.name}`}
      />
    );
  }

  return <MarkdownEditorRoot markdown={data}>{children}</MarkdownEditorRoot>;
}
