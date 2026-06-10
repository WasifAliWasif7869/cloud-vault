import Link from "@/components/shared/link";
import { ROUTES } from "@/lib/routes";
import { ChevronRight, Home } from "lucide-react";
import { Route } from "next";

export default function BreadCrumbTrail() {
  return (
    <div className="grow bg-muted-background-hover py-1 px-2 flex gap-1 rounded-sm ring-border ring-1 items-center">
      {<BreadCrumbItem isActive={false} href={ROUTES.MY_FILES} />}
      <ChevronRight className="size-3 text-muted-foreground shrink-0" />
      {<BreadCrumbItem isActive={true} href={ROUTES.MY_FILES} />}
    </div>
  );
}

const BreadCrumbItem = ({
  isActive,
  href,
}: {
  isActive: boolean;
  href: Route;
}) => {
  return (
    <Link
      className="flex [&>svg]:size-3 items-center gap-1 text-muted-foreground cursor-pointer hover:bg-muted-background-hover py-0.5 px-1 rounded-md hover:text-foreground-lighter data-active:text-foreground-lighter data-active:pointer-events-none"
      variant="none"
      data-active={isActive}
      href={href}
    >
      <Home />
      <span className="text-sm">Home</span>
    </Link>
  );
};
