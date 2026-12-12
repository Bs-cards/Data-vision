import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { SeriesPoint } from "../types";

interface Props {
  data: SeriesPoint[];
  unit?: string;
  height?: number;
}

const fmt = (v: string) => new Date(v).toLocaleDateString("es-CO", { day: "2-digit", month: "short" });

export function TimeSeriesChart({ data, unit = "", height = 260 }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e3eaee" />
        <XAxis dataKey="timestamp" tickFormatter={fmt} minTickGap={40} tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          labelFormatter={(v) => new Date(String(v)).toLocaleString("es-CO")}
          formatter={(value) => [`${value} ${unit}`, "Valor"] as [string, string]}
        />
        <Line type="monotone" dataKey="value" stroke="#1b7f9e" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
