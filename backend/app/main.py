from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.firebase import init_firebase
from app.routes import ai, analysis, datasets


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_firebase()  # falla al arrancar, con un mensaje claro, si falta la clave
    yield


app = FastAPI(title="DataVision Air API", version="1.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_list,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(datasets.router)
app.include_router(analysis.router)
app.include_router(ai.router)


@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok"}
