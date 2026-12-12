from pathlib import Path

import firebase_admin
from firebase_admin import credentials, firestore

from app.config import get_settings

_app: firebase_admin.App | None = None


def init_firebase() -> firebase_admin.App:
    """Inicializa Firebase Admin una sola vez con la cuenta de servicio."""
    global _app
    if _app is not None:
        return _app

    settings = get_settings()
    path = Path(settings.firebase_credentials_path)
    if not path.is_file():
        raise RuntimeError(
            f"No se encontró la clave de Firebase en '{path}'. Descárgala en Firebase Console > "
            "Configuración del proyecto > Cuentas de servicio > Generar nueva clave privada, "
            "guárdala en backend/ y revisa FIREBASE_CREDENTIALS_PATH en .env."
        )
    options = {"projectId": settings.firebase_project_id} if settings.firebase_project_id else None
    _app = firebase_admin.initialize_app(credentials.Certificate(str(path)), options)
    return _app


def get_firestore():
    """Dependencia de FastAPI: cliente de Firestore."""
    init_firebase()
    return firestore.client()
