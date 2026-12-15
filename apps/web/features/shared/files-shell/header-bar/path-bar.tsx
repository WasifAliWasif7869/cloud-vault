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
    <nav
      aria-label="Folder path"
      className="grow min-w-0 overflow-hidden bg-accent py-1 px-2 flex gap-1 rounded-sm ring-border ring-1 items-center"
    >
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
              title={b.name}
              isActive={b.id === folderId}
              href={`${basePath}/${b.id}` as Route}
              folderId={b.id}
              canDrop={canDrop}
              uploadTrail={
                canDrop ? breadcrumbs.slice(0, index + 1) : undefined
              }
            >
              <span className="truncate">{b.name}</span>
            </PathBarItem>
          </Fragment>
        );
      })}
    </nav>
  );
}

const PathBarItem = ({
  title,
  isActive,
  href,
  folderId,
  canDrop,
  uploadTrail,
  children,
}: PropsWithChildren<{
  title?: string;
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
      title={title}
      aria-current={isActive ? "page" : undefined}
      className="flex min-w-0 max-w-40 first:shrink-0 data-active:shrink-0 [&>svg]:size-3 [&>svg]:shrink-0 items-center gap-1 text-muted-foreground cursor-pointer hover:bg-accent py-0.5 px-1 rounded-md hover:text-foreground-strong data-active:text-foreground-strong data-active:pointer-events-none data-drop-over:bg-primary/30 data-drop-over:text-foreground-strong data-drop-over:ring-1 data-drop-over:ring-primary"
      variant="none"
      data-active={isActive || undefined}
      href={href}
    >
      {children}
    </Link>
  );
};
