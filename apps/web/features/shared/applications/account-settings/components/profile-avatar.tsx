"use client";

import { useFloatingWindowContext } from "@/components/shared/floating-window";
import { Image } from "@cloudvault/ui/components/image";
import Loader from "@/components/shared/loader";
import { Avatar, AvatarFallback, AvatarImage } from "@cloudvault/ui/components/avatar";
import { Button } from "@cloudvault/ui/components/button";
import { useUpdateProfile } from "../hooks/use-update-profile";
import { useGetProfile } from "@/hooks/use-get-profile";
import { MAX_SIMPLE_FILES_SIZE } from "@/lib/constants";
import { getInitials } from "@/lib/string";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Check, Trash2, Upload, X } from "lucide-react";
import {
  ChangeEvent,
  startTransition,
  useEffect,
  useMemo,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { toast } from "sonner";
import Hint from "@/components/shared/hint";

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export default function ProfileAvatar() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { data } = useGetProfile();
  const { mutate, isPending } = useUpdateProfile();
  const { focused } = useFloatingWindowContext();
  const user = data?.user;
  const initials = getInitials(user?.name);

  const previewUrl = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : null),
    [selectedFile],
  );

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const previewedImage = previewUrl ?? user?.profileImage;

  function closePreview() {
    startTransition(() => {
      setSelectedFile(null);
      setIsPreviewOpen(false);
    });
  }

  useHotkey("Escape", closePreview, { enabled: isPreviewOpen && focused });

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Image must be a JPEG, PNG, WebP or GIF.");
      return;
    }
    if (file.size > MAX_SIMPLE_FILES_SIZE) {
      const mb = Math.round(MAX_SIMPLE_FILES_SIZE / (1024 * 1024));
      toast.error(`Image must be ${mb} MB or less.`);
      return;
    }
    setSelectedFile(file);
  }

  function handleSave() {
    if (!selectedFile) return;
    mutate({ profileImage: selectedFile }, { onSuccess: closePreview });
  }

  function handleRemove() {
    mutate({ profileImage: "" }, { onSuccess: closePreview });
  }

  return (
    <div className="flex items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={handleFileChange}
      />

      {isPreviewOpen ? (
        <div className="size-16 shrink-0 rounded-full bg-muted" aria-hidden />
      ) : (
        <ViewTransition name="profile-photo" default="none" share="auto">
          <button
            type="button"
            onClick={() => startTransition(() => setIsPreviewOpen(true))}
            aria-label="Preview profile picture"
            className="shrink-0 cursor-pointer rounded-full"
          >
            <Avatar size="lg" className="size-16">
              <AvatarImage src={user?.profileImage} sizes="64px" />
              <AvatarFallback className="text-lg font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </button>
        </ViewTransition>
      )}

      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-medium">Profile photo</p>
        <p className="description">
          Click the photo to preview, change or remove it.
        </p>
      </div>

      {isPreviewOpen && (
        <div
          onClick={closePreview}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-overlay p-6"
        >
          <Hint label="Close preview">
            <Button
              variant="ghost"
              size="icon-lg"
              onClick={closePreview}
              aria-label="Close preview"
              className="absolute top-4 right-4"
            >
              <X />
            </Button>
          </Hint>

          <div onClick={(event) => event.stopPropagation()}>
            <ViewTransition name="profile-photo" default="none" share="auto">
              <div className="relative size-64 overflow-hidden rounded-full ring-1 ring-border">
                {previewedImage ? (
                  <Image
                    src={previewedImage}
                    alt=""
                    sizes="256px"
                    className="object-cover"
                  >
                    <span className="absolute inset-0 flex items-center justify-center bg-muted text-5xl font-semibold">
                      {initials}
                    </span>
                  </Image>
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center bg-muted text-5xl font-semibold">
                    {initials}
                  </span>
                )}
              </div>
            </ViewTransition>
          </div>

          <div
            onClick={(event) => event.stopPropagation()}
            className="flex items-center gap-2"
          >
            {selectedFile ? (
              <>
                <Button
                  variant="secondary"
                  disabled={isPending}
                  onClick={() => setSelectedFile(null)}
                >
                  <X />
                  Cancel
                </Button>
                <Button
                  variant="brand"
                  disabled={isPending}
                  onClick={handleSave}
                >
                  {isPending ? <Loader /> : <Check />}
                  Save photo
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="brand"
                  disabled={isPending}
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload />
                  Upload new
                </Button>
                {user?.profileImage && (
                  <Button
                    variant="destructive"
                    disabled={isPending}
                    onClick={handleRemove}
                  >
                    {isPending ? <Loader /> : <Trash2 />}
                    Remove photo
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// TODO: Read and understand the code
