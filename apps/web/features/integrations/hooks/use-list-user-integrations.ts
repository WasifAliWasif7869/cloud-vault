import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export type IntegrationId =
  | "GoogleDrive"
  | "Dropbox"
  | "OneDrive"
  | "iCloudDrive"
  | "AmazonS3"
  | "Notion";

export const INTEGRATION_STATUSES = {
  FUNCTIONAL: "functional",
  CONNECTED: "connected",
  COMING_SOON: "soon",
  ERROR: "error",
} as const;

export type IntegrationStatus =
  (typeof INTEGRATION_STATUSES)[keyof typeof INTEGRATION_STATUSES];

export interface Integration {
  integrationId: IntegrationId;
  label: string;
  status: IntegrationStatus;
  needAuth: boolean;
}

export interface ListUserIntegrationsApiResponse extends BaseApiResponse {
  result: Integration[];
}

export const useListUserIntegrations = () => {
  return useQuery({
    queryKey: ["integrations", "list-user-integrations"],
    queryFn: async () => {
      const response = await get<ListUserIntegrationsApiResponse>(
        "/integrations/list-user-integrations",
      );
      return response.data;
    },
  });
};
