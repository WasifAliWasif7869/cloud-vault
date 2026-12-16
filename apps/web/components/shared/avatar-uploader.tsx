"use client";

import { useEffect, useMemo } from "react";
import { useDropzone, type Accept, type FileRejection } from "react-dropzone";
import { toast } from "sonner";

import { Image } from "@cloudvault/ui/components/image";
import { Button } from "@cloudvault/ui/components/button";
import { cn } from "@/lib/utils";
import { MAX_SIMPLE_FILES_SIZE } from "@/lib/constants";

const DEFAULT_ACCEPT: Accept = {
  "image/jpeg": [],
  "image/png": [],
  "image/gif": [],
};

export type AvatarUploaderValue = File | string | null | undefined;

interface AvatarUploaderProps {
  value?: AvatarUploaderValue;
  onChange: (file: File | null) => void;
  fallback: string;
  accept?: Accept;
  maxSizeBytes?: number;
  description?: string;
  buttonLabel?: string;
  className?: string;
}

export default function AvatarUploader({
  value,
  onChange,
  fallback,
  accept = DEFAULT_ACCEPT,
  maxSizeBytes = MAX_SIMPLE_FILES_SIZE,
  description = "JPG, JEPG, PNG or GIF. Max 4 MB.",
  buttonLabel = "Upload or Change",
  className,
}: AvatarUploaderProps) {
  const previewUrl = useMemo(() => {
    if (typeof value === "string") return value;
    if (value instanceof File) return URL.createObjectURL(value);
    return undefined;
  }, [value]);

  useEffect(() => {
    if (value instanceof File && previewUrl) {
      return () => URL.revokeObjectURL(previewUrl);
    }
  }, [value, previewUrl]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept,
    maxSize: maxSizeBytes,
    multiple: false,
    onDrop: (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) {
        const code = fileRejections[0]?.errors[0]?.code;
        if (code === "file-too-large") {
          const mb = Math.round(maxSizeBytes / (1024 * 1024));
          toast.error(`File must be ${mb} MB or less.`);
        } else if (code === "file-invalid-type") {
          toast.error("Unsupported file type.");
        } else {
          toast.error(
            fileRejections[0]?.errors[0]?.message ?? "Upload failed.",
          );
        }
        return;
      }
      const file = acceptedFiles[0];
      if (file) onChange(file);
    },
  });

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <div
        {...getRootProps()}
        aria-label="Upload avatar"
        className={cn(
          "group relative size-16 shrink-0 cursor-pointer overflow-hidden rounded-full outline-none transition",
          "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-full after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten",
          "focus-visible:ring-3 focus-visible:ring-ring/50",
          isDragActive && "ring-3 ring-ring/60",
        )}
      >
        <input {...getInputProps()} />
        {previewUrl ? (
          <Image src={previewUrl} alt="" sizes="64px" className="object-cover">
            <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold">
              {fallback}
            </span>
          </Image>
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold">
            {fallback}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          {description} Drop an image on the avatar to upload.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={open}
        >
          {buttonLabel}
        </Button>
      </div>
    </div>
  );
}
