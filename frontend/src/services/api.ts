import axios from "axios";

import { auth } from "./firebase";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 60_000,
});

// Adjunta el ID token de Firebase a cada petición (el SDK lo renueva solo cuando expira).
api.interceptors.request.use(async (config) => {
  const user = auth?.currentUser;
  if (user) config.headers.Authorization = `Bearer ${await user.getIdToken()}`;
  return config;
});

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return "Tu sesión expiró. Vuelve a iniciar sesión.";
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (error.code === "ERR_NETWORK") return "No se pudo conectar con el servidor. ¿Está encendido el backend?";
    return error.message;
  }
  return error instanceof Error ? error.message : "Error inesperado";
}
