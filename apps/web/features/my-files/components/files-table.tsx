import React from "react";
import { useGetDocuments } from "../hooks/use-get-documents";
import Loader from "@/components/shared/loader";
import DocumentItem from "@/features/shared/common/document-item";

export default function FilesTable() {
  const { data, isPending } = useGetDocuments();
  const files = data?.data.files;
  if (isPending) {
    return (
      <div className="flex items-center justify-center grow">
        <Loader />
      </div>
    );
  }
  return (
    <div className="p-2 grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))]">
      {files?.map((doc) => {
        return <DocumentItem document={doc} key={doc._id} />;
      })}
    </div>
  );
}
