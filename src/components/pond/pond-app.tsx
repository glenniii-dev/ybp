import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Copy,
  Download,
  Droplets,
  FileText,
  LayoutGrid,
  Pencil,
  Plus,
  Printer,
  Settings,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { OPERATOR_PASSWORD, isOperatorEmail } from "@/lib/pond/credentials";
import { reconcile } from "@/lib/pond/board";
import { isSelfHosted } from "@/lib/pond/host";
import {
  localAddReading,
  localAddSite,
  localDeleteReading,
  localDeleteSite,
  localExportPond,
  localImportPond,
  localUpdateReading,
  localUpdateSite,
  loadPond,
  replacePond,
} from "@/lib/pond/local-data";
import {
  addReading,
  addSite,
  deleteReading,
  deleteSite,
  exportPondData,
  importPondData,
  listReadings,
  listSites,
  pushSharedBoard,
  pullSharedBoard,
  updateReading,
  updateSite,
} from "@/lib/pond/server";
import { pondKeys } from "@/lib/pond/query";
import { formatTimestamp, todayEST } from "@/lib/pond/time";
import { getLevelStatus, getQualityStatus, worstCardStatus } from "@/lib/pond/status";
import type { Reading, Site, TssUnit } from "@/lib/pond/types";

type Panel = "main" | "sites" | "report";
type SiteFilter = "all" | string;

function backupFilename() {
  return `YBP-PondWatch-${todayEST()}.json`;
}

