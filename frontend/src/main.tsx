import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { FirebaseSetupNotice } from "./components/FirebaseSetupNotice";
import { AuthProvider } from "./hooks/AuthContext";
import { ActiveDatasetProvider } from "./hooks/ActiveDatasetContext";
import { firebaseConfigured } from "./services/firebaseConfig";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {firebaseConfigured ? (
      <BrowserRouter>
        <AuthProvider>
          <ActiveDatasetProvider>
            <App />
          </ActiveDatasetProvider>
        </AuthProvider>
      </BrowserRouter>
    ) : (
      <FirebaseSetupNotice />
    )}
  </React.StrictMode>,
);
