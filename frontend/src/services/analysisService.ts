import type {
  Correlation, ForecastResponse, HourlyPoint, SeriesPoint, StationStat, Summary, Variable,
} from "../types";
import { api } from "./api";

const base = (id: string) => `/analysis/${id}`;

export const analysisService = {
  summary: (id: string, clean: boolean) =>
    api.get<Summary>(`${base(id)}/summary`, { params: { clean } }).then((r) => r.data),

  timeseries: (id: string, variable: Variable, clean: boolean, station?: string, freq: "h" | "D" = "h") =>
    api
      .get<SeriesPoint[]>(`${base(id)}/timeseries`, { params: { variable, station, freq, clean } })
      .then((r) => r.data),

  byStation: (id: string, variable: Variable, clean: boolean) =>
    api.get<StationStat[]>(`${base(id)}/by-station`, { params: { variable, clean } }).then((r) => r.data),

  hourly: (id: string, variable: Variable, clean: boolean, station?: string) =>
    api.get<HourlyPoint[]>(`${base(id)}/hourly`, { params: { variable, station, clean } }).then((r) => r.data),

  correlations: (id: string, clean: boolean) =>
    api.get<Correlation[]>(`${base(id)}/correlations`, { params: { clean } }).then((r) => r.data),

  forecast: (id: string, variable: Variable, station?: string, hours = 72) =>
    api.get<ForecastResponse>(`${base(id)}/forecast`, { params: { variable, station, hours } }).then((r) => r.data),
};
