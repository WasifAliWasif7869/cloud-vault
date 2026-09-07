import { AppError } from "./app-error.ts";
import { config } from "./config.ts";
import { Session } from "./session.ts";

/**
 * Owns the session lifecycle: one per user, capped, and reaped when nobody is
 * attached. Sessions are keyed by owner so a second request from the same user
 * reuses their browser instead of starting a new one.
 */
class SessionManager {
  sessions: Map<string, Session>;
  byOwner: Map<string, string>;
  usedIndexes: Set<number>;
  reaper: NodeJS.Timeout | null;

  constructor() {
    this.sessions = new Map();
    this.byOwner = new Map();
    this.usedIndexes = new Set();
    this.reaper = null;
  }

  start() {
    this.reaper = setInterval(() => {
      for (const session of [...this.sessions.values()]) {
        if (session.idleMs > config.session.idleMs) {
          console.info("reaping idle session", { session: session.id, idleMs: session.idleMs });
          void this.destroy(session.id);
        }
      }
    }, 30_000);
    this.reaper.unref?.();
  }

  #nextIndex() {
    for (let index = 0; index < config.session.max; index++) {
      if (!this.usedIndexes.has(index)) return index;
    }
    return null;
  }

  async create(ownerId: string) {
    const existing = this.byOwner.get(ownerId);
    if (existing) {
      const session = this.sessions.get(existing);
      if (session && !session.closing) {
        session.touch();
        return session;
      }
    }

    const index = this.#nextIndex();
    if (index === null) throw new AppError(503, "Session limit reached");

    this.usedIndexes.add(index);
    const session = new Session({ index, ownerId });
    this.sessions.set(session.id, session);
    this.byOwner.set(ownerId, session.id);

    try {
      await session.start();
    } catch (error) {
      await this.destroy(session.id);
      throw error;
    }

    return session;
  }

  get(sessionId: string) {
    return this.sessions.get(sessionId) ?? null;
  }

  /** Sessions are addressed by id, but only ever by the user who owns them. */
  getOwned(sessionId: string, ownerId: string) {
    const session = this.get(sessionId);
    if (!session || session.ownerId !== ownerId) return null;
    return session;
  }

  findByToken(token: string | null) {
    if (!token) return null;
    for (const session of this.sessions.values()) {
      if (session.hasInputToken(token)) return session;
    }
    return null;
  }

  async destroy(sessionId: string) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    this.sessions.delete(sessionId);
    if (this.byOwner.get(session.ownerId) === sessionId) this.byOwner.delete(session.ownerId);
    this.usedIndexes.delete(session.index);

    await session
      .close()
      .catch((error: Error) => console.error("session close failed", { session: sessionId, error: error.message }));
  }

  async destroyAll() {
    await Promise.all([...this.sessions.keys()].map((id) => this.destroy(id)));
  }

  stats() {
    return {
      active: this.sessions.size,
      max: config.session.max,
      sessions: [...this.sessions.values()].map((session) => ({
        id: session.id,
        owner: session.ownerId,
        display: session.display.name,
        tabs: session.browser?.tabs.length ?? 0,
        clients: session.sockets.size,
        idleMs: session.idleMs,
        uptimeMs: Date.now() - session.createdAt,
      })),
    };
  }
}

export const sessionManager = new SessionManager();
