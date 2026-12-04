//#region node_modules/.nitro/vite/services/ssr/assets/seed-Dkn9V6h0.js
var OPERATOR_PASSWORD = "YBP1!";
var OPERATOR_EMAIL = "ybp@pondwatch.local";
var OPERATOR_AUTH_PASSWORD = "YBP1!PondWatch";
var OPERATOR_DISPLAY_NAME = "YBP Operator";
/** Guest login — view only. Pre-filled on the sign-in screen. */
var GUEST_USERNAME = "guest";
var GUEST_PASSWORD = "guest";
var GUEST_EMAIL = "guest@pondwatch.local";
var GUEST_AUTH_PASSWORD = "guestView1";
var GUEST_DISPLAY_NAME = "Guest";
/** Shared pond dataset so guest and operator see the same readings. */
var DATASET_OWNER = "ybp-pondwatch";
function isOperatorEmail(email) {
	return (email ?? "").toLowerCase() === OPERATOR_EMAIL.toLowerCase();
}
function resolveLogin(username, password) {
	const name = username.trim();
	if (name.toUpperCase() === "YBP" && password === "YBP1!") return {
		email: OPERATOR_EMAIL,
		password: OPERATOR_AUTH_PASSWORD,
		name: OPERATOR_DISPLAY_NAME
	};
	if (name.toLowerCase() === "guest" && password === "guest") return {
		email: GUEST_EMAIL,
		password: GUEST_AUTH_PASSWORD,
		name: GUEST_DISPLAY_NAME
	};
	return null;
}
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
function buildInitialPond(owner = "local") {
	return {
		sites: SEED_SITES.map((site) => ({
			id: `${site.key}:${owner}`,
			name: site.name,
			unit: site.unit,
			moderate: site.moderate,
			critical: site.critical,
			qualityCritical: site.qualityCritical
		})),
		readings: SEED_READINGS.map((reading, index) => ({
			id: `seed-${String(index + 1).padStart(3, "0")}:${owner}`,
			siteId: `${reading.siteKey}:${owner}`,
			date: reading.date,
			clarity: reading.clarity,
			unit: reading.unit,
			level: reading.level,
			ts: reading.ts
		}))
	};
}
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
//#endregion
export { buildInitialPond as a, resolveLogin as c, OPERATOR_PASSWORD as i, GUEST_PASSWORD as n, ensureSeeded as o, GUEST_USERNAME as r, isOperatorEmail as s, DATASET_OWNER as t };
