import React from "react";
import { useGetDriveFiles } from "../hook/use-get-drive-documents";

export default function DriveFiles() {
  const { data } = useGetDriveFiles();
  return <div>DriveFiles</div>;
}
