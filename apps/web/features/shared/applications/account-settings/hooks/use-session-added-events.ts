import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { produce } from "immer";
import { compareSessions } from "../lib/sessions";
import type { GetSessionsApiResponse, UserSession } from "./use-get-sessions";

export interface SessionAddedPayload {
  session: UserSession;
}

export const useSessionAddedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("session-added", (event) => {
    const { session } = event as SessionAddedPayload;

    queryClient.setQueryData<GetSessionsApiResponse>(
      ["profile", "sessions"],
      (response) =>
        response &&
        produce(response, (draft) => {
          const exists = draft.sessions.some(
            (item) => item.sessionId === session.sessionId,
          );
          if (exists) return;

          draft.sessions.push({ ...session, isCurrentSession: false });
          draft.sessions.sort(compareSessions);
        }),
    );
  });
};
