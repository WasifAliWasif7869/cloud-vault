import { DocumentIcon } from "../../common/documents/components";
import { DocumentItem } from "../../types/documents";

export default function AudioPlayer({ document }: { document: DocumentItem }) {
  return (
    <div className="grow flex flex-col items-center justify-center gap-6 p-8">
      <DocumentIcon document={document} className="size-24" />
      <p className="text-sm text-foreground-strong text-center">
        {document.name}
      </p>
      <audio
        controls
        autoPlay
        src={document.fileUri!}
        className="w-full max-w-md"
      >
        Your browser does not support the audio element.
      </audio>
    </div>
  );
}
