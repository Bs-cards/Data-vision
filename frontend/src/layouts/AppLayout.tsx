import { NavLink, Outlet } from "react-router-dom";

import logo from "../assets/logo.svg";
import { useActiveDataset } from "../hooks/ActiveDatasetContext";
import { useAuth } from "../hooks/AuthContext";
import { authService } from "../services/authService";

const NAV = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/import", label: "Importar datos" },
  { to: "/process", label: "Procesar datos" },
  { to: "/analyze", label: "Analizar" },
  { to: "/ai", label: "Inteligencia artificial" },
  { to: "/reports", label: "Informes" },
];

export function AppLayout() {
  const { active, setActive } = useActiveDataset();
  const { user } = useAuth();

  const logout = async () => {
    setActive(null);
    await authService.logout();
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img src={logo} alt="" width={28} height={28} />
          <span>DataVision Air</span>
        </div>
        <nav>
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className="small">Conjunto activo</span>
          <strong>{active ? active.name : "Ninguno"}</strong>
          <span className="small user-email">{user?.email}</span>
          <button className="btn secondary" onClick={logout}>Cerrar sesión</button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
