import { useGetProfile } from "@/hooks/use-get-profile";

export const useSubscription = () => {
  const { data, isPending } = useGetProfile();

  return { subscription: data?.user.subscription, isPending };
};
