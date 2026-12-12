import { Route, Routes } from "react-router-dom";

import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { AIInsights } from "./pages/AIInsights";
import { Analyze } from "./pages/Analyze";
import { Dashboard } from "./pages/Dashboard";
import { ImportData } from "./pages/ImportData";
import { Login } from "./pages/Login";
import { ProcessData } from "./pages/ProcessData";
import { Reports } from "./pages/Reports";

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="import" element={<ImportData />} />
          <Route path="process" element={<ProcessData />} />
          <Route path="analyze" element={<Analyze />} />
          <Route path="ai" element={<AIInsights />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Route>
    </Routes>
  );
}
