import { randomUUID } from "node:crypto";
import Docker from "dockerode";
import { config } from "../../config/index.js";
import { AppError } from "../../lib/app-error.js";
import { logger } from "../../lib/logger.js";

const docker = new Docker();

const MANAGED_LABEL = "cloudvault.rbi";
const PROFILE_LABEL = "cloudvault.rbi.profile";
const PROFILE_MOUNT = "/profile";

interface ManagedContainer {
  userId: string;
  slot: number;
  containerId: string;
  workerUrl: string;
  inputUrl: string;
  createdAt: number;
  lastActiveAt: number;
}

const containers = new Map<string, ManagedContainer>();
const usedSlots = new Set<number>();

let reaper: NodeJS.Timeout | null = null;

const claimSlot = (): number | null => {
  for (let slot = 0; slot < config.rbi.maxContainers; slot++) {
    if (!usedSlots.has(slot)) {
      usedSlots.add(slot);
      return slot;
    }
  }
  return null;
};

interface SlotPorts {
  signalPort: number;
  mediaMin: number;
  mediaMax: number;
}

const portsForSlot = (slot: number): SlotPorts => {
  const mediaMin = config.rbi.mediaPortMin + slot * config.rbi.mediaPortsPerContainer;
  return {
    signalPort: config.rbi.signalPortMin + slot,
    mediaMin,
    mediaMax: mediaMin + config.rbi.mediaPortsPerContainer - 1,
  };
};

const profileVolumeName = (userId: string) => `cloudvault-rbi-profile-${userId.replace(/[^a-zA-Z0-9_.-]/g, "-")}`;

const ensureProfileVolume = async (userId: string): Promise<string> => {
  const name = profileVolumeName(userId);
  await docker.createVolume({ Name: name, Labels: { [PROFILE_LABEL]: userId } });
  return name;
};

const healthy = async (workerUrl: string): Promise<boolean> => {
  try {
    const response = await fetch(`${workerUrl}/health`, { signal: AbortSignal.timeout(2000) });
    return response.ok;
  } catch {
    return false;
  }
};

const waitForHealth = async (workerUrl: string): Promise<void> => {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (await healthy(workerUrl)) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw AppError.internal("The isolated browser worker did not become ready");
};

const startContainer = async (userId: string, slot: number): Promise<ManagedContainer> => {
  const { signalPort, mediaMin, mediaMax } = portsForSlot(slot);
  const profileVolume = await ensureProfileVolume(userId);

  const exposedPorts: Docker.ContainerCreateOptions["ExposedPorts"] = { "4200/tcp": {} };
  const portBindings: NonNullable<Docker.ContainerCreateOptions["HostConfig"]>["PortBindings"] = {
    "4200/tcp": [{ HostIp: config.rbi.publishHost, HostPort: String(signalPort) }],
  };
  for (let port = mediaMin; port <= mediaMax; port++) {
    for (const proto of ["udp", "tcp"] as const) {
      exposedPorts[`${port}/${proto}`] = {};
      portBindings[`${port}/${proto}`] = [{ HostIp: config.rbi.publishHost, HostPort: String(port) }];
    }
  }

  const container = await docker.createContainer({
    Image: config.rbi.workerImage,
    name: `rbi-${slot}-${randomUUID().slice(0, 8)}`,
    Labels: { [MANAGED_LABEL]: userId },
    Env: [
      "PORT=4200",
      "RBI_MAX_SESSIONS=1",
      `RBI_WORKER_SECRET=${config.rbi.workerSecret}`,
      `RBI_ALLOWED_ORIGINS=${config.allowedOrigins.join(",")}`,
      `MEDIASOUP_ANNOUNCED_IP=${config.rbi.announcedIp}`,
      `MEDIASOUP_CLIENT_MIN_PORT=${mediaMin}`,
      `MEDIASOUP_CLIENT_MAX_PORT=${mediaMax}`,
      `RBI_PROFILE_ROOT=${PROFILE_MOUNT}`,
      `RBI_BROWSER_CHANNEL=${config.rbi.browserChannel}`,
      `RBI_MAX_RESTORED_TABS=${config.rbi.maxRestoredTabs}`,
      `RBI_MAX_IMPORT_BYTES=${config.rbi.maxImportBytes}`,
    ],
    ExposedPorts: exposedPorts,
    HostConfig: {
      Init: true,
      ShmSize: 1024 * 1024 * 1024,
      AutoRemove: true,
      PortBindings: portBindings,
      Binds: [`${profileVolume}:${PROFILE_MOUNT}`],
    },
  });

  await container.start();

  const now = Date.now();
  const managed: ManagedContainer = {
    userId,
    slot,
    containerId: container.id,
    workerUrl: `http://${config.rbi.workerReachHost}:${signalPort}`,
    inputUrl:
      config.rbi.publicInputUrl?.replace("{port}", String(signalPort)) ??
      `ws://${config.rbi.announcedIp}:${signalPort}/input`,
    createdAt: now,
    lastActiveAt: now,
  };

  try {
    await waitForHealth(managed.workerUrl);
  } catch (error) {
    await container.stop().catch(() => {});
    throw error;
  }

  return managed;
};

