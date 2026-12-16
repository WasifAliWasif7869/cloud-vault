import { useAdminSession } from "@/hooks/use-admin-session";
import { useUserId } from "./use-user-id";

export const useIsSelf = () => {
  const userId = useUserId();
  const { data } = useAdminSession();
  return data?.user.id === userId;
};
