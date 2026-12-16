import { useQueues } from "./use-queues";

export const useQueue = (name: string) => {
  const query = useQueues();
  return { ...query, queue: query.data?.find((queue) => queue.name === name) };
};
