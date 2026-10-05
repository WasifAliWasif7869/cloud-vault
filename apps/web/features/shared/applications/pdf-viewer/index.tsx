"use client";

import { PDFViewer } from "@embedpdf/react-pdf-viewer";
import { useMemo } from "react";
import { DocumentItem } from "../../types/documents";
import { createViewerConfig } from "./lib/viewer-config";

export default function PdfViewer({ document }: { document: DocumentItem }) {
  const url = document.fileUri!;
  const name = document.name;
  const config = useMemo(() => createViewerConfig({ url, name }), [url, name]);

  return (
    <div className="flex min-h-0 grow flex-col">
      <PDFViewer key={url} config={config} className="min-h-0 grow" />
    </div>
  );
}
