"use client";

import { BACKEND_URL } from "@/lib/constants";
import React from "react";
import { io, Socket } from "socket.io-client";

const SocketContext = React.createContext<Socket | null>(null);

export const useSocket = () => React.useContext(SocketContext);

export default function SocketProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [socket] = React.useState<Socket>(() =>
    io(BACKEND_URL, {
      withCredentials: true,
      autoConnect: false,
    }),
  );

  React.useEffect(() => {
    socket.connect();
    return () => {
      socket.disconnect();
    };
  }, [socket]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}
