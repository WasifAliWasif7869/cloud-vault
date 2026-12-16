import { useParams } from "next/navigation";

export const useQueueName = () => {
  const params = useParams<{ queue: string }>();
  return params.queue;
};
