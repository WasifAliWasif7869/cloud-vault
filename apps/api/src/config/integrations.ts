export const INTEGRATION_STATUES = {
  FUNCTIONAL: "functional",
  CONNECTED: "connected",
  COMING_SOON: "soon",
  ERROR: "error",
};

const SUPPORTED_INTEGRATIONS = [
  {
    integrationId: "GoogleDrive",
    label: "Google Drive",
    status: INTEGRATION_STATUES.FUNCTIONAL,
    needAuth: true,
  },
] as const;

export const getAllIntegrationsList = () => {
  return JSON.parse(JSON.stringify(SUPPORTED_INTEGRATIONS)) as typeof SUPPORTED_INTEGRATIONS;
};

export const getIntegrationIds = () => {
  return SUPPORTED_INTEGRATIONS.map((i) => i.integrationId);
};

export const getAuthIntegrationIds = () => {
  return SUPPORTED_INTEGRATIONS.flatMap((i) => (i.needAuth ? i.integrationId : []));
};
