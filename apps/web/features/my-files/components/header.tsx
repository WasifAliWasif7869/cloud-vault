import { QueryTabs } from "@/components/shared/query-tabs";
import { buttonVariants } from "@cloudvault/ui/components/button";
import { TabsList, TabsTrigger } from "@cloudvault/ui/components/tabs";
import ConnectorTabs from "@/features/google-drive/components/header/connector-tabs";

export default function Header() {
  return (
    <div className="section-header gap-2">
      <QueryTabs defaultValue="all" queryKey="source">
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
            value="uploaded"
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
      <ConnectorTabs />
    </div>
  );
}
