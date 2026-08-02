import Link from "@/components/shared/link";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { useDocumentsSection } from "@/features/my-files/hooks/use-documents-section";
import { useGetDocuments } from "@/features/my-files/hooks/use-get-documents";
import { ChevronRight, Home } from "lucide-react";
import { Route } from "next";
import { Fragment, PropsWithChildren } from "react";

export default function BreadCrumbTrail() {
  const { filters } = useDocumentFilters();
  const { basePath } = useDocumentsSection();
  const { data } = useGetDocuments();
  const breadcrumbs = data?.data.breadcrumbs || [];
  const folderId = filters.parentId;
  return (
    <div className="grow bg-accent py-1 px-2 flex gap-1 rounded-sm ring-border ring-1 items-center">
      <BreadCrumbItem isActive={!folderId} href={basePath}>
        <Home />
        <span className="text-sm">Home</span>
      </BreadCrumbItem>
      {breadcrumbs?.map((b) => {
        return (
          <Fragment key={b.id}>
            <ChevronRight className="size-3 text-muted-foreground shrink-0" />
            <BreadCrumbItem
              isActive={b.id === folderId}
              href={`${basePath}/${b.id}` as Route}
            >
              {b.name}
            </BreadCrumbItem>
          </Fragment>
        );
      })}
    </div>
  );
}

const BreadCrumbItem = ({
  isActive,
  href,
  children,
}: PropsWithChildren<{
  isActive: boolean;
  href: Route;
}>) => {
  return (
    <Link
      className="flex [&>svg]:size-3 items-center gap-1 text-muted-foreground cursor-pointer hover:bg-accent py-0.5 px-1 rounded-md hover:text-foreground-strong data-active:text-foreground-strong data-active:pointer-events-none"
      variant="none"
      data-active={isActive}
      href={href}
    >
      {children}
    </Link>
  );
};
