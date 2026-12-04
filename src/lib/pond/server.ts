import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql, type Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { DATASET_OWNER, isOperatorEmail, OPERATOR_PASSWORD } from "./credentials";
import { ensureSeeded } from "./seed";
import { toDateString, toIsoString } from "./time";
import type { Reading, Site, TssUnit } from "./types";

const unitSchema = z.enum(["g/L", "mg/L"]);

type SiteRow = {
  id: string;
  name: string;
  unit: string;
  moderate: number | null;
  critical: number | null;
  quality_critical: number | null;
};

type ReadingRow = {
  id: string;
  site_id: string;
  date: unknown;
  clarity: unknown;
  unit: string;
  level: unknown;
  ts: unknown;
};

function mapSite(row: SiteRow): Site {
  return {
    id: row.id,
    name: row.name,
    unit: row.unit === "g/L" ? "g/L" : "mg/L",
    moderate: row.moderate == null ? null : Number(row.moderate),
    critical: row.critical == null ? null : Number(row.critical),
    qualityCritical: row.quality_critical == null ? null : Number(row.quality_critical),
  };
}

function mapReading(row: ReadingRow): Reading {
  return {
    id: row.id,
    siteId: row.site_id,
    date: toDateString(row.date),
    clarity: Number(row.clarity),
    unit: (row.unit === "g/L" ? "g/L" : "mg/L") as TssUnit,
    level: Number(row.level),
    ts: toIsoString(row.ts),
  };
}

function newId(): string {
  return crypto.randomUUID();
}

async function requireEditor(sql: Sql, userId: string) {
  const rows = await sql<{ email: string }>`
    select email from "user" where id = ${userId} limit 1
  `;
  if (!isOperatorEmail(rows[0]?.email)) {
    throw new Error("This account is view-only.");
  }
}

export const listSites = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const sql = await getSql();
    await ensureSeeded(sql, DATASET_OWNER);
    const rows = await sql<SiteRow>`
      select id, name, unit, moderate, critical, quality_critical
      from sites
      where user_id = ${DATASET_OWNER}
      order by created_at asc, name asc
    `;
    return rows.map(mapSite);
  });

export const listReadings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const sql = await getSql();
    await ensureSeeded(sql, DATASET_OWNER);
    const rows = await sql<ReadingRow>`
      select id, site_id, date, clarity, unit, level, ts
      from readings
      where user_id = ${DATASET_OWNER}
      order by ts desc
    `;
    return rows.map(mapReading);
  });

const siteInput = z.object({
  name: z.string().trim().min(1, "Site name is required"),
  unit: unitSchema,
  moderate: z.number().nullable(),
  critical: z.number().nullable(),
  qualityCritical: z.number().nullable(),
});

export const addSite = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => siteInput.parse(input))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await requireEditor(sql, context.userId);
    const dup = await sql<{ id: string }>`
      select id from sites
      where user_id = ${DATASET_OWNER} and lower(name) = ${data.name.toLowerCase()}
      limit 1
    `;
    if (dup.length) throw new Error("A site with that name already exists");
    const id = newId();
    await sql`
      insert into sites (id, user_id, name, unit, moderate, critical, quality_critical)
      values (${id}, ${DATASET_OWNER}, ${data.name}, ${data.unit}, ${data.moderate}, ${data.critical}, ${data.qualityCritical})
    `;
    return { id };
  });

const siteEditInput = siteInput.extend({ id: z.string().min(1) });

export const updateSite = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => siteEditInput.parse(input))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await requireEditor(sql, context.userId);
    const rows = await sql<{ id: string }>`
      update sites
      set name = ${data.name},
          unit = ${data.unit},
          moderate = ${data.moderate},
          critical = ${data.critical},
          quality_critical = ${data.qualityCritical}
      where id = ${data.id} and user_id = ${DATASET_OWNER}
      returning id
    `;
    if (!rows.length) throw new Error("Site not found");
    return { ok: true };
  });

