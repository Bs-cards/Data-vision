import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

interface ActiveDataset {
  id: string;
  name: string;
}

interface ContextValue {
  active: ActiveDataset | null;
  setActive: (dataset: ActiveDataset | null) => void;
  clean: boolean;
  setClean: (value: boolean) => void;
}

const STORAGE_KEY = "datavision.activeDataset.v2";
const Ctx = createContext<ContextValue | null>(null);

function readStored(): ActiveDataset | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ActiveDataset) : null;
  } catch {
    return null;
  }
}

export function ActiveDatasetProvider({ children }: { children: ReactNode }) {
  const [active, setActiveState] = useState<ActiveDataset | null>(readStored);
  const [clean, setClean] = useState(true);

  const setActive = useCallback((dataset: ActiveDataset | null) => {
    setActiveState(dataset);
    try {
      if (dataset) localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);

  const value = useMemo(() => ({ active, setActive, clean, setClean }), [active, setActive, clean]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useActiveDataset(): ContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useActiveDataset debe usarse dentro de ActiveDatasetProvider");
  return ctx;
}
