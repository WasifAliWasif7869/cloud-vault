import FloatingWindow, {
  FloatingWindowContent,
  FloatingWindowHeader,
} from "@/components/shared/floating-window";
import { Upload } from "lucide-react";
import React from "react";

export default function UploadManager() {
  return (
    <div>
      UploadManager
      <FloatingWindow>
        <FloatingWindowHeader>
          <Upload /> <span>Upload Manager</span>
        </FloatingWindowHeader>
        <FloatingWindowContent>Content will go here</FloatingWindowContent>
      </FloatingWindow>
    </div>
  );
}
