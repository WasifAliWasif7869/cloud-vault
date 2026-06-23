import { QueryTabs } from "@/components/shared/query-tabs";
import { buttonVariants } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDocumentFilters } from "../hooks/use-documents-filters";

export default function Header() {
  const [, setFilters] = useDocumentFilters();
  return (
    <div className="section-header">
      <QueryTabs
        defaultValue="all"
        queryKey="source"
        onChange={() => {
          setFilters({ parentId: null });
        }}
      >
        <TabsList className="flex gap-1">
          <TabsTrigger
            value="all"
            className={buttonVariants({
              variant: "active-primary",
              size: "sm",
            })}
          >
            All sources
          </TabsTrigger>
          <TabsTrigger
            value="local"
            className={buttonVariants({
              variant: "active-primary",
              size: "sm",
            })}
          >
            Local
          </TabsTrigger>
          <TabsTrigger
            value="drive"
            className={buttonVariants({
              variant: "active-primary",
              size: "sm",
            })}
          >
            Google Drive
          </TabsTrigger>
        </TabsList>
      </QueryTabs>
    </div>
  );
}
