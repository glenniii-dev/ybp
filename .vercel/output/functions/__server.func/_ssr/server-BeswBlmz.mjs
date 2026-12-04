import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { D as _enum, F as object, P as number, R as string, k as array } from "../_libs/@better-auth/core+[...].mjs";
import { o as ensureSeeded, s as isOperatorEmail, t as DATASET_OWNER } from "./seed-Dkn9V6h0.mjs";
import { r as getSql } from "./db-B_UM6OVi.mjs";
import { i as toIsoString, r as toDateString, t as authMiddleware } from "./time-DfyQLwB0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/server-BeswBlmz.js
var unitSchema = _enum(["g/L", "mg/L"]);
function mapSite(row) {
	return {
		id: row.id,
		name: row.name,
		unit: row.unit === "g/L" ? "g/L" : "mg/L",
		moderate: row.moderate == null ? null : Number(row.moderate),
		critical: row.critical == null ? null : Number(row.critical),
		qualityCritical: row.quality_critical == null ? null : Number(row.quality_critical)
	};
}
function mapReading(row) {
	return {
		id: row.id,
		siteId: row.site_id,
		date: toDateString(row.date),
		clarity: Number(row.clarity),
		unit: row.unit === "g/L" ? "g/L" : "mg/L",
		level: Number(row.level),
		ts: toIsoString(row.ts)
	};
}
function newId() {
	return crypto.randomUUID();
}
async function requireEditor(sql, userId) {
	const rows = await sql`
    select email from "user" where id = ${userId} limit 1
  `;
	if (!isOperatorEmail(rows[0]?.email)) throw new Error("This account is view-only.");
}
var listSites_createServerFn_handler = createServerRpc({
	id: "53aa27e6e2e73ca3eb1b03bda203a34a45affbbc241d84fce7c90b9c7241ab09",
	name: "listSites",
	filename: "src/lib/pond/server.ts"
}, (opts) => listSites.__executeServer(opts));
var listSites = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listSites_createServerFn_handler, async () => {
	const sql = await getSql();
	await ensureSeeded(sql, DATASET_OWNER);
	return (await sql`
      select id, name, unit, moderate, critical, quality_critical
      from sites
      where user_id = ${DATASET_OWNER}
      order by created_at asc, name asc
    `).map(mapSite);
});
var listReadings_createServerFn_handler = createServerRpc({
	id: "6221ad285684bc437944cacb9157b4664428b858257bbb97c04fefc815df7b1c",
	name: "listReadings",
	filename: "src/lib/pond/server.ts"
}, (opts) => listReadings.__executeServer(opts));
var listReadings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listReadings_createServerFn_handler, async () => {
	const sql = await getSql();
	await ensureSeeded(sql, DATASET_OWNER);
	return (await sql`
      select id, site_id, date, clarity, unit, level, ts
      from readings
      where user_id = ${DATASET_OWNER}
      order by ts desc
    `).map(mapReading);
});
var siteInput = object({
	name: string().trim().min(1, "Site name is required"),
	unit: unitSchema,
	moderate: number().nullable(),
	critical: number().nullable(),
	qualityCritical: number().nullable()
});
var addSite_createServerFn_handler = createServerRpc({
	id: "f7554ed0d46035d088fac6b62ec744f7df6e7040cddd6e03bbb8eed9e9940688",
	name: "addSite",
	filename: "src/lib/pond/server.ts"
}, (opts) => addSite.__executeServer(opts));
var addSite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => siteInput.parse(input)).handler(addSite_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await requireEditor(sql, context.userId);
	if ((await sql`
      select id from sites
      where user_id = ${"ybp-pondwatch"} and lower(name) = ${data.name.toLowerCase()}
      limit 1
    `).length) throw new Error("A site with that name already exists");
	const id = newId();
	await sql`
      insert into sites (id, user_id, name, unit, moderate, critical, quality_critical)
      values (${id}, ${DATASET_OWNER}, ${data.name}, ${data.unit}, ${data.moderate}, ${data.critical}, ${data.qualityCritical})
    `;
	return { id };
});
var siteEditInput = siteInput.extend({ id: string().min(1) });
var updateSite_createServerFn_handler = createServerRpc({
	id: "4adaf88492b296b26a43ee70de2e0bfc0964be2d0059349308cd0c18ca542094",
	name: "updateSite",
	filename: "src/lib/pond/server.ts"
}, (opts) => updateSite.__executeServer(opts));
var updateSite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => siteEditInput.parse(input)).handler(updateSite_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await requireEditor(sql, context.userId);
	if (!(await sql`
      update sites
      set name = ${data.name},
          unit = ${data.unit},
          moderate = ${data.moderate},
          critical = ${data.critical},
          quality_critical = ${data.qualityCritical}
      where id = ${data.id} and user_id = ${"ybp-pondwatch"}
      returning id
    `).length) throw new Error("Site not found");
	return { ok: true };
});
var deleteSite_createServerFn_handler = createServerRpc({
	id: "912eb1f461b09fffc473af07e2b227a4688b0ac65e2e69118872ae52884f2b6f",
	name: "deleteSite",
	filename: "src/lib/pond/server.ts"
}, (opts) => deleteSite.__executeServer(opts));
var deleteSite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => object({ id: string().min(1) }).parse(input)).handler(deleteSite_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await requireEditor(sql, context.userId);
	await sql`delete from readings where site_id = ${data.id} and user_id = ${DATASET_OWNER}`;
	await sql`delete from sites where id = ${data.id} and user_id = ${DATASET_OWNER}`;
	return { ok: true };
});
var entryInput = object({
	siteId: string().min(1),
	date: string().regex(/^\d{4}-\d{2}-\d{2}$/),
	clarity: number(),
	unit: unitSchema,
	level: number()
});
var addReading_createServerFn_handler = createServerRpc({
	id: "c3a7c721de909fbe2e673e6c5ccdb438b573882451efb0f74739b12492b9d7d1",
	name: "addReading",
	filename: "src/lib/pond/server.ts"
}, (opts) => addReading.__executeServer(opts));
var addReading = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => entryInput.parse(input)).handler(addReading_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await requireEditor(sql, context.userId);
	if (!(await sql`
      select id from sites where id = ${data.siteId} and user_id = ${"ybp-pondwatch"} limit 1
    `).length) throw new Error("Site not found");
	const id = newId();
	const ts = (/* @__PURE__ */ new Date()).toISOString();
	await sql`
      insert into readings (id, user_id, site_id, date, clarity, unit, level, ts)
      values (${id}, ${DATASET_OWNER}, ${data.siteId}, ${data.date}::date, ${data.clarity}, ${data.unit}, ${data.level}, ${ts}::timestamptz)
    `;
	return { id };
});
var entryEditInput = entryInput.extend({ id: string().min(1) });
var updateReading_createServerFn_handler = createServerRpc({
	id: "5dd78801e6e1f74aa1f8d9e73c586bb62a6036f3251ed5bb909a7e339dfc4a67",
	name: "updateReading",
	filename: "src/lib/pond/server.ts"
}, (opts) => updateReading.__executeServer(opts));
var updateReading = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => entryEditInput.parse(input)).handler(updateReading_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await requireEditor(sql, context.userId);
	if (!(await sql`
      select id from sites where id = ${data.siteId} and user_id = ${"ybp-pondwatch"} limit 1
    `).length) throw new Error("Site not found");
	if (!(await sql`
      update readings
      set site_id = ${data.siteId},
          date = ${data.date}::date,
          clarity = ${data.clarity},
          unit = ${data.unit},
          level = ${data.level}
      where id = ${data.id} and user_id = ${"ybp-pondwatch"}
      returning id
    `).length) throw new Error("Entry not found");
	return { ok: true };
});
var deleteReading_createServerFn_handler = createServerRpc({
	id: "eb8a6a727fbf1671e891c8b238245af0f12c4d1c84bbe60f67c36e6e31d5f558",
	name: "deleteReading",
	filename: "src/lib/pond/server.ts"
}, (opts) => deleteReading.__executeServer(opts));
var deleteReading = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => object({ id: string().min(1) }).parse(input)).handler(deleteReading_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await requireEditor(sql, context.userId);
	await sql`delete from readings where id = ${data.id} and user_id = ${DATASET_OWNER}`;
	return { ok: true };
});
var backupSite = object({
	id: string().trim().min(1).max(120),
	name: string().trim().min(1).max(120),
	unit: unitSchema,
	moderate: number().finite().nullable().optional(),
	critical: number().finite().nullable().optional(),
	qualityCritical: number().finite().nullable().optional()
});
var backupReading = object({
	id: string().trim().min(1).max(120).optional(),
	siteId: string().trim().min(1).max(120),
	date: string().regex(/^\d{4}-\d{2}-\d{2}$/),
	clarity: number().finite(),
	unit: unitSchema,
	level: number().finite(),
	ts: string().min(1).max(40).optional()
});
var backupInput = object({
	sites: array(backupSite).max(200),
	readings: array(backupReading).max(2e4)
});
var sharedBoardInput = object({
	writer: string(),
	updatedAt: string().min(1).max(40),
	sites: array(backupSite).max(200),
	readings: array(backupReading).max(2e4)
});
/** Read the shared log on the server. A browser fetch gets a stale cached copy. */
var pullSharedBoard_createServerFn_handler = createServerRpc({
	id: "811470b75e04a33df408b76325663f1b675f7ca9d7a49bb7179fcd7f06171eb4",
	name: "pullSharedBoard",
	filename: "src/lib/pond/server.ts"
}, (opts) => pullSharedBoard.__executeServer(opts));
var pullSharedBoard = createServerFn({ method: "GET" }).handler(pullSharedBoard_createServerFn_handler, async () => {
	const res = await fetch("https://j.jstash.app/mTcIWNXoNexzDgsVhiFLUQ", { cache: "no-store" });
	if (!res.ok) return null;
	const data = await res.json();
	if (!data || typeof data !== "object") return null;
	const row = data;
	if (!Array.isArray(row.sites) || !Array.isArray(row.readings)) return null;
	return {
		sites: row.sites,
		readings: row.readings,
		updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : void 0
	};
});
var pushSharedBoard_createServerFn_handler = createServerRpc({
	id: "aa7be9d7789ee4974cac44309461f251e2487e93d30485b712992c2e73325594",
	name: "pushSharedBoard",
	filename: "src/lib/pond/server.ts"
}, (opts) => pushSharedBoard.__executeServer(opts));
var pushSharedBoard = createServerFn({ method: "POST" }).validator((input) => {
	const parsed = sharedBoardInput.safeParse(input);
	if (!parsed.success) throw new Error("Could not save the shared pond log.");
	if (parsed.data.writer !== "YBP1!") throw new Error("This account is view-only.");
	return parsed.data;
}).handler(pushSharedBoard_createServerFn_handler, async ({ data }) => {
	const { writeSharedBoard } = await import("./board.server-yXRiQJ3J.mjs");
	await writeSharedBoard({
		app: "YBP PondWatch",
		version: 1,
		updatedAt: data.updatedAt,
		sites: data.sites,
		readings: data.readings
	});
	return { ok: true };
});
function safeKey(raw) {
	const id = (raw ?? "").trim();
	if (/^[A-Za-z0-9:_-]{1,80}$/.test(id)) return id;
	return newId();
}
var exportPondData_createServerFn_handler = createServerRpc({
	id: "8e79f162a4cf3c9583222dea0385e8a294163b03ae33f07f079fa526a3e3928c",
	name: "exportPondData",
	filename: "src/lib/pond/server.ts"
}, (opts) => exportPondData.__executeServer(opts));
var exportPondData = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(exportPondData_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await ensureSeeded(sql, DATASET_OWNER);
	const who = await sql`
      select email from "user" where id = ${context.userId} limit 1
    `;
	const sites = await sql`
      select id, name, unit, moderate, critical, quality_critical
      from sites
      where user_id = ${DATASET_OWNER}
      order by created_at asc, name asc
    `;
	const readings = await sql`
      select id, site_id, date, clarity, unit, level, ts
      from readings
      where user_id = ${DATASET_OWNER}
      order by ts asc
    `;
	return {
		app: "YBP PondWatch",
		version: 1,
		exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
		account: isOperatorEmail(who[0]?.email) ? "YBP" : "guest",
		sites: sites.map(mapSite),
		readings: readings.map(mapReading)
	};
});
var importPondData_createServerFn_handler = createServerRpc({
	id: "c07623702f82c133581c0bdf689f9f0e9a476d87f4699644f43806a9a2f2cc4a",
	name: "importPondData",
	filename: "src/lib/pond/server.ts"
}, (opts) => importPondData.__executeServer(opts));
var importPondData = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const parsed = backupInput.safeParse(input);
	if (!parsed.success) throw new Error("That file is not a PondWatch backup.");
	return parsed.data;
}).handler(importPondData_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	await requireEditor(sql, context.userId);
	const names = /* @__PURE__ */ new Set();
	for (const site of data.sites) {
		const key = site.name.toLowerCase();
		if (names.has(key)) throw new Error(`Duplicate pond name: ${site.name}`);
		names.add(key);
	}
	const siteIds = data.sites.map((site) => site.id);
	if (siteIds.some((id) => !/^[A-Za-z0-9:_-]{1,80}$/.test(id))) throw new Error("That file is not a PondWatch backup.");
	if (new Set(siteIds).size !== siteIds.length) throw new Error("That file has two ponds with the same id.");
	const siteIdSet = new Set(siteIds);
	for (const reading of data.readings) if (!siteIdSet.has(reading.siteId)) throw new Error("A reading points at a pond that is not in the file.");
	await sql`delete from readings where user_id = ${DATASET_OWNER}`;
	await sql`delete from sites where user_id = ${DATASET_OWNER}`;
	const idMap = /* @__PURE__ */ new Map();
	for (let i = 0; i < data.sites.length; i += 1) {
		const site = data.sites[i];
		let id = siteIds[i];
		if ((await sql`select id from sites where id = ${id} limit 1`).length) id = newId();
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
		if ((await sql`select id from readings where id = ${id} limit 1`).length) id = newId();
		const ts = reading.ts && !Number.isNaN(Date.parse(reading.ts)) ? new Date(reading.ts).toISOString() : `${reading.date}T12:00:00.000Z`;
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
	return {
		sites: data.sites.length,
		readings: data.readings.length
	};
});
//#endregion
export { addReading_createServerFn_handler, addSite_createServerFn_handler, deleteReading_createServerFn_handler, deleteSite_createServerFn_handler, exportPondData_createServerFn_handler, importPondData_createServerFn_handler, listReadings_createServerFn_handler, listSites_createServerFn_handler, pullSharedBoard_createServerFn_handler, pushSharedBoard_createServerFn_handler, updateReading_createServerFn_handler, updateSite_createServerFn_handler };