export const deleteSite = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => z.object({ id: z.string().min(1) }).parse(input))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await requireEditor(sql, context.userId);
    await sql`delete from readings where site_id = ${data.id} and user_id = ${DATASET_OWNER}`;
    await sql`delete from sites where id = ${data.id} and user_id = ${DATASET_OWNER}`;
    return { ok: true };
  });

const entryInput = z.object({
  siteId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  clarity: z.number(),
  unit: unitSchema,
  level: z.number(),
});

export const addReading = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => entryInput.parse(input))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await requireEditor(sql, context.userId);
    const owned = await sql<{ id: string }>`
      select id from sites where id = ${data.siteId} and user_id = ${DATASET_OWNER} limit 1
    `;
    if (!owned.length) throw new Error("Site not found");
    const id = newId();
    const ts = new Date().toISOString();
    await sql`
      insert into readings (id, user_id, site_id, date, clarity, unit, level, ts)
      values (${id}, ${DATASET_OWNER}, ${data.siteId}, ${data.date}::date, ${data.clarity}, ${data.unit}, ${data.level}, ${ts}::timestamptz)
    `;
    return { id };
  });

const entryEditInput = entryInput.extend({ id: z.string().min(1) });

export const updateReading = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => entryEditInput.parse(input))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await requireEditor(sql, context.userId);
    const owned = await sql<{ id: string }>`
      select id from sites where id = ${data.siteId} and user_id = ${DATASET_OWNER} limit 1
    `;
    if (!owned.length) throw new Error("Site not found");
    const rows = await sql<{ id: string }>`
      update readings
      set site_id = ${data.siteId},
          date = ${data.date}::date,
          clarity = ${data.clarity},
          unit = ${data.unit},
          level = ${data.level}
      where id = ${data.id} and user_id = ${DATASET_OWNER}
      returning id
    `;
    if (!rows.length) throw new Error("Entry not found");
    return { ok: true };
  });

export const deleteReading = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => z.object({ id: z.string().min(1) }).parse(input))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await requireEditor(sql, context.userId);
    await sql`delete from readings where id = ${data.id} and user_id = ${DATASET_OWNER}`;
    return { ok: true };
  });

const backupSite = z.object({
  id: z.string().trim().min(1).max(120),
  name: z.string().trim().min(1).max(120),
  unit: unitSchema,
  moderate: z.number().finite().nullable().optional(),
  critical: z.number().finite().nullable().optional(),
  qualityCritical: z.number().finite().nullable().optional(),
});

const backupReading = z.object({
  id: z.string().trim().min(1).max(120).optional(),
  siteId: z.string().trim().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  clarity: z.number().finite(),
  unit: unitSchema,
  level: z.number().finite(),
  ts: z.string().min(1).max(40).optional(),
});

const backupInput = z.object({
  sites: z.array(backupSite).max(200),
  readings: z.array(backupReading).max(20000),
});

const sharedBoardInput = z.object({
  writer: z.string(),
  updatedAt: z.string().min(1).max(40),
  sites: z.array(backupSite).max(200),
  readings: z.array(backupReading).max(20000),
});

/** Read the shared log on the server. A browser fetch gets a stale cached copy. */
export const pullSharedBoard = createServerFn({ method: "GET" }).handler(async () => {
  const res = await fetch("https://j.jstash.app/mTcIWNXoNexzDgsVhiFLUQ", { cache: "no-store" });
  if (!res.ok) return null;
  const data: unknown = await res.json();
  if (!data || typeof data !== "object") return null;
  const row = data as { sites?: unknown; readings?: unknown; updatedAt?: unknown };
  if (!Array.isArray(row.sites) || !Array.isArray(row.readings)) return null;
  return {
    sites: row.sites as Site[],
    readings: row.readings as Reading[],
    updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : undefined,
  };
});

/** Publish the operator's log so every guest, on any phone, reads the same ponds. */
export const pushSharedBoard = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const parsed = sharedBoardInput.safeParse(input);
    if (!parsed.success) throw new Error("Could not save the shared pond log.");
    if (parsed.data.writer !== OPERATOR_PASSWORD) throw new Error("This account is view-only.");
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { writeSharedBoard } = await import("./board.server");
    await writeSharedBoard({
      app: "YBP PondWatch",
      version: 1,
      updatedAt: data.updatedAt,
      sites: data.sites,
      readings: data.readings,
    });
    return { ok: true as const };
  });

