import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";

import { auth } from "./firebase";

const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/invalid-email": "El correo no es válido.",
  "auth/user-not-found": "No existe una cuenta con ese correo.",
  "auth/wrong-password": "Correo o contraseña incorrectos.",
  "auth/email-already-in-use": "Ya existe una cuenta con ese correo.",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
  "auth/too-many-requests": "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
  "auth/network-request-failed": "Sin conexión. Revisa tu internet.",
  "auth/operation-not-allowed": "Este método de acceso no está activado en Firebase Authentication.",
  "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.",
  "auth/unauthorized-domain": "Este dominio no está autorizado. Agrégalo en Authentication > Configuración > Dominios autorizados.",
  "auth/account-exists-with-different-credential": "Ya existe una cuenta con ese correo usando otro método de acceso.",
};

export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code;
  return (code && MESSAGES[code]) || "No se pudo completar la acción. Inténtalo de nuevo.";
}

export const authService = {
  login: (email: string, password: string) => signInWithEmailAndPassword(auth, email, password),
  loginWithGoogle: () => signInWithPopup(auth, new GoogleAuthProvider()),
  register: (email: string, password: string) => createUserWithEmailAndPassword(auth, email, password),
  resetPassword: (email: string) => sendPasswordResetEmail(auth, email),
  logout: () => signOut(auth),
};
