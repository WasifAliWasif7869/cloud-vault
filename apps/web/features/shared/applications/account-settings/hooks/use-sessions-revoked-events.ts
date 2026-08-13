import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { produce } from "immer";
import type { GetSessionsApiResponse } from "./use-get-sessions";

export interface SessionsRevokedPayload {
  sessionIds: string[];
}

export const useSessionsRevokedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("sessions-revoked", async (event) => {
    const { sessionIds } = event as SessionsRevokedPayload;
    const revokedIds = new Set(sessionIds);

    queryClient.setQueryData<GetSessionsApiResponse>(
      ["profile", "sessions"],
      (response) =>
        response &&
        produce(response, (draft) => {
          draft.sessions = draft.sessions.filter(
            (session) => !revokedIds.has(session.sessionId),
          );
        }),
    );

    await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
  });
};
