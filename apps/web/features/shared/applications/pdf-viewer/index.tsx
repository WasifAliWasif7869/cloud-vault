import { DocumentItem } from "../../types/documents";

export default function PdfViewer({ document }: { document: DocumentItem }) {
  return (
    <div className="grow flex flex-col">
      <object
        data={document.fileUri!}
        type="application/pdf"
        className="grow"
      >
        <div className="grow flex flex-col items-center justify-center gap-2 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            This PDF can&apos;t be previewed.
          </p>
          <a
            href={document.fileUri!}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-primary-text underline"
          >
            Open {document.name}
          </a>
        </div>
      </object>
    </div>
  );
}
