import {
  type ConnectorStatus,
  DRIVE_CONNECTOR_TYPE,
  findDriveConnector,
} from "../../../../db/models/connector.model.js";

export type DriveConnectorState = ConnectorStatus | "disconnected";

export const getDriveStatus = async ({ userId }: { userId: string }) => {
  const connector = await findDriveConnector(userId).lean();
  if (!connector) {
    return {
      connected: false,
      connectorId: null,
      name: null,
      type: DRIVE_CONNECTOR_TYPE,
      status: "disconnected" as DriveConnectorState,
      errorCode: null,
      errorMessage: null,
      requiresReauth: false,
      driveFolderId: null,
    };
  }

  return {
    connected: true,
    connectorId: connector._id.toString(),
    name: connector.name,
    type: connector.type,
    status: connector.status as DriveConnectorState,
    errorCode: connector.errorCode ?? null,
    errorMessage: connector.errorMessage ?? null,
    requiresReauth: connector.status === "error",
    driveFolderId: connector.driveRootFolderId ?? null,
  };
};
