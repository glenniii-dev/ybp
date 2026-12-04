import type { PondStore } from "./local-data";

/** Public read URL. Writes go through the server so the edit key stays off the page. */
export const BOARD_URL = "https://j.jstash.app/mTcIWNXoNexzDgsVhiFLUQ";
export const BOARD_BACKUP_URL =
  "https://raw.githubusercontent.com/glenniii-dev/ybp/main/data/pond.json";

export type { PondStore };

function stamp(value: string | undefined): number {
  const n = Date.parse(value || "");
  return Number.isNaN(n) ? 0 : n;
}

function isStore(value: unknown): value is PondStore {
  if (!value || typeof value !== "object") return false;
  const row = value as PondStore;
  return Array.isArray(row.sites) && Array.isArray(row.readings);
}

export async function fetchBoard(): Promise<PondStore | null> {
  const urls = [`${BOARD_URL}?t=${Date.now()}`, `${BOARD_BACKUP_URL}?t=${Date.now()}`];
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data: unknown = await res.json();
      if (isStore(data)) return data;
    } catch {
      /* try the backup copy */
    }
  }
  return null;
}

/**
 * Guest always prefers the shared log when it is newer.
 * An older shared copy must not wipe readings that only exist on this phone.
 */
export function reconcile(
  local: PondStore,
  remote: PondStore,
  canEdit: boolean,
): { action: "keep" | "pull" | "push"; store: PondStore } {
  const localAt = stamp(local.updatedAt);
  const remoteAt = stamp(remote.updatedAt);
  const localThicker =
    local.readings.length > remote.readings.length || local.sites.length > remote.sites.length;

  if (!local.updatedAt && localThicker) {
    if (!canEdit) return { action: "keep", store: local };
    return {
      action: "push",
      store: { ...local, updatedAt: new Date().toISOString() },
    };
  }
  if (remoteAt > localAt) return { action: "pull", store: remote };
  if (canEdit && localAt > remoteAt) return { action: "push", store: local };
  return { action: "keep", store: local };
}
