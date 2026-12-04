import { GUEST_EMAIL, OPERATOR_EMAIL } from "./credentials";
import { buildInitialPond } from "./seed";
import type { Reading, Site, TssUnit } from "./types";

const DATA_KEY = "pondwatch-data-v1";
const SESSION_KEY = "pondwatch-session-v1";

export type LocalSession = {
  email: string;
  name: string;
};

type Store = { sites: Site[]; readings: Reading[] };

function empty(): Store {
  return { sites: [], readings: [] };
}

export function readLocalSession(): LocalSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalSession;
    if (!parsed?.email || !parsed?.name) return null;
    return { email: parsed.email, name: parsed.name };
  } catch {
    return null;
  }
}

export function writeLocalSession(session: LocalSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  loadPond();
}

export function clearLocalSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function loadPond(): Store {
  if (typeof window === "undefined") return empty();
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) {
      const seeded = buildInitialPond("local");
      localStorage.setItem(DATA_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Store;
    if (!Array.isArray(parsed.sites) || !Array.isArray(parsed.readings)) {
      const seeded = buildInitialPond("local");
      localStorage.setItem(DATA_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return buildInitialPond("local");
  }
}

function savePond(store: Store) {
  localStorage.setItem(DATA_KEY, JSON.stringify(store));
}

function newId() {
  return crypto.randomUUID();
}

export function localAddSite(input: {
  name: string;
  unit: TssUnit;
  moderate: number | null;
  critical: number | null;
  qualityCritical: number | null;
}) {
  const store = loadPond();
  if (store.sites.some((site) => site.name.toLowerCase() === input.name.toLowerCase())) {
    throw new Error("A site with that name already exists");
  }
  store.sites.push({
    id: newId(),
    name: input.name,
    unit: input.unit,
    moderate: input.moderate,
    critical: input.critical,
    qualityCritical: input.qualityCritical,
  });
  savePond(store);
}

export function localUpdateSite(input: {
  id: string;
  name: string;
  unit: TssUnit;
  moderate: number | null;
  critical: number | null;
  qualityCritical: number | null;
}) {
  const store = loadPond();
  const site = store.sites.find((item) => item.id === input.id);
  if (!site) throw new Error("Site not found");
  site.name = input.name;
  site.unit = input.unit;
  site.moderate = input.moderate;
  site.critical = input.critical;
  site.qualityCritical = input.qualityCritical;
  savePond(store);
}

export function localDeleteSite(id: string) {
  const store = loadPond();
  store.readings = store.readings.filter((reading) => reading.siteId !== id);
  store.sites = store.sites.filter((site) => site.id !== id);
  savePond(store);
}

export function localAddReading(input: {
  siteId: string;
  date: string;
  clarity: number;
  unit: TssUnit;
  level: number;
}) {
  const store = loadPond();
  if (!store.sites.some((site) => site.id === input.siteId)) throw new Error("Site not found");
  store.readings.unshift({
    id: newId(),
    siteId: input.siteId,
    date: input.date,
    clarity: input.clarity,
    unit: input.unit,
    level: input.level,
    ts: new Date().toISOString(),
  });
  savePond(store);
}

export function localUpdateReading(input: {
  id: string;
  siteId: string;
  date: string;
  clarity: number;
  unit: TssUnit;
  level: number;
}) {
  const store = loadPond();
  if (!store.sites.some((site) => site.id === input.siteId)) throw new Error("Site not found");
  const reading = store.readings.find((item) => item.id === input.id);
  if (!reading) throw new Error("Entry not found");
  reading.siteId = input.siteId;
  reading.date = input.date;
  reading.clarity = input.clarity;
  reading.unit = input.unit;
  reading.level = input.level;
  savePond(store);
}

export function localDeleteReading(id: string) {
  const store = loadPond();
  store.readings = store.readings.filter((reading) => reading.id !== id);
  savePond(store);
}

export function localExportPond() {
  const store = loadPond();
  const session = readLocalSession();
  const account =
    session?.email === OPERATOR_EMAIL ? "YBP" : session?.email === GUEST_EMAIL ? "guest" : "signed-in";
  return {
    app: "YBP PondWatch",
    version: 1,
    exportedAt: new Date().toISOString(),
    account,
    sites: store.sites,
    readings: [...store.readings].sort((a, b) => a.ts.localeCompare(b.ts)),
  };
}

export function localImportPond(data: { sites: Site[]; readings: Reading[] }) {
  savePond({ sites: data.sites, readings: data.readings });
  return { sites: data.sites.length, readings: data.readings.length };
}
