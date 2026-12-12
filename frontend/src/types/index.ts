export type Variable = "pm25" | "pm10" | "o3" | "no2" | "temperature" | "humidity";

export const VARIABLES: { key: Variable; label: string; unit: string }[] = [
  { key: "pm25", label: "PM2.5", unit: "µg/m³" },
  { key: "pm10", label: "PM10", unit: "µg/m³" },
  { key: "o3", label: "O₃", unit: "µg/m³" },
  { key: "no2", label: "NO₂", unit: "µg/m³" },
  { key: "temperature", label: "Temperatura", unit: "°C" },
  { key: "humidity", label: "Humedad", unit: "%" },
];

export const variableLabel = (key: string): string => VARIABLES.find((v) => v.key === key)?.label ?? key;
export const variableUnit = (key: string): string => VARIABLES.find((v) => v.key === key)?.unit ?? "";

export interface Dataset {
  id: string;
  name: string;
  rows: number;
  created_at: string;
}

export interface VariableQuality {
  variable: string;
  missing_pct: number;
  outliers: number;
}

export interface QualityReport {
  total_rows: number;
  duplicates: number;
  stations: number;
  variables: VariableQuality[];
}

export interface UploadResponse {
  dataset: Dataset;
  quality: QualityReport;
}

export interface VariableStats {
  variable: string;
  mean: number | null;
  min: number | null;
  max: number | null;
  std: number | null;
  count: number;
}

export interface Summary {
  rows: number;
  stations: number;
  date_start: string | null;
  date_end: string | null;
  pm25_mean: number | null;
  air_state: string | null;
  worst_station: string | null;
  variables: VariableStats[];
}

export interface SeriesPoint {
  timestamp: string;
  value: number;
}

export interface StationStat {
  station: string;
  mean: number;
  max: number;
}

export interface HourlyPoint {
  hour: number;
  value: number;
}

export interface Correlation {
  x: string;
  y: string;
  value: number;
}

export interface ForecastPoint {
  timestamp: string;
  value: number;
  lower: number;
  upper: number;
}

export interface ForecastResponse {
  variable: string;
  model: string;
  r2: number | null;
  points: ForecastPoint[];
}

export interface AIResponse {
  answer: string;
  source: "ai" | "local";
}

export type PreviewRow = Record<string, string | number | null>;
