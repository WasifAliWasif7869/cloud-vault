import type { PlanId } from "@cloudvault/settings";

export type UserRole = "user" | "admin";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  profileImage: string | null;
  role: UserRole;
  provider: "password" | "google";
  plan: { id: PlanId; name: string; status: string | null };
  suspendedAt: string | null;
  suspendedReason: string | null;
  createdAt: string | null;
}

export interface PaginatedResponse extends BaseApiResponse {
  total: number;
  page: number;
  pageSize: number;
}
