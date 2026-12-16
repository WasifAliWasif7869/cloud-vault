"use client";

import { formatNumber } from "@/lib/format";
import { useUsers } from "../hooks/use-users";

export default function UsersCount() {
  const { data } = useUsers();

  if (!data) return "Everyone with a CloudVault account.";

  return `${formatNumber(data.total)} ${data.total === 1 ? "account matches" : "accounts match"} these filters.`;
}
