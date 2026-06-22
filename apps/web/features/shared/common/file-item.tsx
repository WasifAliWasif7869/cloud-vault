import { DocumentItem } from "../types/documents";
import mime from "mime-types";

export default function FileItem({ document }: { document: DocumentItem }) {
  //   console.log(document);
  const ext = mime.extension(document.mimeType);

  console.log(mime.lookup(document.name));
  //   console.log(ext);
  return <div className="flex flex-col items-center">FileItem</div>;
}
