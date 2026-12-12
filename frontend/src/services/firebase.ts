import { initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

import { firebaseConfig, firebaseConfigured } from "./firebaseConfig";

// Si falta la configuración, main.tsx muestra una pantalla de ayuda y nunca usa `auth`.
export const auth: Auth = firebaseConfigured ? getAuth(initializeApp(firebaseConfig)) : (null as unknown as Auth);
