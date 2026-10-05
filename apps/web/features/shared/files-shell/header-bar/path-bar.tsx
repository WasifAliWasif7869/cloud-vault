import Link from "@/components/shared/link";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { useDocumentsSection } from "@/features/my-files/hooks/use-documents-section";
import { useFolderDropTarget } from "@/features/my-files/hooks/use-folder-drop-target";
import { useGetDocuments } from "@/features/my-files/hooks/use-get-documents";
import type { FolderTrail } from "@/features/shared/hooks/use-folder-destination";
import { ChevronRight, Home } from "lucide-react";
import { Route } from "next";
import { useRouter } from "next/navigation";
import { Fragment, PropsWithChildren } from "react";

export default function PathBar() {
  const { filters } = useDocumentFilters();
  const { basePath, isRecent, isTrashed } = useDocumentsSection();
  const canDrop = !isRecent && !isTrashed;
  const { data } = useGetDocuments();
  const breadcrumbs = data?.data.breadcrumbs || [];
  const folderId = filters.parentId;
  return (
    <div className="grow bg-accent py-1 px-2 flex gap-1 rounded-sm ring-border ring-1 items-center">
      <PathBarItem
        isActive={!folderId}
        href={basePath}
        folderId={null}
        canDrop={canDrop}
        uploadTrail={canDrop ? [] : undefined}
      >
        <Home />
        <span className="text-sm">Home</span>
      </PathBarItem>
      {breadcrumbs?.map((b, index) => {
        return (
          <Fragment key={b.id}>
            <ChevronRight className="size-3 text-muted-foreground shrink-0" />
            <PathBarItem
              isActive={b.id === folderId}
              href={`${basePath}/${b.id}` as Route}
              folderId={b.id}
              canDrop={canDrop}
              uploadTrail={
                canDrop ? breadcrumbs.slice(0, index + 1) : undefined
              }
            >
              {b.name}
            </PathBarItem>
          </Fragment>
        );
      })}
    </div>
  );
}

const PathBarItem = ({
  isActive,
  href,
  folderId,
  canDrop,
  uploadTrail,
  children,
}: PropsWithChildren<{
  isActive: boolean;
  href: Route;
  folderId: string | null;
  canDrop: boolean;
  uploadTrail: FolderTrail | undefined;
}>) => {
  const router = useRouter();
  const { isOver, dropHandlers } = useFolderDropTarget(
    { parentId: folderId, enabled: canDrop && !isActive, uploadTrail },
    () => router.push(href),
  );

  return (
    <Link
      data-drop-over={isOver || undefined}
      {...dropHandlers}
      className="flex [&>svg]:size-3 items-center gap-1 text-muted-foreground cursor-pointer hover:bg-accent py-0.5 px-1 rounded-md hover:text-foreground-strong data-active:text-foreground-strong data-active:pointer-events-none data-drop-over:bg-primary/30 data-drop-over:text-foreground-strong data-drop-over:ring-1 data-drop-over:ring-primary"
      variant="none"
      data-active={isActive}
      href={href}
    >
      {children}
    </Link>
  );
};
