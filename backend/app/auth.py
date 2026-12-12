from fastapi import Header, HTTPException
from firebase_admin import auth as firebase_auth

from app.config import get_settings
from app.firebase import init_firebase


def get_current_user(authorization: str | None = Header(default=None)) -> str:
    """Valida el ID token de Firebase y devuelve el uid del usuario."""
    if not get_settings().require_auth:
        return "local-dev"

    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(401, "Debes iniciar sesión")
    token = authorization.split(" ", 1)[1].strip()
    init_firebase()
    try:
        decoded = firebase_auth.verify_id_token(token)
    except Exception as exc:  # token inválido, expirado o revocado
        raise HTTPException(401, "Sesión inválida o expirada") from exc
    return decoded["uid"]
