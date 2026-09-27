import { ROUTES } from "@/lib/routes";
import { usePathname } from "next/navigation";

const SECTION_ROUTES = [
  ROUTES.MY_FILES,
  ROUTES.GOOGLE_DRIVE,
  ROUTES.TRASHED,
  ROUTES.RECENT,
] as const;

export const useDocumentsSection = () => {
  const pathname = usePathname();
  const basePath =
    SECTION_ROUTES.find((route) => pathname.startsWith(route)) ??
    ROUTES.MY_FILES;

  return {
    basePath,
    isDrive: basePath === ROUTES.GOOGLE_DRIVE,
    isTrashed: basePath === ROUTES.TRASHED,
    isRecent: basePath === ROUTES.RECENT,
  };
};
