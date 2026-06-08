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
  errorMessage?: string | null;
}

interface ApiIntegrationData {
  syncActive: boolean;
  errorMessage: string | null;
  lastSyncAt: string | null;
}

interface ListUserIntegrationsApiResponse extends BaseApiResponse {
  integrations: Partial<Record<IntegrationId, ApiIntegrationData>>;
}

interface StaticIntegrationConfig {
  integrationId: IntegrationId;
  label: string;
  needAuth: boolean;
  available: boolean;
}

const STATIC_INTEGRATIONS: StaticIntegrationConfig[] = [
  {
    integrationId: "GoogleDrive",
    label: "Google Drive",
    needAuth: true,
    available: true,
  },
  {
    integrationId: "Dropbox",
    label: "Dropbox",
    needAuth: true,
    available: false,
  },
  {
    integrationId: "OneDrive",
    label: "OneDrive",
    needAuth: true,
    available: false,
  },
  {
    integrationId: "iCloudDrive",
    label: "iCloud Drive",
    needAuth: true,
    available: false,
  },
  {
    integrationId: "AmazonS3",
    label: "Amazon S3",
    needAuth: true,
    available: false,
  },
  {
    integrationId: "Notion",
    label: "Notion",
    needAuth: true,
    available: false,
  },
];

function deriveIntegration(
  config: StaticIntegrationConfig,
  apiData: ApiIntegrationData | undefined,
): Integration {
  let status: IntegrationStatus;

  if (!config.available) {
    status = INTEGRATION_STATUSES.COMING_SOON;
  } else if (!apiData) {
    status = INTEGRATION_STATUSES.FUNCTIONAL;
  } else if (apiData.syncActive) {
    status = INTEGRATION_STATUSES.CONNECTED;
  } else {
    status = INTEGRATION_STATUSES.ERROR;
  }

  return {
    integrationId: config.integrationId,
    label: config.label,
    needAuth: config.needAuth,
    status,
    errorMessage: apiData?.errorMessage,
  };
}

export const useListUserIntegrations = () => {
  return useQuery({
    queryKey: ["integrations", "list-user-integrations"],
    queryFn: async () => {
      const response = await get<ListUserIntegrationsApiResponse>(
        "/integrations/list-user-integrations",
      );
      const { integrations } = response.data;
      return STATIC_INTEGRATIONS.map((config) =>
        deriveIntegration(config, integrations[config.integrationId]),
      );
    },
  });
};
