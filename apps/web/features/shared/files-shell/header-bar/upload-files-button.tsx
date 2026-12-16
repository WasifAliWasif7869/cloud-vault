"use client";

import UploadIcon from "@/components/icons/upload-icon";
import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { apiEvents } from "@/features/shared/applications/upload-manager/lib/apis";
import { useQueryClient } from "@tanstack/react-query";
import { useDocumentTarget } from "@/features/shared/hooks/use-document-target";
import { useCurrentFolderTrail } from "@/features/shared/hooks/use-folder-destination";
import {
  isFileDrag,
  openUploadReviewFromPicker,
} from "@/features/shared/common/upload-review-modal/lib/open-upload-review";
import { useGetProfile } from "@/hooks/use-get-profile";
import { useUploadReview } from "@/stores/use-upload-review";

const UploadReviewModal = dynamic(
  () => import("@/features/shared/common/upload-review-modal"),
  { ssr: false },
);

export default function UploadFilesButton() {
  const queryClient = useQueryClient();
  const { isReady } = useDocumentTarget();
  const currentTrail = useCurrentFolderTrail();
  const request = useUploadReview((state) => state.request);
  const { data: profile } = useGetProfile();

  useEffect(() => {
    const invalidateDocumentsList = () => {
      queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    };
    apiEvents.addEventListener("document-uploaded", invalidateDocumentsList);
    return () => {
      apiEvents.removeEventListener(
        "document-uploaded",
        invalidateDocumentsList,
      );
    };
  }, [queryClient]);

  useEffect(() => {
    const blockStrayFileDrop = (event: DragEvent) => {
      if (event.defaultPrevented || !event.dataTransfer) return;
      if (!isFileDrag(event.dataTransfer)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "none";
    };
    window.addEventListener("dragover", blockStrayFileDrop);
    window.addEventListener("drop", blockStrayFileDrop);
    return () => {
      window.removeEventListener("dragover", blockStrayFileDrop);
      window.removeEventListener("drop", blockStrayFileDrop);
    };
  }, []);

  return (
    <>
      <Hint
        label={
          isReady
            ? "Upload files from your computer, or drop them on a folder"
            : "Pick a Drive account first"
        }
      >
        <span className="inline-flex">
          <Button
            size="sm"
            variant="ghost"
            disabled={!isReady}
            onClick={() =>
              void openUploadReviewFromPicker(
                currentTrail,
                profile?.user.limits.maxFileBytes,
              )
            }
          >
            <UploadIcon data-icon="inline-start" />
            <span>Upload</span>
          </Button>
        </span>
      </Hint>
      {request ? <UploadReviewModal request={request} /> : null}
    </>
  );
}
