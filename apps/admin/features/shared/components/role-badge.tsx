import { Badge } from "@cloudvault/ui/components/badge";
import { ShieldIcon } from "lucide-react";
import type { UserRole } from "../types/admin";

export default function RoleBadge({ role }: { role: UserRole }) {
  if (role !== "admin") {
    return <span className="text-muted-foreground">User</span>;
  }

  return (
    <Badge variant="default">
      <ShieldIcon data-icon="inline-start" />
      Admin
    </Badge>
  );
}
