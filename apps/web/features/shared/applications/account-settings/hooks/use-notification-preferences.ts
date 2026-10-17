import { get, patch } from "@/lib/axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { produce } from "immer";

export type NotificationChannel = "email" | "inApp";

export interface NotificationChannelState {
  enabled: boolean;
  required: boolean;
}

export interface NotificationEventSetting {
  id: string;
  title: string;
  description: string;
  channels: Record<NotificationChannel, NotificationChannelState>;
}

export interface NotificationCategorySetting {
  id: string;
  title: string;
  description: string;
  events: NotificationEventSetting[];
}

export interface NotificationPreferencesApiResponse extends BaseApiResponse {
  categories: NotificationCategorySetting[];
}

export interface UpdateNotificationPreferencePayload {
  event: string;
  channel: NotificationChannel;
  enabled: boolean;
}

export const NOTIFICATION_PREFERENCES_QUERY_KEY = ["profile", "notifications"];

export const useNotificationPreferences = () => {
  return useQuery({
    queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY,
    queryFn: async () => {
      const response = await get<NotificationPreferencesApiResponse>(
        "/profile/notifications",
      );
      return response.data;
    },
  });
};

export const useUpdateNotificationPreference = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateNotificationPreferencePayload) =>
      patch<NotificationPreferencesApiResponse>(
        "/profile/notifications",
        payload,
      ),
    onMutate: async ({ event, channel, enabled }) => {
      await queryClient.cancelQueries({
        queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY,
      });
      const previous =
        queryClient.getQueryData<NotificationPreferencesApiResponse>(
          NOTIFICATION_PREFERENCES_QUERY_KEY,
        );
      queryClient.setQueryData<NotificationPreferencesApiResponse>(
        NOTIFICATION_PREFERENCES_QUERY_KEY,
        (response) =>
          response &&
          produce(response, (draft) => {
            for (const category of draft.categories) {
              const setting = category.events.find((item) => item.id === event);
              if (setting) setting.channels[channel].enabled = enabled;
            }
          }),
      );
      return { previous };
    },
    // Rollback lives in onSettled so the global mutation onError toast still shows the error.
    onSettled: (response, error, _payload, context) => {
      if (error) {
        queryClient.setQueryData(
          NOTIFICATION_PREFERENCES_QUERY_KEY,
          context?.previous,
        );
        return;
      }
      if (response) {
        queryClient.setQueryData(
          NOTIFICATION_PREFERENCES_QUERY_KEY,
          response.data,
        );
      }
    },
  });
};
