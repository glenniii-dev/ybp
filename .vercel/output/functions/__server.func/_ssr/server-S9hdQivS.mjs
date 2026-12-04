import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { D as _enum, F as object, P as number, R as string } from "../_libs/@better-auth/core+[...].mjs";
import { r as getSql } from "./db-B_UM6OVi.mjs";
import { i as toIsoString, r as toDateString, t as authMiddleware } from "./time-DJ1Ybfmi.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/server-S9hdQivS.js
var SEED_SITES = [{
	key: "shockley",
	name: "Shockley",
	unit: "g/L",
	moderate: 64,
	critical: 70,
	qualityCritical: 30
}, {
	key: "darkrun",
	name: "Dark Run",
	unit: "mg/L",
	moderate: 18,
	critical: 30,
	qualityCritical: 30
}];
var SEED_READINGS = [
	{
		siteKey: "shockley",
		date: "2026-08-10",
		clarity: .14,
		unit: "g/L",
		level: 49.3,
		ts: "2026-08-10T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-10",
		clarity: 18,
		unit: "mg/L",
		level: 29.9,
		ts: "2026-08-10T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-10",
		clarity: .14,
		unit: "g/L",
		level: 49.2,
		ts: "2026-08-10T13:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-10",
		clarity: 18,
		unit: "mg/L",
		level: 27.9,
		ts: "2026-08-10T13:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-11",
		clarity: .13,
		unit: "g/L",
		level: 49.2,
		ts: "2026-08-11T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-11",
		clarity: 17,
		unit: "mg/L",
		level: 29.4,
		ts: "2026-08-11T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-12",
		clarity: .14,
		unit: "g/L",
		level: 49.1,
		ts: "2026-08-12T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-12",
		clarity: 17,
		unit: "mg/L",
		level: 17.3,
		ts: "2026-08-12T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-13",
		clarity: .13,
		unit: "g/L",
		level: 48.9,
		ts: "2026-08-13T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-13",
		clarity: 14,
		unit: "mg/L",
		level: 16.5,
		ts: "2026-08-13T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-14",
		clarity: .14,
		unit: "g/L",
		level: 48.9,
		ts: "2026-08-14T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-14",
		clarity: 16,
		unit: "mg/L",
		level: 13.7,
		ts: "2026-08-14T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-17",
		clarity: .13,
		unit: "g/L",
		level: 53.8,
		ts: "2026-08-17T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-17",
		clarity: 19,
		unit: "mg/L",
		level: 11.7,
		ts: "2026-08-17T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-18",
		clarity: .12,
		unit: "g/L",
		level: 54.6,
		ts: "2026-08-18T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-18",
		clarity: 23,
		unit: "mg/L",
		level: 5.9,
		ts: "2026-08-18T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-19",
		clarity: .13,
		unit: "g/L",
		level: 53.5,
		ts: "2026-08-19T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-19",
		clarity: 21,
		unit: "mg/L",
		level: 0,
		ts: "2026-08-19T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-20",
		clarity: .13,
		unit: "g/L",
		level: 51.6,
		ts: "2026-08-20T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-20",
		clarity: 12,
		unit: "mg/L",
		level: 7.6,
		ts: "2026-08-20T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-21",
		clarity: .13,
		unit: "g/L",
		level: 52,
		ts: "2026-08-21T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-21",
		clarity: 30,
		unit: "mg/L",
		level: 10.8,
		ts: "2026-08-21T09:30:00.000Z"
	},
	{
		siteKey: "shockley",
		date: "2026-08-24",
		clarity: .13,
		unit: "g/L",
		level: 49.1,
		ts: "2026-08-24T09:30:00.000Z"
	},
	{
		siteKey: "darkrun",
		date: "2026-08-24",
		clarity: 15,
		unit: "mg/L",
		level: 19.1,
		ts: "2026-08-24T09:30:00.000Z"
	}
];
async function ensureSeeded(sql, userId) {
	if (((await sql`
    select count(*)::int as n from sites where user_id = ${userId}
  `)[0]?.n ?? 0) > 0) return;
	const siteIds = /* @__PURE__ */ new Map();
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
		await sql`
      insert into readings (id, user_id, site_id, date, clarity, unit, level, ts)
      values (${`seed-${String(i).padStart(3, "0")}:${userId}`}, ${userId}, ${siteId}, ${reading.date}::date, ${reading.clarity}, ${reading.unit}, ${reading.level}, ${reading.ts}::timestamptz)
      on conflict (id) do nothing
    `;
	}
}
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
var listSites_createServerFn_handler = createServerRpc({
	id: "53aa27e6e2e73ca3eb1b03bda203a34a45affbbc241d84fce7c90b9c7241ab09",
	name: "listSites",
	filename: "src/lib/pond/server.ts"
}, (opts) => listSites.__executeServer(opts));
var listSites = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listSites_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await ensureSeeded(sql, context.userId);
	return (await sql`
      select id, name, unit, moderate, critical, quality_critical
      from sites
      where user_id = ${context.userId}
      order by created_at asc, name asc
    `).map(mapSite);
});
var listReadings_createServerFn_handler = createServerRpc({
	id: "6221ad285684bc437944cacb9157b4664428b858257bbb97c04fefc815df7b1c",
	name: "listReadings",
	filename: "src/lib/pond/server.ts"
}, (opts) => listReadings.__executeServer(opts));
var listReadings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listReadings_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await ensureSeeded(sql, context.userId);
	return (await sql`
      select id, site_id, date, clarity, unit, level, ts
      from readings
      where user_id = ${context.userId}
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
	if ((await sql`
      select id from sites
      where user_id = ${context.userId} and lower(name) = ${data.name.toLowerCase()}
      limit 1
    `).length) throw new Error("A site with that name already exists");
	const id = newId();
	await sql`
      insert into sites (id, user_id, name, unit, moderate, critical, quality_critical)
      values (${id}, ${context.userId}, ${data.name}, ${data.unit}, ${data.moderate}, ${data.critical}, ${data.qualityCritical})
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
	if (!(await (await getSql())`
      update sites
      set name = ${data.name},
          unit = ${data.unit},
          moderate = ${data.moderate},
          critical = ${data.critical},
          quality_critical = ${data.qualityCritical}
      where id = ${data.id} and user_id = ${context.userId}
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
	await sql`delete from readings where site_id = ${data.id} and user_id = ${context.userId}`;
	await sql`delete from sites where id = ${data.id} and user_id = ${context.userId}`;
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
	if (!(await sql`
      select id from sites where id = ${data.siteId} and user_id = ${context.userId} limit 1
    `).length) throw new Error("Site not found");
	const id = newId();
	const ts = (/* @__PURE__ */ new Date()).toISOString();
	await sql`
      insert into readings (id, user_id, site_id, date, clarity, unit, level, ts)
      values (${id}, ${context.userId}, ${data.siteId}, ${data.date}::date, ${data.clarity}, ${data.unit}, ${data.level}, ${ts}::timestamptz)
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
	if (!(await sql`
      select id from sites where id = ${data.siteId} and user_id = ${context.userId} limit 1
    `).length) throw new Error("Site not found");
	if (!(await sql`
      update readings
      set site_id = ${data.siteId},
          date = ${data.date}::date,
          clarity = ${data.clarity},
          unit = ${data.unit},
          level = ${data.level}
      where id = ${data.id} and user_id = ${context.userId}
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
	await (await getSql())`delete from readings where id = ${data.id} and user_id = ${context.userId}`;
	return { ok: true };
});
//#endregion
export { addReading_createServerFn_handler, addSite_createServerFn_handler, deleteReading_createServerFn_handler, deleteSite_createServerFn_handler, listReadings_createServerFn_handler, listSites_createServerFn_handler, updateReading_createServerFn_handler, updateSite_createServerFn_handler };