export const acquireContainer = async (userId: string): Promise<ManagedContainer> => {
  const existing = containers.get(userId);
  if (existing) {
    existing.lastActiveAt = Date.now();
    return existing;
  }

  const slot = claimSlot();
  if (slot === null) throw new AppError(503, "All browser sessions are in use, please try again shortly");

  let managed: ManagedContainer;
  try {
    managed = await startContainer(userId, slot);
  } catch (error) {
    usedSlots.delete(slot);
    throw error;
  }

  containers.set(userId, managed);
  return managed;
};

export const getContainer = (userId: string): ManagedContainer | null => containers.get(userId) ?? null;

const stopContainer = async (managed: ManagedContainer): Promise<void> => {
  containers.delete(managed.userId);
  usedSlots.delete(managed.slot);
  await docker
    .getContainer(managed.containerId)
    .stop({ t: 20 })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      if (!/304|404|no such container/i.test(message)) {
        logger.error({ container: managed.containerId, error: message }, "RBI: failed to stop container");
      }
    });
};

export const releaseContainer = async (userId: string): Promise<void> => {
  const managed = containers.get(userId);
  if (managed) await stopContainer(managed);
};

const clientsConnected = async (workerUrl: string): Promise<number | null> => {
  try {
    const response = await fetch(`${workerUrl}/health`, { signal: AbortSignal.timeout(2000) });
    if (!response.ok) return null;
    const body = (await response.json()) as { sessions?: { clients?: number }[] };
    return (body.sessions ?? []).reduce((total, session) => total + (session.clients ?? 0), 0);
  } catch {
    return null;
  }
};

const sweepIdle = async (): Promise<void> => {
  const now = Date.now();
  for (const managed of [...containers.values()]) {
    const clients = await clientsConnected(managed.workerUrl);

    if (clients === null) {
      if (now - managed.createdAt > config.rbi.idleTimeoutMs) await stopContainer(managed);
      continue;
    }

    if (clients > 0) {
      managed.lastActiveAt = now;
      continue;
    }

    if (now - managed.lastActiveAt > config.rbi.idleTimeoutMs) {
      logger.info({ userId: managed.userId, container: managed.containerId }, "RBI: reaping idle container");
      await stopContainer(managed);
    }
  }
};

const reapOrphans = async (): Promise<void> => {
  try {
    const found = await docker.listContainers({
      all: true,
      filters: { label: [MANAGED_LABEL] },
    });
    await Promise.all(
      found.map((info) =>
        docker
          .getContainer(info.Id)
          .remove({ force: true })
          .catch(() => {}),
      ),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error({ error: message }, "RBI: failed to reap orphan containers");
  }
};

export const startContainerManager = async (): Promise<void> => {
  await reapOrphans();
  reaper = setInterval(() => {
    void sweepIdle();
  }, 30_000);
  reaper.unref?.();
};

export const stopAllContainers = async (): Promise<void> => {
  if (reaper) {
    clearInterval(reaper);
    reaper = null;
  }
  await Promise.all([...containers.values()].map((managed) => stopContainer(managed)));
};