function safeKey(raw: string | undefined): string {
  const id = (raw ?? "").trim();
  if (/^[A-Za-z0-9:_-]{1,80}$/.test(id)) return id;
  return newId();
}

export const exportPondData = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    await ensureSeeded(sql, DATASET_OWNER);
    const who = await sql<{ email: string }>`
      select email from "user" where id = ${context.userId} limit 1
    `;
    const sites = await sql<SiteRow>`
      select id, name, unit, moderate, critical, quality_critical
      from sites
      where user_id = ${DATASET_OWNER}
      order by created_at asc, name asc
    `;
    const readings = await sql<ReadingRow>`
      select id, site_id, date, clarity, unit, level, ts
      from readings
      where user_id = ${DATASET_OWNER}
      order by ts asc
    `;
    return {
      app: "YBP PondWatch",
      version: 1,
      exportedAt: new Date().toISOString(),
      account: isOperatorEmail(who[0]?.email) ? "YBP" : "guest",
      sites: sites.map(mapSite),
      readings: readings.map(mapReading),
    };
  });

export const importPondData = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: unknown) => {
    const parsed = backupInput.safeParse(input);
    if (!parsed.success) throw new Error("That file is not a PondWatch backup.");
    return parsed.data;
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await requireEditor(sql, context.userId);

    const names = new Set<string>();
    for (const site of data.sites) {
      const key = site.name.toLowerCase();
      if (names.has(key)) throw new Error(`Duplicate pond name: ${site.name}`);
      names.add(key);
    }

    const siteIds = data.sites.map((site) => site.id);
    if (siteIds.some((id) => !/^[A-Za-z0-9:_-]{1,80}$/.test(id))) {
      throw new Error("That file is not a PondWatch backup.");
    }
    if (new Set(siteIds).size !== siteIds.length) {
      throw new Error("That file has two ponds with the same id.");
    }
    const siteIdSet = new Set(siteIds);
    for (const reading of data.readings) {
      if (!siteIdSet.has(reading.siteId)) {
        throw new Error("A reading points at a pond that is not in the file.");
      }
    }

    await sql`delete from readings where user_id = ${DATASET_OWNER}`;
    await sql`delete from sites where user_id = ${DATASET_OWNER}`;

    const idMap = new Map<string, string>();
    for (let i = 0; i < data.sites.length; i += 1) {
      const site = data.sites[i];
      let id = siteIds[i];
      const taken = await sql<{ id: string }>`select id from sites where id = ${id} limit 1`;
      if (taken.length) id = newId();
      await sql`
        insert into sites (id, user_id, name, unit, moderate, critical, quality_critical)
        values (
          ${id},
          ${DATASET_OWNER},
          ${site.name},
          ${site.unit},
          ${site.moderate ?? null},
          ${site.critical ?? null},
          ${site.qualityCritical ?? null}
        )
      `;
      idMap.set(siteIds[i], id);
    }

    for (const reading of data.readings) {
      const siteId = idMap.get(reading.siteId);
      if (!siteId) throw new Error("A reading points at a pond that is not in the file.");
      let id = safeKey(reading.id);
      const taken = await sql<{ id: string }>`select id from readings where id = ${id} limit 1`;
      if (taken.length) id = newId();
      const ts = reading.ts && !Number.isNaN(Date.parse(reading.ts))
        ? new Date(reading.ts).toISOString()
        : `${reading.date}T12:00:00.000Z`;
      await sql`
        insert into readings (id, user_id, site_id, date, clarity, unit, level, ts)
        values (
          ${id},
          ${DATASET_OWNER},
          ${siteId},
          ${reading.date}::date,
          ${reading.clarity},
          ${reading.unit},
          ${reading.level},
          ${ts}::timestamptz
        )
      `;
    }

    return { sites: data.sites.length, readings: data.readings.length };
  });
