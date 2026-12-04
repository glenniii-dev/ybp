import type { LevelStatus, QualityStatus, Site, TssUnit } from "./types";

export function toMgL(clarity: number, unit: TssUnit | string): number {
  if (unit === "g/L") return clarity * 1000;
  return clarity;
}

export function getLevelStatus(site: Site | undefined, level: number | null | undefined): LevelStatus {
  if (!site || level == null || Number.isNaN(level)) return null;
  const crit = site.critical;
  const mod = site.moderate;
  if (crit != null && level > crit) return "crit";
  if (mod != null && level > mod) return "mod";
  return null;
}

export function getQualityStatus(
  site: Site | undefined,
  clarity: number | null | undefined,
  unit: TssUnit | string,
): QualityStatus {
  if (!site || clarity == null || Number.isNaN(clarity)) return null;
  const qCrit = site.qualityCritical;
  if (qCrit == null) return null;
  return toMgL(clarity, unit) > qCrit ? "crit" : null;
}

export function worstCardStatus(site: Site, reading: { clarity: number; unit: string; level: number } | undefined) {
  if (!reading) return null;
  const level = getLevelStatus(site, reading.level);
  const quality = getQualityStatus(site, reading.clarity, reading.unit);
  if (level === "crit" || quality === "crit") return "crit" as const;
  if (level === "mod") return "mod" as const;
  return null;
}
