const COLORS: Record<string, string> = {
  Bueno: "#2e9e5b",
  Moderado: "#e0a100",
  "Dañino para sensibles": "#e8742a",
  Dañino: "#d64545",
  "Muy dañino": "#8e44ad",
};

export function AirStateBadge({ state }: { state: string | null }) {
  if (!state) return <span className="muted">—</span>;
  const color = COLORS[state] ?? "#6b7a85";
  return (
    <span className="badge" style={{ background: `${color}22`, color, borderColor: color }}>
      {state}
    </span>
  );
}
