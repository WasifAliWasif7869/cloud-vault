import React from "react";
import { DocumentItem } from "../../types/documents";
import { Image } from "@/components/shared/image";
// import ImageTools from "./components/image-tools";

export default function ImageViewer({ document }: { document: DocumentItem }) {
  console.log(document);
  return (
    <div className="grow flex items-center justify-center">
      {/* <ImageTools /> */}
      <Image
        src={document.fileUri!}
        alt={document.name}
        unoptimized
        className="object-center object-none w-full h-full static!"
      />
    </div>
  );
}