async function downloadBackup(selfHosted: boolean) {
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

function BackupCard({
  canEdit,
  selfHosted,
  onImported,
}: {
  canEdit: boolean;
  selfHosted: boolean;
  onImported: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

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

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !canEdit) return;
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { sites?: unknown; readings?: unknown };
      if (!parsed || !Array.isArray(parsed.sites) || !Array.isArray(parsed.readings)) {
        throw new Error("That file is not a PondWatch backup.");
      }
      const ok = confirm(
        `Replace all current ponds and readings with this file?\n\n${parsed.sites.length} ponds, ${parsed.readings.length} readings.\n\nThis cannot be undone.`,
      );
      if (!ok) return;
      const result = selfHosted
        ? localImportPond({ sites: parsed.sites as never, readings: parsed.readings as never })
        : await importPondData({
            data: { sites: parsed.sites, readings: parsed.readings },
          });
      toast.success(`Imported ${result.sites} ponds and ${result.readings} readings`);
      onImported();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mb-3 rounded-xl bg-card p-3.5 shadow-border print:hidden">
      <h2 className="text-[0.95rem] font-semibold text-primary-dark">Save data</h2>
      <p className="mt-1 text-xs leading-snug text-muted-foreground">
        {canEdit
          ? "Export every pond and reading. Import replaces the shared log, so guest phones see the file too."
          : "Download a copy of the shared log. Import is for the operator account only."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={onExport}>
          <Download />
          Export
        </Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={onCopy}>
          <Copy />
          Copy
        </Button>
        {canEdit ? (
          <Button size="sm" variant="outline" disabled={busy} onClick={() => fileRef.current?.click()}>
            <Upload />
            Import
          </Button>
        ) : null}
      </div>
      {canEdit ? (
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={onFile}
        />
      ) : null}
    </section>
  );
}

function usePondData() {
  const selfHosted = isSelfHosted();
  const [rev, setRev] = useState(0);
  const local = useMemo(() => (selfHosted ? loadPond() : null), [selfHosted, rev]);
  const sitesQuery = useQuery({
    queryKey: pondKeys.sites,
    queryFn: () => listSites(),
    enabled: !selfHosted,
  });
  const readingsQuery = useQuery({
    queryKey: pondKeys.readings,
    queryFn: () => listReadings(),
    enabled: !selfHosted,
  });
  const refresh = useCallback(() => {
    if (isSelfHosted()) setRev((n) => n + 1);
  }, []);
  return {
    selfHosted,
    sites: selfHosted ? (local?.sites ?? []) : (sitesQuery.data ?? []),
    readings: selfHosted ? (local?.readings ?? []) : (readingsQuery.data ?? []),
    isLoading: selfHosted ? false : sitesQuery.isLoading || readingsQuery.isLoading,
    error: selfHosted ? null : sitesQuery.error || readingsQuery.error,
    refresh,
  };
}

export function PondApp() {
  const qc = useQueryClient();
  const user = useCurrentUser();
  const canEdit = isOperatorEmail(user?.primaryEmail);
  const { sites, readings, isLoading, error, selfHosted, refresh } = usePondData();
  const [panel, setPanel] = useState<Panel>("main");
  const [siteFilter, setSiteFilter] = useState<SiteFilter>("all");
  const [entryOpen, setEntryOpen] = useState(false);
  const [editing, setEditing] = useState<Reading | null>(null);
  const [siteEditing, setSiteEditing] = useState<Site | null>(null);

  function invalidate() {
    if (selfHosted) refresh();
    else void qc.invalidateQueries({ queryKey: pondKeys.all });
  }

  async function publish() {
    invalidate();
    if (!canEdit || !isSelfHosted()) return;
    const store = loadPond();
    if (!store.updatedAt) return;
    try {
      await pushSharedBoard({
        data: {
          writer: OPERATOR_PASSWORD,
          updatedAt: store.updatedAt,
          sites: store.sites,
          readings: store.readings,
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Saved here, but the shared log did not update");
    }
  }

  useEffect(() => {
    if (!isSelfHosted()) return;
    let stop = false;
    async function pull() {
      const remote = await pullSharedBoard();
      if (stop || !remote) return;
      const decision = reconcile(loadPond(), remote, canEdit);
      if (decision.action === "pull") {
        replacePond(decision.store);
        if (!stop) refresh();
      } else if (decision.action === "push") {
        replacePond(decision.store);
        try {
          await pushSharedBoard({
            data: {
              writer: OPERATOR_PASSWORD,
              updatedAt: decision.store.updatedAt || new Date().toISOString(),
              sites: decision.store.sites,
              readings: decision.store.readings,
            },
          });
          if (!stop) refresh();
        } catch {
          /* keep the phone copy; the next refresh tries again */
        }
      }
    }
    void pull();
    const timer = window.setInterval(() => void pull(), 20000);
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

  return (
    <div className="min-h-dvh bg-background pb-24">
      <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-header">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold leading-tight tracking-tight">
              YBP PondWatch
            </h1>
            <p className="text-[0.7rem] leading-tight text-primary-foreground/90">
              Environmental & Engineering
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {canEdit ? (
              <Button variant="ghost" size="iconSm" title="Add entry" onClick={openAdd}>
                <Plus className="size-5" />
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="iconSm"
              title="Settings"
              onClick={() => setPanel("sites")}
            >
              <Settings className="size-5" />
            </Button>
            <Button
              variant="ghost"
              size="iconSm"
              title="Reports"
              onClick={() => setPanel("report")}
            >
              <FileText className="size-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-3 py-3.5 sm:px-4">
        {error ? (
          <p className="mb-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
            {error instanceof Error ? error.message : "Could not load pond data."}
          </p>
        ) : null}

        {panel === "main" ? (
          <MainPanel
            sites={sites}
            readings={readings}
            siteFilter={siteFilter}
            loading={isLoading}
            canEdit={canEdit}
            onEdit={(r) => {
              if (!canEdit) return;
              setEditing(r);
              setEntryOpen(true);
            }}
            onDelete={async (id) => {
              if (!canEdit) return;
              if (!confirm("Delete this entry?")) return;
              if (selfHosted) localDeleteReading(id);
              else await deleteReading({ data: { id } });
              void publish();
              toast.success("Entry deleted");
            }}
          />
        ) : null}

        {panel === "sites" ? (
          <SitesPanel
            sites={sites}
            editing={canEdit ? siteEditing : null}
            canEdit={canEdit}
            selfHosted={selfHosted}
            onBack={() => setPanel("main")}
            onEdit={(s) => {
              if (!canEdit) return;
              setSiteEditing(s);
            }}
            onCloseEdit={() => setSiteEditing(null)}
            onSaved={() => {
              setSiteEditing(null);
              void publish();
            }}
          />
        ) : null}

        {panel === "report" ? (
          <ReportPanel sites={sites} readings={readings} onBack={() => setPanel("main")} />
        ) : null}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgb(26_46_34_/_0.06)] print:hidden">
        <div className="mx-auto flex max-w-3xl overflow-x-auto">
          <NavTab
            active={siteFilter === "all" && panel === "main"}
            icon={<LayoutGrid className="mx-auto size-4" />}
            label="All"
            onClick={() => {
              setSiteFilter("all");
              setPanel("main");
            }}
          />
          {sites.map((s) => (
            <NavTab
              key={s.id}
              active={siteFilter === s.id && panel === "main"}
              icon={<Droplets className="mx-auto size-4" />}
              label={s.name.length > 10 ? `${s.name.slice(0, 9)}…` : s.name}
              onClick={() => {
                setSiteFilter(s.id);
                setPanel("main");
              }}
            />
          ))}
          <NavTab
            active={panel === "sites"}
            icon={<Settings className="mx-auto size-4" />}
            label="Settings"
            onClick={() => setPanel("sites")}
          />
        </div>
      </nav>

      {entryOpen && canEdit ? (
        <EntryModal
          sites={sites}
          currentSiteId={siteFilter === "all" ? sites[0]?.id : siteFilter}
          editing={editing}
          onClose={() => {
            setEntryOpen(false);
            setEditing(null);
          }}
          onSaved={() => {
            setEntryOpen(false);
            setEditing(null);
            void publish();
          }}
        />
      ) : null}
    </div>
  );
}

function NavTab({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-w-[76px] flex-1 px-2 pt-2.5 pb-2 text-center text-[0.72rem] font-semibold whitespace-nowrap",
        active ? "text-primary" : "text-muted-foreground",
      )}
    >
      <span className="mb-0.5 block">{icon}</span>
      {label}
    </button>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mt-3.5 mb-2 px-1 text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase">
      {children}
    </h2>
  );
}

function StatusBadge({ kind }: { kind: "mod" | "crit" }) {
  return (
    <span
      className={cn(
        "ml-1.5 inline-block rounded px-1.5 py-px align-middle text-[0.65rem] font-bold",
        kind === "crit" ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning",
      )}
    >
      {kind === "crit" ? "CRITICAL" : "MODERATE"}
    </span>
  );
}

function ClarityValue({ site, clarity, unit }: { site?: Site; clarity: number; unit: string }) {
  const status = getQualityStatus(site, clarity, unit);
  return (
    <span className={cn("tabular-nums", status === "crit" && "font-bold text-danger")}>
      {clarity} {unit}
      {status ? <StatusBadge kind={status} /> : null}
    </span>
  );
}

function LevelValue({ site, level }: { site?: Site; level: number }) {
  const status = getLevelStatus(site, level);
  return (
    <span
      className={cn(
        "tabular-nums",
        status === "crit" && "font-bold text-danger",
        status === "mod" && "font-bold text-warning",
      )}
    >
      {level}"{status ? <StatusBadge kind={status} /> : null}
    </span>
  );
}

function MainPanel({
  sites,
  readings,
  siteFilter,
  loading,
  canEdit,
  onEdit,
  onDelete,
}: {
  sites: Site[];
  readings: Reading[];
  siteFilter: SiteFilter;
  loading: boolean;
  canEdit: boolean;
  onEdit: (r: Reading) => void;
  onDelete: (id: string) => void;
}) {
  const sitesToShow = siteFilter === "all" ? sites : sites.filter((s) => s.id === siteFilter);
  const siteById = useMemo(() => new Map(sites.map((s) => [s.id, s])), [sites]);

  const history = useMemo(() => {
    const list = siteFilter === "all" ? readings : readings.filter((r) => r.siteId === siteFilter);
    return [...list].sort((a, b) => (b.ts || b.date).localeCompare(a.ts || a.date));
  }, [readings, siteFilter]);

  const historyTitle =
    siteFilter === "all" ? "All History" : `${siteById.get(siteFilter)?.name ?? ""} History`;

  return (
    <>
      <div className="mb-1 flex items-center justify-between gap-2 px-1">
        <p className="text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase">
          Most Recent
        </p>
        <div className="origin-right scale-90 [&_span]:max-w-[7rem] [&_span]:truncate [&_button]:text-primary">
          <UserButton />
        </div>
      </div>
      {!canEdit ? (
        <p className="mb-2.5 rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
          View only. You see every pond and reading the operator saves, including on another phone.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {loading && sites.length === 0 ? (
          <div className="rounded-xl bg-card p-8 text-center text-sm text-muted-foreground shadow-border">
            Loading ponds…
          </div>
        ) : null}
        {!loading && sitesToShow.length === 0 ? (
          <div className="rounded-xl bg-card p-8 text-center text-sm text-muted-foreground shadow-border">
            No sites yet.{canEdit ? " Tap the gear to add one." : ""}
          </div>
        ) : null}
        {sitesToShow.map((site) => {
          const latest = readings
            .filter((r) => r.siteId === site.id)
            .sort((a, b) => (b.ts || "").localeCompare(a.ts || ""))[0];
          const tone = worstCardStatus(site, latest);
          return (
            <article
              key={site.id}
              className={cn(
                "rounded-xl bg-card py-3.5 pr-4 pl-4 shadow-border",
                "border-l-[5px]",
                tone === "crit"
                  ? "border-l-danger"
                  : tone === "mod"
                    ? "border-l-warning"
                    : "border-l-primary",
              )}
            >
              <h3 className="mb-1.5 text-[1.05rem] font-bold text-primary-dark">{site.name}</h3>
              <div className="flex flex-wrap gap-4">
                <div className="min-w-[110px] flex-1">
                  <div className="text-[0.72rem] text-muted-foreground uppercase">Clarity (TSS)</div>
                  <div className="text-[1.15rem] font-bold">
                    {latest ? (
                      <ClarityValue site={site} clarity={latest.clarity} unit={latest.unit} />
                    ) : (
                      "—"
                    )}
                  </div>
                </div>
                <div className="min-w-[110px] flex-1">
                  <div className="text-[0.72rem] text-muted-foreground uppercase">Water Level</div>
                  <div className="text-[1.15rem] font-bold">
                    {latest ? <LevelValue site={site} level={latest.level} /> : "—"}
                  </div>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {latest ? formatTimestamp(latest.ts) : "No readings yet"}
              </p>
            </article>
          );
        })}
      </div>

      <SectionTitle>
        {historyTitle}
        {history.length ? ` · ${history.length}` : ""}
      </SectionTitle>
      {history.length === 0 ? (
        <div className="rounded-xl bg-card p-8 text-center text-sm text-muted-foreground shadow-border">
          No entries yet.{canEdit ? " Tap + to add one." : ""}
        </div>
      ) : (
        <ul className="space-y-2">
          {history.map((r) => {
            const site = siteById.get(r.siteId);
            return (
              <li
                key={r.id}
                className="flex items-start justify-between gap-2.5 rounded-[10px] bg-card px-3.5 py-3 shadow-border"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[0.95rem] font-semibold">
                    {siteFilter === "all" ? `${site?.name ?? "?"} · ` : null}
                    {r.date}
                  </div>
                  <div className="text-xs text-muted-foreground">{formatTimestamp(r.ts)}</div>
                  <div className="mt-0.5 text-sm">
                    <ClarityValue site={site} clarity={r.clarity} unit={r.unit} />
                    <span className="text-muted-foreground"> · </span>
                    <LevelValue site={site} level={r.level} />
                  </div>
                </div>
                {canEdit ? (
                  <div className="flex shrink-0 flex-col gap-1">
                    <Button variant="edit" size="sm" onClick={() => onEdit(r)}>
                      <Pencil className="size-3" />
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => onDelete(r.id)}>
                      <Trash2 className="size-3" />
                      Del
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function FieldSelect({
  id,
  value,
  onChange,
  children,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 w-full rounded-lg border border-border bg-card px-3 text-base text-foreground focus-visible:border-transparent focus-visible:outline-2 focus-visible:outline-ring"
    >
      {children}
    </select>
  );
}

function EntryModal({
  sites,
  currentSiteId,
  editing,
  onClose,
  onSaved,
}: {
  sites: Site[];
  currentSiteId?: string;
  editing: Reading | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const initialSite = editing?.siteId || currentSiteId || sites[0]?.id || "";
  const initialSiteObj = sites.find((s) => s.id === initialSite);
  const [siteId, setSiteId] = useState(initialSite);
  const [date, setDate] = useState(editing?.date || todayEST());
  const [clarity, setClarity] = useState(editing ? String(editing.clarity) : "");
  const [unit, setUnit] = useState<TssUnit>(editing?.unit || initialSiteObj?.unit || "mg/L");
  const [level, setLevel] = useState(editing ? String(editing.level) : "");
  const [busy, setBusy] = useState(false);

  const save = useMutation({
    mutationFn: async () => {
      const c = parseFloat(clarity);
      const l = parseFloat(level);
      if (!siteId || !date || Number.isNaN(c) || Number.isNaN(l)) {
        throw new Error("Please fill all fields with valid numbers");
      }
      const payload = { siteId, date, clarity: c, unit, level: l };
      if (isSelfHosted()) {
        if (editing) localUpdateReading({ id: editing.id, ...payload });
        else localAddReading(payload);
        return;
      }
      if (editing) await updateReading({ data: { id: editing.id, ...payload } });
      else await addReading({ data: payload });
    },
    onSuccess: () => {
      toast.success(editing ? "Entry updated" : "Entry saved");
      onSaved();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Save failed"),
    onSettled: () => setBusy(false),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-t-2xl bg-card px-4 pt-5 pb-7 sm:m-5 sm:rounded-2xl">
        <button
          type="button"
          onClick={onClose}
          className="float-right text-2xl leading-none text-muted-foreground"
          aria-label="Close"
        >
          ×
        </button>
        <h3 className="mb-3.5 text-lg font-semibold text-primary-dark">
          {editing ? "Edit Entry" : "Add New Entry"}
        </h3>
        <Label htmlFor="entrySite">Site</Label>
        <FieldSelect
          id="entrySite"
          value={siteId}
          onChange={(v) => {
            setSiteId(v);
            const s = sites.find((x) => x.id === v);
            if (s && !editing) setUnit(s.unit);
          }}
        >
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </FieldSelect>
        <div className="mt-3">
          <Label htmlFor="entryDate">Date</Label>
          <Input id="entryDate" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <Label htmlFor="entryClarity">Clarity (TSS)</Label>
            <Input
              id="entryClarity"
              type="number"
              step="any"
              min={0}
              inputMode="decimal"
              placeholder="0.14"
              value={clarity}
              onChange={(e) => setClarity(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="entryUnit">Unit</Label>
            <FieldSelect id="entryUnit" value={unit} onChange={(v) => setUnit(v as TssUnit)}>
              <option value="g/L">g/L</option>
              <option value="mg/L">mg/L</option>
            </FieldSelect>
          </div>
        </div>
        <div className="mt-3">
          <Label htmlFor="entryLevel">Water Level (inches)</Label>
          <Input
            id="entryLevel"
            type="number"
            step="0.1"
            min={0}
            inputMode="decimal"
            placeholder="49.3"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          />
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              save.mutate();
            }}
          >
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function SitesPanel({
  sites,
  editing,
  canEdit,
  selfHosted,
  onBack,
  onEdit,
  onCloseEdit,
  onSaved,
}: {
  sites: Site[];
  editing: Site | null;
  canEdit: boolean;
  selfHosted: boolean;
  onBack: () => void;
  onEdit: (s: Site) => void;
  onCloseEdit: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<TssUnit>("mg/L");
  const [mod, setMod] = useState("");
  const [crit, setCrit] = useState("");
  const [qCrit, setQCrit] = useState("30");
  const [busy, setBusy] = useState(false);

  async function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return toast.error("Enter a site name");
    setBusy(true);
    try {
      if (isSelfHosted()) {
        localAddSite({
          name: trimmed,
          unit,
          moderate: mod === "" ? null : parseFloat(mod),
          critical: crit === "" ? null : parseFloat(crit),
          qualityCritical: qCrit === "" ? 30 : parseFloat(qCrit),
        });
      } else {
      await addSite({
        data: {
          name: trimmed,
          unit,
          moderate: mod === "" ? null : parseFloat(mod),
          critical: crit === "" ? null : parseFloat(crit),
          qualityCritical: qCrit === "" ? 30 : parseFloat(qCrit),
        },
      });
      }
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

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="mb-3 px-1 text-sm font-semibold text-primary"
      >
        ← Back to Readings
      </button>
      <h2 className="mb-2 px-1 text-lg font-semibold text-primary-dark">Settings</h2>
      <BackupCard canEdit={canEdit} selfHosted={selfHosted} onImported={onSaved} />
      {canEdit ? (
      <div className="rounded-xl bg-card p-4 shadow-border">
        <h2 className="mb-3 text-[1.05rem] font-semibold text-primary-dark">Add New Site</h2>
        <Label htmlFor="newSiteName">Site Name</Label>
        <Input
          id="newSiteName"
          placeholder="e.g. North Pond"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Label htmlFor="newSiteUnit">Default TSS Unit</Label>
        <FieldSelect id="newSiteUnit" value={unit} onChange={(v) => setUnit(v as TssUnit)}>
          <option value="g/L">g/L</option>
          <option value="mg/L">mg/L</option>
        </FieldSelect>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <Label htmlFor="newSiteMod">Level Moderate (″)</Label>
            <Input
              id="newSiteMod"
              type="number"
              step="0.1"
              min={0}
              placeholder="e.g. 18.0"
              value={mod}
              onChange={(e) => setMod(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="newSiteCrit">Level Critical (″)</Label>
            <Input
              id="newSiteCrit"
              type="number"
              step="0.1"
              min={0}
              placeholder="e.g. 30.0"
              value={crit}
              onChange={(e) => setCrit(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-3">
          <Label htmlFor="newSiteQ">Quality Critical (mg/L)</Label>
          <Input
            id="newSiteQ"
            type="number"
            step="any"
            min={0}
            value={qCrit}
            onChange={(e) => setQCrit(e.target.value)}
          />
        </div>
        <Button className="mt-2 w-full" disabled={busy} onClick={handleAdd}>
          Add Site
        </Button>
      </div>
      ) : null}

      <div className="mt-3.5 rounded-xl bg-card p-4 shadow-border">
        <h2 className="mb-3 text-[1.05rem] font-semibold text-primary-dark">
          {canEdit ? "Manage Sites" : "Sites"}
        </h2>
        {sites.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No sites.</p>
        ) : (
          <ul className="space-y-2">
            {sites.map((s) => (
              <li
                key={s.id}
                className="flex items-start justify-between gap-2 rounded-[10px] bg-muted/50 px-3.5 py-3"
              >
                <div>
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-xs text-muted-foreground">Unit: {s.unit}</div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Level Mod:{" "}
                    <span className="font-semibold text-warning">
                      {s.moderate != null ? `${s.moderate}"` : "—"}
                    </span>{" "}
                    · Level Crit:{" "}
                    <span className="font-semibold text-danger">
                      {s.critical != null ? `${s.critical}"` : "—"}
                    </span>
                    <br />
                    Quality Crit:{" "}
                    <span className="font-semibold text-danger">
                      {s.qualityCritical != null ? `${s.qualityCritical} mg/L` : "—"}
                    </span>
                  </p>
                </div>
                {canEdit ? (
                <div className="flex flex-col gap-1">
                  <Button variant="edit" size="sm" onClick={() => onEdit(s)}>
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={async () => {
                      if (!confirm(`Delete "${s.name}" and all its readings?`)) return;
                      if (isSelfHosted()) localDeleteSite(s.id);
                      else await deleteSite({ data: { id: s.id } });
                      toast.success("Site deleted");
                      onSaved();
                    }}
                  >
                    Del
                  </Button>
                </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Button variant="outline" className="mt-3.5 w-full" onClick={onBack}>
        ← Back to Readings
      </Button>

      {editing && canEdit ? (
        <SiteEditModal site={editing} onClose={onCloseEdit} onSaved={onSaved} />
      ) : null}
    </>
  );
}

function SiteEditModal({
  site,
  onClose,
  onSaved,
}: {
  site: Site;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(site.name);
  const [unit, setUnit] = useState<TssUnit>(site.unit);
  const [mod, setMod] = useState(site.moderate != null ? String(site.moderate) : "");
  const [crit, setCrit] = useState(site.critical != null ? String(site.critical) : "");
  const [qCrit, setQCrit] = useState(site.qualityCritical != null ? String(site.qualityCritical) : "");
  const [busy, setBusy] = useState(false);

  async function save() {
    const trimmed = name.trim();
    if (!trimmed) return toast.error("Name required");
    setBusy(true);
    try {
      if (isSelfHosted()) {
        localUpdateSite({
          id: site.id,
          name: trimmed,
          unit,
          moderate: mod === "" ? null : parseFloat(mod),
          critical: crit === "" ? null : parseFloat(crit),
          qualityCritical: qCrit === "" ? null : parseFloat(qCrit),
        });
      } else {
      await updateSite({
        data: {
          id: site.id,
          name: trimmed,
          unit,
          moderate: mod === "" ? null : parseFloat(mod),
          critical: crit === "" ? null : parseFloat(crit),
          qualityCritical: qCrit === "" ? null : parseFloat(qCrit),
        },
      });
      }
      toast.success("Site updated");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update site");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-t-2xl bg-card px-4 pt-5 pb-7 sm:m-5 sm:rounded-2xl">
        <button
          type="button"
          onClick={onClose}
          className="float-right text-2xl leading-none text-muted-foreground"
          aria-label="Close"
        >
          ×
        </button>
        <h3 className="mb-3.5 text-lg font-semibold text-primary-dark">Edit Site</h3>
        <Label htmlFor="editSiteName">Site Name</Label>
        <Input id="editSiteName" value={name} onChange={(e) => setName(e.target.value)} />
        <Label htmlFor="editSiteUnit">Default Unit</Label>
        <FieldSelect id="editSiteUnit" value={unit} onChange={(v) => setUnit(v as TssUnit)}>
          <option value="g/L">g/L</option>
          <option value="mg/L">mg/L</option>
        </FieldSelect>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <Label>Level Moderate (″)</Label>
            <Input type="number" step="0.1" min={0} value={mod} onChange={(e) => setMod(e.target.value)} />
          </div>
          <div>
            <Label>Level Critical (″)</Label>
            <Input
              type="number"
              step="0.1"
              min={0}
              value={crit}
              onChange={(e) => setCrit(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-3">
          <Label>Quality Critical (mg/L)</Label>
          <Input type="number" step="any" min={0} value={qCrit} onChange={(e) => setQCrit(e.target.value)} />
        </div>
        <p className="mt-3 mb-3 text-xs text-muted-foreground">
          Level turns <span className="font-bold text-warning">orange</span> above Moderate and{" "}
          <span className="font-bold text-danger">red</span> above Critical.
          <br />
          Clarity turns <span className="font-bold text-danger">red</span> when above Quality Critical
          (mg/L).
        </p>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button className="flex-1" disabled={busy} onClick={save}>
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ReportPanel({
  sites,
  readings,
  onBack,
}: {
  sites: Site[];
  readings: Reading[];
  onBack: () => void;
}) {
  const [checked, setChecked] = useState<string[]>(() => sites.map((s) => s.id));
  const [start, setStart] = useState(todayEST());
  const [end, setEnd] = useState(todayEST());
  const [generated, setGenerated] = useState(false);

  const siteById = useMemo(() => new Map(sites.map((s) => [s.id, s])), [sites]);

  const reportReadings = useMemo(() => {
    if (!generated) return [];
    return readings
      .filter((r) => checked.includes(r.siteId) && r.date >= start && r.date <= end)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.ts || "").localeCompare(b.ts || ""));
  }, [generated, readings, checked, start, end]);

  function generate() {
    if (checked.length === 0) return toast.error("Select at least one site");
    if (!start || !end) return toast.error("Select start and end dates");
    if (start > end) return toast.error("Start date must be before end date");
    setGenerated(true);
  }

  const bySite: Record<string, Reading[]> = {};
  reportReadings.forEach((r) => {
    (bySite[r.siteId] ??= []).push(r);
  });

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="no-print mb-3 px-1 text-sm font-semibold text-primary"
      >
        ← Back to Readings
      </button>
      <div className="no-print rounded-xl bg-card p-4 shadow-border">
        <h2 className="mb-3 text-[1.05rem] font-semibold text-primary-dark">
          Generate Printable Report
        </h2>
        <Label>Select Sites to Include</Label>
        <div className="mb-3 max-h-40 overflow-y-auto rounded-lg border border-border p-2">
          {sites.map((s) => (
            <label key={s.id} className="flex items-center gap-2 px-1 py-1.5 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={checked.includes(s.id)}
                onChange={(e) =>
                  setChecked((prev) =>
                    e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id),
                  )
                }
              />
              {s.name}
            </label>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <Label htmlFor="reportStart">Start Date</Label>
            <Input id="reportStart" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="reportEnd">End Date</Label>
            <Input id="reportEnd" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Button className="flex-1" onClick={generate}>
            Generate
          </Button>
          <Button variant="blue" className="flex-1" onClick={() => window.print()}>
            <Printer className="size-4" />
            Print
          </Button>
        </div>
      </div>

      <div className="mt-3.5 rounded-xl bg-card p-4 shadow-border">
        {!generated ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Select sites and dates, then generate a report.
          </p>
        ) : (
          <ReportOutput
            sites={checked.map((id) => siteById.get(id)?.name || id)}
            start={start}
            end={end}
            readings={reportReadings}
            siteById={siteById}
            bySite={bySite}
          />
        )}
      </div>

      <Button variant="outline" className="no-print mt-3 w-full" onClick={onBack}>
        ← Back
      </Button>
    </>
  );
}

function ReportOutput({
  sites,
  start,
  end,
  readings,
  siteById,
  bySite,
}: {
  sites: string[];
  start: string;
  end: string;
  readings: Reading[];
  siteById: Map<string, Site>;
  bySite: Record<string, Reading[]>;
}) {
  return (
    <div>
      <div className="mb-4 border-b-2 border-primary pb-3 text-center">
        <h2 className="text-lg font-bold text-primary">YBP PondWatch Report</h2>
        <p className="text-[0.85rem] text-muted-foreground">
          York Building Products · Environmental & Engineering
          <br />
          Sites: {sites.join(", ")}
          <br />
          Period: {start} to {end}
          <br />
          Generated: {formatTimestamp(new Date().toISOString())}
        </p>
      </div>
      {readings.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No readings found for the selected criteria.
        </p>
      ) : (
        <>
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-primary-soft">
                <th className="border-b border-border px-2 py-2 text-left">Date / Time (ET)</th>
                <th className="border-b border-border px-2 py-2 text-left">Site</th>
                <th className="border-b border-border px-2 py-2 text-left">Clarity</th>
                <th className="border-b border-border px-2 py-2 text-left">Level</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((r) => {
                const s = siteById.get(r.siteId);
                const timeOnly = formatTimestamp(r.ts).split("·")[1] || "";
                const q = getQualityStatus(s, r.clarity, r.unit);
                const l = getLevelStatus(s, r.level);
                return (
                  <tr key={r.id}>
                    <td className="border-b border-border px-2 py-1.5">
                      {r.date}
                      <br />
                      <span className="text-xs text-muted-foreground">{timeOnly}</span>
                    </td>
                    <td className="border-b border-border px-2 py-1.5">{s?.name}</td>
                    <td
                      className={cn(
                        "border-b border-border px-2 py-1.5 tabular-nums",
                        q === "crit" && "font-bold text-danger",
                      )}
                    >
                      {r.clarity} {r.unit}
                    </td>
                    <td
                      className={cn(
                        "border-b border-border px-2 py-1.5 tabular-nums",
                        l === "crit" && "font-bold text-danger",
                        l === "mod" && "font-bold text-warning",
                      )}
                    >
                      {r.level}"
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <h3 className="mt-5 mb-2.5 text-base font-semibold text-primary">Summary</h3>
          <table className="w-full border-collapse text-[0.85rem]">
            <thead>
              <tr className="bg-primary-soft">
                <th className="border-b border-border px-1.5 py-1.5 text-left">Site</th>
                <th className="border-b border-border px-1.5 py-1.5 text-left">#</th>
                <th className="border-b border-border px-1.5 py-1.5 text-left">Avg Clarity</th>
                <th className="border-b border-border px-1.5 py-1.5 text-left">Avg Level</th>
                <th className="border-b border-border px-1.5 py-1.5 text-left">Min / Max Level</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(bySite).map((sid) => {
                const list = bySite[sid];
                const s = siteById.get(sid);
                const avgC = (list.reduce((a, r) => a + r.clarity, 0) / list.length).toFixed(2);
                const avgL = (list.reduce((a, r) => a + r.level, 0) / list.length).toFixed(1);
                const minL = Math.min(...list.map((r) => r.level)).toFixed(1);
                const maxL = Math.max(...list.map((r) => r.level)).toFixed(1);
                return (
                  <tr key={sid}>
                    <td className="border-b border-border px-1.5 py-1.5">{s?.name}</td>
                    <td className="border-b border-border px-1.5 py-1.5">{list.length}</td>
                    <td className="border-b border-border px-1.5 py-1.5 tabular-nums">
                      {avgC} {list[0].unit}
                    </td>
                    <td className="border-b border-border px-1.5 py-1.5 tabular-nums">{avgL}"</td>
                    <td className="border-b border-border px-1.5 py-1.5 tabular-nums">
                      {minL}" / {maxL}"
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
