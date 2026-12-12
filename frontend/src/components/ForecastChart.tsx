import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { ForecastPoint } from "../types";

export function ForecastChart({ points, unit = "" }: { points: ForecastPoint[]; unit?: string }) {
  const data = points.map((p) => ({ t: p.timestamp, value: p.value, range: [p.lower, p.upper] as [number, number] }));
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e3eaee" />
        <XAxis
          dataKey="t"
          minTickGap={48}
          tick={{ fontSize: 11 }}
          tickFormatter={(v) => new Date(v).toLocaleString("es-CO", { day: "2-digit", month: "short", hour: "2-digit" })}
        />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          labelFormatter={(v) => new Date(String(v)).toLocaleString("es-CO")}
          formatter={(value, name) =>
            name === "range" && Array.isArray(value)
              ? ([`${value[0]} – ${value[1]} ${unit}`, "Rango probable"] as [string, string])
              : ([`${value} ${unit}`, "Predicción"] as [string, string])
          }
        />
        <Area dataKey="range" stroke="none" fill="#1b7f9e" fillOpacity={0.15} />
        <Line type="monotone" dataKey="value" stroke="#1b7f9e" strokeWidth={2} strokeDasharray="5 4" dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
