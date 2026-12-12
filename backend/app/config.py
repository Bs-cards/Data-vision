from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    firebase_credentials_path: str = "firebase-service-account.json"
    firebase_project_id: str = ""
    require_auth: bool = True
    cors_origins: str = "http://localhost:5173"
    max_upload_mb: int = 20
    anthropic_api_key: str = ""
    ai_model: str = "claude-sonnet-5-5"

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
