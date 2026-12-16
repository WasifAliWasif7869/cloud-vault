import { QueryTabs } from "@/components/shared/query-tabs";
import { buttonVariants } from "@cloudvault/ui/components/button";
import { TabsList, TabsTrigger } from "@cloudvault/ui/components/tabs";
import { ACTIVITY_CATEGORIES } from "../lib/activity";

export default function Header() {
  return (
    <div className="section-header gap-2">
      <QueryTabs defaultValue="all" queryKey="category">
        <TabsList className="flex gap-1">
          {ACTIVITY_CATEGORIES.map((category) => (
            <TabsTrigger
              key={category.value}
              value={category.value}
              className={buttonVariants({
                variant: "active-primary",
                size: "sm",
              })}
            >
              {category.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </QueryTabs>
    </div>
  );
}
