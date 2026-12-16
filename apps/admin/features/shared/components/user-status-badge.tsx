import { Badge } from "@cloudvault/ui/components/badge";
import type { AdminUser } from "../types/admin";

export default function UserStatusBadge({ user }: { user: AdminUser }) {
  return user.suspendedAt ? (
    <Badge variant="destructive">Suspended</Badge>
  ) : (
    <Badge variant="success">Active</Badge>
  );
}
