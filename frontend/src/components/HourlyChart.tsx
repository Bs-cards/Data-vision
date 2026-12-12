import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { HourlyPoint } from "../types";

export function HourlyChart({ data, unit = "" }: { data: HourlyPoint[]; unit?: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e3eaee" />
        <XAxis dataKey="hour" tick={{ fontSize: 11 }} tickFormatter={(h) => `${h}h`} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          labelFormatter={(h) => `Hora ${h}:00`}
          formatter={(value) => [`${value} ${unit}`, "Promedio"] as [string, string]}
        />
        <Bar dataKey="value" fill="#1b7f9e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
