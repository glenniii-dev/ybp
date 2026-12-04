import type { Reading, Site } from "./types";
import type { Sql } from "@/lib/db";

type SeedSite = {
  key: string;
  name: string;
  unit: "g/L" | "mg/L";
  moderate: number;
  critical: number;
  qualityCritical: number;
};

type SeedReading = {
  siteKey: string;
  date: string;
  clarity: number;
  unit: "g/L" | "mg/L";
  level: number;
  ts: string;
};

const SEED_SITES: SeedSite[] = [
  { key: "shockley", name: "Shockley", unit: "g/L", moderate: 64.0, critical: 70.0, qualityCritical: 30 },
  { key: "darkrun", name: "Dark Run", unit: "mg/L", moderate: 18.0, critical: 30.0, qualityCritical: 30 },
];

const SEED_READINGS: SeedReading[] = [
  { siteKey: "shockley", date: "2026-08-10", clarity: 0.14, unit: "g/L", level: 49.3, ts: "2026-08-10T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-10", clarity: 18, unit: "mg/L", level: 29.9, ts: "2026-08-10T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-10", clarity: 0.14, unit: "g/L", level: 49.2, ts: "2026-08-10T13:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-10", clarity: 18, unit: "mg/L", level: 27.9, ts: "2026-08-10T13:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-11", clarity: 0.13, unit: "g/L", level: 49.2, ts: "2026-08-11T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-11", clarity: 17, unit: "mg/L", level: 29.4, ts: "2026-08-11T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-12", clarity: 0.14, unit: "g/L", level: 49.1, ts: "2026-08-12T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-12", clarity: 17, unit: "mg/L", level: 17.3, ts: "2026-08-12T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-13", clarity: 0.13, unit: "g/L", level: 48.9, ts: "2026-08-13T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-13", clarity: 14, unit: "mg/L", level: 16.5, ts: "2026-08-13T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-14", clarity: 0.14, unit: "g/L", level: 48.9, ts: "2026-08-14T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-14", clarity: 16, unit: "mg/L", level: 13.7, ts: "2026-08-14T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-17", clarity: 0.13, unit: "g/L", level: 53.8, ts: "2026-08-17T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-17", clarity: 19, unit: "mg/L", level: 11.7, ts: "2026-08-17T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-18", clarity: 0.12, unit: "g/L", level: 54.6, ts: "2026-08-18T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-18", clarity: 23, unit: "mg/L", level: 5.9, ts: "2026-08-18T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-19", clarity: 0.13, unit: "g/L", level: 53.5, ts: "2026-08-19T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-19", clarity: 21, unit: "mg/L", level: 0, ts: "2026-08-19T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-20", clarity: 0.13, unit: "g/L", level: 51.6, ts: "2026-08-20T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-20", clarity: 12, unit: "mg/L", level: 7.6, ts: "2026-08-20T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-21", clarity: 0.13, unit: "g/L", level: 52.0, ts: "2026-08-21T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-21", clarity: 30, unit: "mg/L", level: 10.8, ts: "2026-08-21T09:30:00.000Z" },
  { siteKey: "shockley", date: "2026-08-24", clarity: 0.13, unit: "g/L", level: 49.1, ts: "2026-08-24T09:30:00.000Z" },
  { siteKey: "darkrun", date: "2026-08-24", clarity: 15, unit: "mg/L", level: 19.1, ts: "2026-08-24T09:30:00.000Z" },
];

export function buildInitialPond(owner = "local"): { sites: Site[]; readings: Reading[] } {
  const sites: Site[] = SEED_SITES.map((site) => ({
    id: `${site.key}:${owner}`,
    name: site.name,
    unit: site.unit,
    moderate: site.moderate,
    critical: site.critical,
    qualityCritical: site.qualityCritical,
  }));
  const readings: Reading[] = SEED_READINGS.map((reading, index) => ({
    id: `seed-${String(index + 1).padStart(3, "0")}:${owner}`,
    siteId: `${reading.siteKey}:${owner}`,
    date: reading.date,
    clarity: reading.clarity,
    unit: reading.unit,
    level: reading.level,
    ts: reading.ts,
  }));
  return { sites, readings };
}

export async function ensureSeeded(sql: Sql, userId: string): Promise<void> {
  const existing = await sql<{ n: number }>`
    select count(*)::int as n from sites where user_id = ${userId}
  `;
  if ((existing[0]?.n ?? 0) > 0) return;

  const siteIds = new Map<string, string>();
  for (const site of SEED_SITES) {
    const id = `${site.key}:${userId}`;
    siteIds.set(site.key, id);
    await sql`
      insert into sites (id, user_id, name, unit, moderate, critical, quality_critical)
      values (${id}, ${userId}, ${site.name}, ${site.unit}, ${site.moderate}, ${site.critical}, ${site.qualityCritical})
      on conflict (id) do nothing
    `;
  }

  let i = 0;
  for (const reading of SEED_READINGS) {
    i += 1;
    const siteId = siteIds.get(reading.siteKey);
    if (!siteId) continue;
    const id = `seed-${String(i).padStart(3, "0")}:${userId}`;
    await sql`
      insert into readings (id, user_id, site_id, date, clarity, unit, level, ts)
      values (${id}, ${userId}, ${siteId}, ${reading.date}::date, ${reading.clarity}, ${reading.unit}, ${reading.level}, ${reading.ts}::timestamptz)
      on conflict (id) do nothing
    `;
  }
}
