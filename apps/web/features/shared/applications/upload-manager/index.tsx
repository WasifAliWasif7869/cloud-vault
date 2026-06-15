import { useFileStore } from "@/stores/use-file-store";
import React from "react";

export default function UploadManager() {
  const files = useFileStore((state) => state.files);
  console.log(files);
  return <div>UploadManager</div>;
}
