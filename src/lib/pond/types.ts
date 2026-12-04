export type TssUnit = "g/L" | "mg/L";

export type Site = {
  id: string;
  name: string;
  unit: TssUnit;
  moderate: number | null;
  critical: number | null;
  qualityCritical: number | null;
};

export type Reading = {
  id: string;
  siteId: string;
  date: string;
  clarity: number;
  unit: TssUnit;
  level: number;
  ts: string;
};

export type LevelStatus = "mod" | "crit" | null;
export type QualityStatus = "crit" | null;
