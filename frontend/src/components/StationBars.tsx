import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { StationStat } from "../types";

export function StationBars({ data, unit = "" }: { data: StationStat[]; unit?: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 24 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e3eaee" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="station" tick={{ fontSize: 12 }} width={80} />
        <Tooltip formatter={(value) => [`${value} ${unit}`, "Promedio"] as [string, string]} />
        <Bar dataKey="mean" fill="#0b3c4f" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
