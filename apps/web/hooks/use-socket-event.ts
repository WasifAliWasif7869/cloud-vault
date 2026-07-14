import { useSocket } from "@/providers/socket-provider";
import { useEffect, useEffectEvent } from "react";

type Callback = (...a: unknown[]) => void;

export const useSocketEvent = (eventName: string, callback: Callback) => {
  const socket = useSocket();
  const onEvent = useEffectEvent(callback);

  useEffect(() => {
    if (!socket) return;
    socket.on(eventName, onEvent);
    return () => {
      socket.off(eventName, onEvent);
    };
  }, [socket, eventName]);
};
