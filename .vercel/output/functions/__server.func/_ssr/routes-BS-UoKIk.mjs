import { o as __toESM } from "../_runtime.mjs";
import { a as require_jsx_runtime, i as useQueryClient, n as useQuery, o as require_react, t as useMutation } from "../_libs/react+tanstack__react-query.mjs";
import { b as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as createServerFn } from "./ssr.mjs";
import { D as _enum, F as object, P as number, R as string, k as array } from "../_libs/@better-auth/core+[...].mjs";
import { i as OPERATOR_PASSWORD, s as isOperatorEmail } from "./seed-Dkn9V6h0.mjs";
import { _ as isSelfHosted, a as loadPond, c as localDeleteReading, d as localImportPond, f as localUpdateReading, h as replacePond, i as signOut, l as localDeleteSite, o as localAddReading, p as localUpdateSite, s as localAddSite, u as localExportPond } from "./client-DswChm4B.mjs";
import { a as useCurrentUser, i as cn, n as Input, o as useCurrentUserState, r as Label, t as Button } from "./label-ufpIXL6F.mjs";
import { a as Printer, c as LayoutGrid, d as Download, f as Copy, i as Settings, l as FileText, o as Plus, r as Trash2, s as Pencil, t as Upload, u as Droplets } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as createSsrRpc } from "./router-DNaJdEMz.mjs";
import { a as todayEST, n as formatTimestamp, t as authMiddleware } from "./time-DfyQLwB0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BS-UoKIk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Auth state components — plain wrappers around `useCurrentUserState()`.
*
* With auth on, visitors are signed out until they authenticate — in the sandbox
* live preview too, which does real sign-in. The shared dev user appears only
* when auth is disabled (`VITE_AUTH_ENABLED=false`, the shipped default).
* While the session is still resolving, gates that care about signed-out state
* render nothing so there's no signed-out flash on hard reload.
*/
/** Where `RedirectToSignIn` sends signed-out visitors. Create this route. */
var SIGN_IN_PATH = "/login";
/**
* Client-side redirect to the sign-in route (TanStack `<Navigate>` — NOT a full
* `window.location` reload). A hard navigation re-bootstraps the SPA and re-runs
* session loading, which feels like a second "Loading…" on /login.
*
* Guard routes by waiting out `isPending` first (see `use-current-user`), then
* render this.
*/
function RedirectToSignIn({ to = SIGN_IN_PATH }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to });
}
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of).
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
/** Public read URL. Writes go through the server so the edit key stays off the page. */
var BOARD_URL = "https://j.jstash.app/mTcIWNXoNexzDgsVhiFLUQ";
var BOARD_BACKUP_URL = "https://raw.githubusercontent.com/glenniii-dev/ybp/main/data/pond.json";
function stamp(value) {
	const n = Date.parse(value || "");
	return Number.isNaN(n) ? 0 : n;
}
function isStore(value) {
	if (!value || typeof value !== "object") return false;
	const row = value;
	return Array.isArray(row.sites) && Array.isArray(row.readings);
}
async function fetchBoard() {
	const urls = [`${BOARD_URL}?t=${Date.now()}`, `${BOARD_BACKUP_URL}?t=${Date.now()}`];
	for (const url of urls) try {
		const res = await fetch(url);
		if (!res.ok) continue;
		const data = await res.json();
		if (isStore(data)) return data;
	} catch {}
	return null;
}
/**
* Guest always prefers the shared log when it is newer.
* An older shared copy must not wipe readings that only exist on this phone.
*/
function reconcile(local, remote, canEdit) {
	const localAt = stamp(local.updatedAt);
	const remoteAt = stamp(remote.updatedAt);
	const localThicker = local.readings.length > remote.readings.length || local.sites.length > remote.sites.length;
	if (!local.updatedAt && localThicker) {
		if (!canEdit) return {
			action: "keep",
			store: local
		};
		return {
			action: "push",
			store: {
				...local,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			}
		};
	}
	if (remoteAt > localAt) return {
		action: "pull",
		store: remote
	};
	if (canEdit && localAt > remoteAt) return {
		action: "push",
		store: local
	};
	return {
		action: "keep",
		store: local
	};
}
var unitSchema = _enum(["g/L", "mg/L"]);
var listSites = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("53aa27e6e2e73ca3eb1b03bda203a34a45affbbc241d84fce7c90b9c7241ab09"));
var listReadings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6221ad285684bc437944cacb9157b4664428b858257bbb97c04fefc815df7b1c"));
var siteInput = object({
	name: string().trim().min(1, "Site name is required"),
	unit: unitSchema,
	moderate: number().nullable(),
	critical: number().nullable(),
	qualityCritical: number().nullable()
});
var addSite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => siteInput.parse(input)).handler(createSsrRpc("f7554ed0d46035d088fac6b62ec744f7df6e7040cddd6e03bbb8eed9e9940688"));
var siteEditInput = siteInput.extend({ id: string().min(1) });
var updateSite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => siteEditInput.parse(input)).handler(createSsrRpc("4adaf88492b296b26a43ee70de2e0bfc0964be2d0059349308cd0c18ca542094"));
var deleteSite = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => object({ id: string().min(1) }).parse(input)).handler(createSsrRpc("912eb1f461b09fffc473af07e2b227a4688b0ac65e2e69118872ae52884f2b6f"));
var entryInput = object({
	siteId: string().min(1),
	date: string().regex(/^\d{4}-\d{2}-\d{2}$/),
	clarity: number(),
	unit: unitSchema,
	level: number()
});
var addReading = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => entryInput.parse(input)).handler(createSsrRpc("c3a7c721de909fbe2e673e6c5ccdb438b573882451efb0f74739b12492b9d7d1"));
var entryEditInput = entryInput.extend({ id: string().min(1) });
var updateReading = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => entryEditInput.parse(input)).handler(createSsrRpc("5dd78801e6e1f74aa1f8d9e73c586bb62a6036f3251ed5bb909a7e339dfc4a67"));
var deleteReading = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => object({ id: string().min(1) }).parse(input)).handler(createSsrRpc("eb8a6a727fbf1671e891c8b238245af0f12c4d1c84bbe60f67c36e6e31d5f558"));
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
/** Publish the operator's log so every guest, on any phone, reads the same ponds. */
var pushSharedBoard = createServerFn({ method: "POST" }).validator((input) => {
	const parsed = sharedBoardInput.safeParse(input);
	if (!parsed.success) throw new Error("Could not save the shared pond log.");
	if (parsed.data.writer !== "YBP1!") throw new Error("This account is view-only.");
	return parsed.data;
}).handler(createSsrRpc("aa7be9d7789ee4974cac44309461f251e2487e93d30485b712992c2e73325594"));
var exportPondData = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8e79f162a4cf3c9583222dea0385e8a294163b03ae33f07f079fa526a3e3928c"));
var importPondData = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const parsed = backupInput.safeParse(input);
	if (!parsed.success) throw new Error("That file is not a PondWatch backup.");
	return parsed.data;
}).handler(createSsrRpc("c07623702f82c133581c0bdf689f9f0e9a476d87f4699644f43806a9a2f2cc4a"));
var pondKeys = {
	all: ["pond"],
	sites: ["pond", "sites"],
	readings: ["pond", "readings"]
};
function toMgL(clarity, unit) {
	if (unit === "g/L") return clarity * 1e3;
	return clarity;
}
function getLevelStatus(site, level) {
	if (!site || level == null || Number.isNaN(level)) return null;
	const crit = site.critical;
	const mod = site.moderate;
	if (crit != null && level > crit) return "crit";
	if (mod != null && level > mod) return "mod";
	return null;
}
function getQualityStatus(site, clarity, unit) {
	if (!site || clarity == null || Number.isNaN(clarity)) return null;
	const qCrit = site.qualityCritical;
	if (qCrit == null) return null;
	return toMgL(clarity, unit) > qCrit ? "crit" : null;
}
function worstCardStatus(site, reading) {
	if (!reading) return null;
	const level = getLevelStatus(site, reading.level);
	const quality = getQualityStatus(site, reading.clarity, reading.unit);
	if (level === "crit" || quality === "crit") return "crit";
	if (level === "mod") return "mod";
	return null;
}
function backupFilename() {
	return `YBP-PondWatch-${todayEST()}.json`;
}
async function downloadBackup(selfHosted) {
	const data = selfHosted ? localExportPond() : await exportPondData();
	const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = backupFilename();
	document.body.appendChild(a);
	a.click();
	a.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 1500);
	return data;
}
function BackupCard({ canEdit, selfHosted, onImported }) {
	const fileRef = (0, import_react.useRef)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function onExport() {
		setBusy(true);
		try {
			const data = await downloadBackup(selfHosted);
			toast.success(`Saved ${data.sites.length} ponds and ${data.readings.length} readings`);
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Export failed");
		} finally {
			setBusy(false);
		}
	}
	async function onCopy() {
		setBusy(true);
		try {
			const data = selfHosted ? localExportPond() : await exportPondData();
			await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
			toast.success(`Copied ${data.sites.length} ponds and ${data.readings.length} readings`);
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not copy");
		} finally {
			setBusy(false);
		}
	}
	async function onFile(e) {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file || !canEdit) return;
		setBusy(true);
		try {
			const text = await file.text();
			const parsed = JSON.parse(text);
			if (!parsed || !Array.isArray(parsed.sites) || !Array.isArray(parsed.readings)) throw new Error("That file is not a PondWatch backup.");
			if (!confirm(`Replace all current ponds and readings with this file?\n\n${parsed.sites.length} ponds, ${parsed.readings.length} readings.\n\nThis cannot be undone.`)) return;
			const result = selfHosted ? localImportPond({
				sites: parsed.sites,
				readings: parsed.readings
			}) : await importPondData({ data: {
				sites: parsed.sites,
				readings: parsed.readings
			} });
			toast.success(`Imported ${result.sites} ponds and ${result.readings} readings`);
			onImported();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Import failed");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-3 rounded-xl bg-card p-3.5 shadow-border print:hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-[0.95rem] font-semibold text-primary-dark",
				children: "Save data"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs leading-snug text-muted-foreground",
				children: canEdit ? "Export every pond and reading. Import replaces the shared log, so guest phones see the file too." : "Download a copy of the shared log. Import is for the operator account only."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						disabled: busy,
						onClick: onExport,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Export"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						disabled: busy,
						onClick: onCopy,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), "Copy"]
					}),
					canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						disabled: busy,
						onClick: () => fileRef.current?.click(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {}), "Import"]
					}) : null
				]
			}),
			canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileRef,
				type: "file",
				accept: "application/json,.json",
				className: "hidden",
				onChange: onFile
			}) : null
		]
	});
}
function usePondData() {
	const selfHosted = isSelfHosted();
	const [rev, setRev] = (0, import_react.useState)(0);
	const local = (0, import_react.useMemo)(() => selfHosted ? loadPond() : null, [selfHosted, rev]);
	const sitesQuery = useQuery({
		queryKey: pondKeys.sites,
		queryFn: () => listSites(),
		enabled: !selfHosted
	});
	const readingsQuery = useQuery({
		queryKey: pondKeys.readings,
		queryFn: () => listReadings(),
		enabled: !selfHosted
	});
	const refresh = (0, import_react.useCallback)(() => {
		if (isSelfHosted()) setRev((n) => n + 1);
	}, []);
	return {
		selfHosted,
		sites: selfHosted ? local?.sites ?? [] : sitesQuery.data ?? [],
		readings: selfHosted ? local?.readings ?? [] : readingsQuery.data ?? [],
		isLoading: selfHosted ? false : sitesQuery.isLoading || readingsQuery.isLoading,
		error: selfHosted ? null : sitesQuery.error || readingsQuery.error,
		refresh
	};
}
function PondApp() {
	const qc = useQueryClient();
	const user = useCurrentUser();
	const canEdit = isOperatorEmail(user?.primaryEmail);
	const { sites, readings, isLoading, error, selfHosted, refresh } = usePondData();
	const [panel, setPanel] = (0, import_react.useState)("main");
	const [siteFilter, setSiteFilter] = (0, import_react.useState)("all");
	const [entryOpen, setEntryOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [siteEditing, setSiteEditing] = (0, import_react.useState)(null);
	function invalidate() {
		if (selfHosted) refresh();
		else qc.invalidateQueries({ queryKey: pondKeys.all });
	}
	async function publish() {
		invalidate();
		if (!canEdit || !isSelfHosted()) return;
		const store = loadPond();
		if (!store.updatedAt) return;
		try {
			await pushSharedBoard({ data: {
				writer: OPERATOR_PASSWORD,
				updatedAt: store.updatedAt,
				sites: store.sites,
				readings: store.readings
			} });
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Saved here, but the shared log did not update");
		}
	}
	(0, import_react.useEffect)(() => {
		if (!isSelfHosted()) return;
		let stop = false;
		async function pull() {
			const remote = await fetchBoard();
			if (stop || !remote) return;
			const decision = reconcile(loadPond(), remote, canEdit);
			if (decision.action === "pull") {
				replacePond(decision.store);
				if (!stop) refresh();
			} else if (decision.action === "push") {
				replacePond(decision.store);
				try {
					await pushSharedBoard({ data: {
						writer: OPERATOR_PASSWORD,
						updatedAt: decision.store.updatedAt || (/* @__PURE__ */ new Date()).toISOString(),
						sites: decision.store.sites,
						readings: decision.store.readings
					} });
					if (!stop) refresh();
				} catch {}
			}
		}
		pull();
		const timer = window.setInterval(() => void pull(), 2e4);
		window.addEventListener("focus", pull);
		return () => {
			stop = true;
			window.clearInterval(timer);
			window.removeEventListener("focus", pull);
		};
	}, [canEdit, refresh]);
	function openAdd() {
		setEditing(null);
		setEntryOpen(true);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-background pb-24",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-40 bg-primary text-primary-foreground shadow-header",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-lg font-bold leading-tight tracking-tight",
							children: "YBP PondWatch"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[0.7rem] leading-tight text-primary-foreground/90",
							children: "Environmental & Engineering"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex shrink-0 items-center gap-1.5",
						children: [
							canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "iconSm",
								title: "Add entry",
								onClick: openAdd,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5" })
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "iconSm",
								title: "Settings",
								onClick: () => setPanel("sites"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "iconSm",
								title: "Reports",
								onClick: () => setPanel("report"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-5" })
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-3xl px-3 py-3.5 sm:px-4",
				children: [
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger",
						children: error instanceof Error ? error.message : "Could not load pond data."
					}) : null,
					panel === "main" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MainPanel, {
						sites,
						readings,
						siteFilter,
						loading: isLoading,
						canEdit,
						onEdit: (r) => {
							if (!canEdit) return;
							setEditing(r);
							setEntryOpen(true);
						},
						onDelete: async (id) => {
							if (!canEdit) return;
							if (!confirm("Delete this entry?")) return;
							if (selfHosted) localDeleteReading(id);
							else await deleteReading({ data: { id } });
							publish();
							toast.success("Entry deleted");
						}
					}) : null,
					panel === "sites" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SitesPanel, {
						sites,
						editing: canEdit ? siteEditing : null,
						canEdit,
						selfHosted,
						onBack: () => setPanel("main"),
						onEdit: (s) => {
							if (!canEdit) return;
							setSiteEditing(s);
						},
						onCloseEdit: () => setSiteEditing(null),
						onSaved: () => {
							setSiteEditing(null);
							publish();
						}
					}) : null,
					panel === "report" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportPanel, {
						sites,
						readings,
						onBack: () => setPanel("main")
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgb(26_46_34_/_0.06)] print:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl overflow-x-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavTab, {
						active: siteFilter === "all" && panel === "main",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "mx-auto size-4" }),
						label: "All",
						onClick: () => {
							setSiteFilter("all");
							setPanel("main");
						}
					}), sites.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavTab, {
						active: siteFilter === s.id && panel === "main",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Droplets, { className: "mx-auto size-4" }),
						label: s.name.length > 10 ? `${s.name.slice(0, 9)}…` : s.name,
						onClick: () => {
							setSiteFilter(s.id);
							setPanel("main");
						}
					}, s.id))]
				})
			}),
			entryOpen && canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntryModal, {
				sites,
				currentSiteId: siteFilter === "all" ? sites[0]?.id : siteFilter,
				editing,
				onClose: () => {
					setEntryOpen(false);
					setEditing(null);
				},
				onSaved: () => {
					setEntryOpen(false);
					setEditing(null);
					publish();
				}
			}) : null
		]
	});
}
function NavTab({ active, icon, label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: cn("min-w-[76px] flex-1 px-2 pt-2.5 pb-2 text-center text-[0.72rem] font-semibold whitespace-nowrap", active ? "text-primary" : "text-muted-foreground"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mb-0.5 block",
			children: icon
		}), label]
	});
}
function SectionTitle({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "mt-3.5 mb-2 px-1 text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase",
		children
	});
}
function StatusBadge({ kind }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("ml-1.5 inline-block rounded px-1.5 py-px align-middle text-[0.65rem] font-bold", kind === "crit" ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning"),
		children: kind === "crit" ? "CRITICAL" : "MODERATE"
	});
}
function ClarityValue({ site, clarity, unit }) {
	const status = getQualityStatus(site, clarity, unit);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("tabular-nums", status === "crit" && "font-bold text-danger"),
		children: [
			clarity,
			" ",
			unit,
			status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { kind: status }) : null
		]
	});
}
function LevelValue({ site, level }) {
	const status = getLevelStatus(site, level);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("tabular-nums", status === "crit" && "font-bold text-danger", status === "mod" && "font-bold text-warning"),
		children: [
			level,
			"\"",
			status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { kind: status }) : null
		]
	});
}
function MainPanel({ sites, readings, siteFilter, loading, canEdit, onEdit, onDelete }) {
	const sitesToShow = siteFilter === "all" ? sites : sites.filter((s) => s.id === siteFilter);
	const siteById = (0, import_react.useMemo)(() => new Map(sites.map((s) => [s.id, s])), [sites]);
	const history = (0, import_react.useMemo)(() => {
		return [...siteFilter === "all" ? readings : readings.filter((r) => r.siteId === siteFilter)].sort((a, b) => (b.ts || b.date).localeCompare(a.ts || a.date));
	}, [readings, siteFilter]);
	const historyTitle = siteFilter === "all" ? "All History" : `${siteById.get(siteFilter)?.name ?? ""} History`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-1 flex items-center justify-between gap-2 px-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase",
				children: "Most Recent"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "origin-right scale-90 [&_span]:max-w-[7rem] [&_span]:truncate [&_button]:text-primary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
			})]
		}),
		!canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-2.5 rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground",
			children: "View only. You see every pond and reading the operator saves, including on another phone."
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 gap-2.5 sm:grid-cols-2",
			children: [
				loading && sites.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-xl bg-card p-8 text-center text-sm text-muted-foreground shadow-border",
					children: "Loading ponds…"
				}) : null,
				!loading && sitesToShow.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-card p-8 text-center text-sm text-muted-foreground shadow-border",
					children: ["No sites yet.", canEdit ? " Tap the gear to add one." : ""]
				}) : null,
				sitesToShow.map((site) => {
					const latest = readings.filter((r) => r.siteId === site.id).sort((a, b) => (b.ts || "").localeCompare(a.ts || ""))[0];
					const tone = worstCardStatus(site, latest);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: cn("rounded-xl bg-card py-3.5 pr-4 pl-4 shadow-border", "border-l-[5px]", tone === "crit" ? "border-l-danger" : tone === "mod" ? "border-l-warning" : "border-l-primary"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mb-1.5 text-[1.05rem] font-bold text-primary-dark",
								children: site.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-[110px] flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[0.72rem] text-muted-foreground uppercase",
										children: "Clarity (TSS)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[1.15rem] font-bold",
										children: latest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClarityValue, {
											site,
											clarity: latest.clarity,
											unit: latest.unit
										}) : "—"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-[110px] flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[0.72rem] text-muted-foreground uppercase",
										children: "Water Level"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[1.15rem] font-bold",
										children: latest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelValue, {
											site,
											level: latest.level
										}) : "—"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted-foreground",
								children: latest ? formatTimestamp(latest.ts) : "No readings yet"
							})
						]
					}, site.id);
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionTitle, { children: [historyTitle, history.length ? ` · ${history.length}` : ""] }),
		history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl bg-card p-8 text-center text-sm text-muted-foreground shadow-border",
			children: ["No entries yet.", canEdit ? " Tap + to add one." : ""]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: history.map((r) => {
				const site = siteById.get(r.siteId);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-2.5 rounded-[10px] bg-card px-3.5 py-3 shadow-border",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[0.95rem] font-semibold",
								children: [siteFilter === "all" ? `${site?.name ?? "?"} · ` : null, r.date]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: formatTimestamp(r.ts)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-0.5 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClarityValue, {
										site,
										clarity: r.clarity,
										unit: r.unit
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-muted-foreground",
										children: " · "
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelValue, {
										site,
										level: r.level
									})
								]
							})
						]
					}), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex shrink-0 flex-col gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "edit",
							size: "sm",
							onClick: () => onEdit(r),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-3" }), "Edit"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "danger",
							size: "sm",
							onClick: () => onDelete(r.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3" }), "Del"]
						})]
					}) : null]
				}, r.id);
			})
		})
	] });
}
function FieldSelect({ id, value, onChange, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		id,
		value,
		onChange: (e) => onChange(e.target.value),
		className: "h-11 w-full rounded-lg border border-border bg-card px-3 text-base text-foreground focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-ring",
		children
	});
}
function EntryModal({ sites, currentSiteId, editing, onClose, onSaved }) {
	const initialSite = editing?.siteId || currentSiteId || sites[0]?.id || "";
	const initialSiteObj = sites.find((s) => s.id === initialSite);
	const [siteId, setSiteId] = (0, import_react.useState)(initialSite);
	const [date, setDate] = (0, import_react.useState)(editing?.date || todayEST());
	const [clarity, setClarity] = (0, import_react.useState)(editing ? String(editing.clarity) : "");
	const [unit, setUnit] = (0, import_react.useState)(editing?.unit || initialSiteObj?.unit || "mg/L");
	const [level, setLevel] = (0, import_react.useState)(editing ? String(editing.level) : "");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const save = useMutation({
		mutationFn: async () => {
			const c = parseFloat(clarity);
			const l = parseFloat(level);
			if (!siteId || !date || Number.isNaN(c) || Number.isNaN(l)) throw new Error("Please fill all fields with valid numbers");
			const payload = {
				siteId,
				date,
				clarity: c,
				unit,
				level: l
			};
			if (isSelfHosted()) {
				if (editing) localUpdateReading({
					id: editing.id,
					...payload
				});
				else localAddReading(payload);
				return;
			}
			if (editing) await updateReading({ data: {
				id: editing.id,
				...payload
			} });
			else await addReading({ data: payload });
		},
		onSuccess: () => {
			toast.success(editing ? "Entry updated" : "Entry saved");
			onSaved();
		},
		onError: (err) => toast.error(err instanceof Error ? err.message : "Save failed"),
		onSettled: () => setBusy(false)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 sm:items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-t-2xl bg-card px-4 pt-5 pb-7 sm:m-5 sm:rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "float-right text-2xl leading-none text-muted-foreground",
					"aria-label": "Close",
					children: "×"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mb-3.5 text-lg font-semibold text-primary-dark",
					children: editing ? "Edit Entry" : "Add New Entry"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "entrySite",
					children: "Site"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldSelect, {
					id: "entrySite",
					value: siteId,
					onChange: (v) => {
						setSiteId(v);
						const s = sites.find((x) => x.id === v);
						if (s && !editing) setUnit(s.unit);
					},
					children: sites.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: s.id,
						children: s.name
					}, s.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "entryDate",
						children: "Date"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "entryDate",
						type: "date",
						value: date,
						onChange: (e) => setDate(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "entryClarity",
						children: "Clarity (TSS)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "entryClarity",
						type: "number",
						step: "any",
						min: 0,
						inputMode: "decimal",
						placeholder: "0.14",
						value: clarity,
						onChange: (e) => setClarity(e.target.value)
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "entryUnit",
						children: "Unit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldSelect, {
						id: "entryUnit",
						value: unit,
						onChange: (v) => setUnit(v),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "g/L",
							children: "g/L"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "mg/L",
							children: "mg/L"
						})]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "entryLevel",
						children: "Water Level (inches)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "entryLevel",
						type: "number",
						step: "0.1",
						min: 0,
						inputMode: "decimal",
						placeholder: "49.3",
						value: level,
						onChange: (e) => setLevel(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "flex-1",
						onClick: onClose,
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "flex-1",
						disabled: busy,
						onClick: () => {
							setBusy(true);
							save.mutate();
						},
						children: busy ? "Saving…" : "Save"
					})]
				})
			]
		})
	});
}
function SitesPanel({ sites, editing, canEdit, selfHosted, onBack, onEdit, onCloseEdit, onSaved }) {
	const [name, setName] = (0, import_react.useState)("");
	const [unit, setUnit] = (0, import_react.useState)("mg/L");
	const [mod, setMod] = (0, import_react.useState)("");
	const [crit, setCrit] = (0, import_react.useState)("");
	const [qCrit, setQCrit] = (0, import_react.useState)("30");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function handleAdd() {
		const trimmed = name.trim();
		if (!trimmed) return toast.error("Enter a site name");
		setBusy(true);
		try {
			if (isSelfHosted()) localAddSite({
				name: trimmed,
				unit,
				moderate: mod === "" ? null : parseFloat(mod),
				critical: crit === "" ? null : parseFloat(crit),
				qualityCritical: qCrit === "" ? 30 : parseFloat(qCrit)
			});
			else await addSite({ data: {
				name: trimmed,
				unit,
				moderate: mod === "" ? null : parseFloat(mod),
				critical: crit === "" ? null : parseFloat(crit),
				qualityCritical: qCrit === "" ? 30 : parseFloat(qCrit)
			} });
			setName("");
			setMod("");
			setCrit("");
			setQCrit("30");
			toast.success("Site added");
			onSaved();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not add site");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: onBack,
			className: "mb-3 px-1 text-sm font-semibold text-primary",
			children: "← Back to Readings"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-2 px-1 text-lg font-semibold text-primary-dark",
			children: "Settings"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackupCard, {
			canEdit,
			selfHosted,
			onImported: onSaved
		}),
		canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl bg-card p-4 shadow-border",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-[1.05rem] font-semibold text-primary-dark",
					children: "Add New Site"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "newSiteName",
					children: "Site Name"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "newSiteName",
					placeholder: "e.g. North Pond",
					value: name,
					onChange: (e) => setName(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "newSiteUnit",
					children: "Default TSS Unit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldSelect, {
					id: "newSiteUnit",
					value: unit,
					onChange: (v) => setUnit(v),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "g/L",
						children: "g/L"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "mg/L",
						children: "mg/L"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "newSiteMod",
						children: "Level Moderate (″)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "newSiteMod",
						type: "number",
						step: "0.1",
						min: 0,
						placeholder: "e.g. 18.0",
						value: mod,
						onChange: (e) => setMod(e.target.value)
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "newSiteCrit",
						children: "Level Critical (″)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "newSiteCrit",
						type: "number",
						step: "0.1",
						min: 0,
						placeholder: "e.g. 30.0",
						value: crit,
						onChange: (e) => setCrit(e.target.value)
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "newSiteQ",
						children: "Quality Critical (mg/L)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "newSiteQ",
						type: "number",
						step: "any",
						min: 0,
						value: qCrit,
						onChange: (e) => setQCrit(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-2 w-full",
					disabled: busy,
					onClick: handleAdd,
					children: "Add Site"
				})
			]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3.5 rounded-xl bg-card p-4 shadow-border",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-[1.05rem] font-semibold text-primary-dark",
				children: canEdit ? "Manage Sites" : "Sites"
			}), sites.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-6 text-center text-sm text-muted-foreground",
				children: "No sites."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: sites.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-2 rounded-[10px] bg-muted/50 px-3.5 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-semibold",
							children: s.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground",
							children: ["Unit: ", s.unit]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Level Mod:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-warning",
									children: s.moderate != null ? `${s.moderate}"` : "—"
								}),
								" ",
								"· Level Crit:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-danger",
									children: s.critical != null ? `${s.critical}"` : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Quality Crit:",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-danger",
									children: s.qualityCritical != null ? `${s.qualityCritical} mg/L` : "—"
								})
							]
						})
					] }), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "edit",
							size: "sm",
							onClick: () => onEdit(s),
							children: "Edit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "danger",
							size: "sm",
							onClick: async () => {
								if (!confirm(`Delete "${s.name}" and all its readings?`)) return;
								if (isSelfHosted()) localDeleteSite(s.id);
								else await deleteSite({ data: { id: s.id } });
								toast.success("Site deleted");
								onSaved();
							},
							children: "Del"
						})]
					}) : null]
				}, s.id))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			className: "mt-3.5 w-full",
			onClick: onBack,
			children: "← Back to Readings"
		}),
		editing && canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteEditModal, {
			site: editing,
			onClose: onCloseEdit,
			onSaved
		}) : null
	] });
}
function SiteEditModal({ site, onClose, onSaved }) {
	const [name, setName] = (0, import_react.useState)(site.name);
	const [unit, setUnit] = (0, import_react.useState)(site.unit);
	const [mod, setMod] = (0, import_react.useState)(site.moderate != null ? String(site.moderate) : "");
	const [crit, setCrit] = (0, import_react.useState)(site.critical != null ? String(site.critical) : "");
	const [qCrit, setQCrit] = (0, import_react.useState)(site.qualityCritical != null ? String(site.qualityCritical) : "");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function save() {
		const trimmed = name.trim();
		if (!trimmed) return toast.error("Name required");
		setBusy(true);
		try {
			if (isSelfHosted()) localUpdateSite({
				id: site.id,
				name: trimmed,
				unit,
				moderate: mod === "" ? null : parseFloat(mod),
				critical: crit === "" ? null : parseFloat(crit),
				qualityCritical: qCrit === "" ? null : parseFloat(qCrit)
			});
			else await updateSite({ data: {
				id: site.id,
				name: trimmed,
				unit,
				moderate: mod === "" ? null : parseFloat(mod),
				critical: crit === "" ? null : parseFloat(crit),
				qualityCritical: qCrit === "" ? null : parseFloat(qCrit)
			} });
			toast.success("Site updated");
			onSaved();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not update site");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 sm:items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-t-2xl bg-card px-4 pt-5 pb-7 sm:m-5 sm:rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "float-right text-2xl leading-none text-muted-foreground",
					"aria-label": "Close",
					children: "×"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mb-3.5 text-lg font-semibold text-primary-dark",
					children: "Edit Site"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "editSiteName",
					children: "Site Name"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "editSiteName",
					value: name,
					onChange: (e) => setName(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "editSiteUnit",
					children: "Default Unit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldSelect, {
					id: "editSiteUnit",
					value: unit,
					onChange: (v) => setUnit(v),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "g/L",
						children: "g/L"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "mg/L",
						children: "mg/L"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Level Moderate (″)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						step: "0.1",
						min: 0,
						value: mod,
						onChange: (e) => setMod(e.target.value)
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Level Critical (″)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						step: "0.1",
						min: 0,
						value: crit,
						onChange: (e) => setCrit(e.target.value)
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Quality Critical (mg/L)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						step: "any",
						min: 0,
						value: qCrit,
						onChange: (e) => setQCrit(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 mb-3 text-xs text-muted-foreground",
					children: [
						"Level turns ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-warning",
							children: "orange"
						}),
						" above Moderate and",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-danger",
							children: "red"
						}),
						" above Critical.",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"Clarity turns ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-danger",
							children: "red"
						}),
						" when above Quality Critical (mg/L)."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "flex-1",
						onClick: onClose,
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "flex-1",
						disabled: busy,
						onClick: save,
						children: busy ? "Saving…" : "Save"
					})]
				})
			]
		})
	});
}
function ReportPanel({ sites, readings, onBack }) {
	const [checked, setChecked] = (0, import_react.useState)(() => sites.map((s) => s.id));
	const [start, setStart] = (0, import_react.useState)(todayEST());
	const [end, setEnd] = (0, import_react.useState)(todayEST());
	const [generated, setGenerated] = (0, import_react.useState)(false);
	const siteById = (0, import_react.useMemo)(() => new Map(sites.map((s) => [s.id, s])), [sites]);
	const reportReadings = (0, import_react.useMemo)(() => {
		if (!generated) return [];
		return readings.filter((r) => checked.includes(r.siteId) && r.date >= start && r.date <= end).sort((a, b) => a.date.localeCompare(b.date) || (a.ts || "").localeCompare(b.ts || ""));
	}, [
		generated,
		readings,
		checked,
		start,
		end
	]);
	function generate() {
		if (checked.length === 0) return toast.error("Select at least one site");
		if (!start || !end) return toast.error("Select start and end dates");
		if (start > end) return toast.error("Start date must be before end date");
		setGenerated(true);
	}
	const bySite = {};
	reportReadings.forEach((r) => {
		(bySite[r.siteId] ??= []).push(r);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: onBack,
			className: "no-print mb-3 px-1 text-sm font-semibold text-primary",
			children: "← Back to Readings"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "no-print rounded-xl bg-card p-4 shadow-border",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-[1.05rem] font-semibold text-primary-dark",
					children: "Generate Printable Report"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Select Sites to Include" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-3 max-h-40 overflow-y-auto rounded-lg border border-border p-2",
					children: sites.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 px-1 py-1.5 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							className: "size-4 accent-primary",
							checked: checked.includes(s.id),
							onChange: (e) => setChecked((prev) => e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id))
						}), s.name]
					}, s.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "reportStart",
						children: "Start Date"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "reportStart",
						type: "date",
						value: start,
						onChange: (e) => setStart(e.target.value)
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "reportEnd",
						children: "End Date"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "reportEnd",
						type: "date",
						value: end,
						onChange: (e) => setEnd(e.target.value)
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "flex-1",
						onClick: generate,
						children: "Generate"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "blue",
						className: "flex-1",
						onClick: () => window.print(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "size-4" }), "Print"]
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3.5 rounded-xl bg-card p-4 shadow-border",
			children: !generated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-8 text-center text-sm text-muted-foreground",
				children: "Select sites and dates, then generate a report."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportOutput, {
				sites: checked.map((id) => siteById.get(id)?.name || id),
				start,
				end,
				readings: reportReadings,
				siteById,
				bySite
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			className: "no-print mt-3 w-full",
			onClick: onBack,
			children: "← Back"
		})
	] });
}
function ReportOutput({ sites, start, end, readings, siteById, bySite }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 border-b-2 border-primary pb-3 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-lg font-bold text-primary",
			children: "YBP PondWatch Report"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-[0.85rem] text-muted-foreground",
			children: [
				"York Building Products · Environmental & Engineering",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
				"Sites: ",
				sites.join(", "),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
				"Period: ",
				start,
				" to ",
				end,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
				"Generated: ",
				formatTimestamp((/* @__PURE__ */ new Date()).toISOString())
			]
		})]
	}), readings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-6 text-center text-sm text-muted-foreground",
		children: "No readings found for the selected criteria."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full border-collapse text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "bg-primary-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-2 py-2 text-left",
						children: "Date / Time (ET)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-2 py-2 text-left",
						children: "Site"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-2 py-2 text-left",
						children: "Clarity"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-2 py-2 text-left",
						children: "Level"
					})
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: readings.map((r) => {
				const s = siteById.get(r.siteId);
				const timeOnly = formatTimestamp(r.ts).split("·")[1] || "";
				const q = getQualityStatus(s, r.clarity, r.unit);
				const l = getLevelStatus(s, r.level);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "border-b border-border px-2 py-1.5",
						children: [
							r.date,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: timeOnly
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "border-b border-border px-2 py-1.5",
						children: s?.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: cn("border-b border-border px-2 py-1.5 tabular-nums", q === "crit" && "font-bold text-danger"),
						children: [
							r.clarity,
							" ",
							r.unit
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: cn("border-b border-border px-2 py-1.5 tabular-nums", l === "crit" && "font-bold text-danger", l === "mod" && "font-bold text-warning"),
						children: [r.level, "\""]
					})
				] }, r.id);
			}) })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mt-5 mb-2.5 text-base font-semibold text-primary",
			children: "Summary"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full border-collapse text-[0.85rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "bg-primary-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-1.5 py-1.5 text-left",
						children: "Site"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-1.5 py-1.5 text-left",
						children: "#"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-1.5 py-1.5 text-left",
						children: "Avg Clarity"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-1.5 py-1.5 text-left",
						children: "Avg Level"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "border-b border-border px-1.5 py-1.5 text-left",
						children: "Min / Max Level"
					})
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: Object.keys(bySite).map((sid) => {
				const list = bySite[sid];
				const s = siteById.get(sid);
				const avgC = (list.reduce((a, r) => a + r.clarity, 0) / list.length).toFixed(2);
				const avgL = (list.reduce((a, r) => a + r.level, 0) / list.length).toFixed(1);
				const minL = Math.min(...list.map((r) => r.level)).toFixed(1);
				const maxL = Math.max(...list.map((r) => r.level)).toFixed(1);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "border-b border-border px-1.5 py-1.5",
						children: s?.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "border-b border-border px-1.5 py-1.5",
						children: list.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "border-b border-border px-1.5 py-1.5 tabular-nums",
						children: [
							avgC,
							" ",
							list[0].unit
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "border-b border-border px-1.5 py-1.5 tabular-nums",
						children: [avgL, "\""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "border-b border-border px-1.5 py-1.5 tabular-nums",
						children: [
							minL,
							"\" / ",
							maxL,
							"\""
						]
					})
				] }, sid);
			}) })]
		})
	] })] });
}
function Home() {
	const [ready, setReady] = (0, import_react.useState)(false);
	const { user, isPending } = useCurrentUserState();
	(0, import_react.useEffect)(() => setReady(true), []);
	if (!ready || isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PondSkeleton, {});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PondApp, {});
}
function PondSkeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "bg-primary px-4 py-3 text-primary-foreground shadow-header",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-3xl items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-lg font-bold leading-tight",
					children: "YBP PondWatch"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-0.5 text-[0.7rem] text-primary-foreground/90",
					children: "Environmental & Engineering"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-10 rounded-lg bg-white/15" })]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-3xl px-3 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-2 text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase",
					children: "Most Recent"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2.5 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-32 rounded-xl bg-card shadow-border" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-32 rounded-xl bg-card shadow-border" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 mb-2 text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase",
					children: "History"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-20 rounded-xl bg-card shadow-border" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-20 rounded-xl bg-card shadow-border" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-20 rounded-xl bg-card shadow-border" })
					]
				})
			]
		})]
	});
}
//#endregion
export { Home as component };
