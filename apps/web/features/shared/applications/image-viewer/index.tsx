import React from "react";
import { DocumentItem } from "../../types/documents";
import { Image } from "@/components/shared/image";
// import ImageTools from "./components/image-tools";

export default function ImageViewer({ document }: { document: DocumentItem }) {
  return (
    <div className="grow flex min-h-0 items-center justify-center overflow-hidden">
      {/* <ImageTools /> */}
      <Image
        src={document.fileUri!}
        alt={document.name}
        unoptimized
        className="object-center object-contain w-full h-full static!"
      />
    </div>
  );
}
