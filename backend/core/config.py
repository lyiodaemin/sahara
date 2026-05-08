from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # GCP
    GOOGLE_CLOUD_PROJECT: str = "sahara-495712"
    GOOGLE_APPLICATION_CREDENTIALS: str = "./keys/sahara-key.json"
    GCP_REGION: str = "asia-southeast1"

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./sahara.db"

    # Gemini
    GEMINI_API_KEY: Optional[str] = None

    # Auth
    JWT_SECRET: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # App
    APP_ENV: str = "development"
    APP_DEBUG: bool = True
    APP_PORT: int = 8000
    FRONTEND_URL: str = "http://localhost:3000"

    # Storage
    STORAGE_BUCKET: str = "sahara-documents"
    UPLOAD_DIR: str = "./uploads"

    # Google Workspace OAuth
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    GOOGLE_REDIRECT_URI: str = "http://localhost:3000/api/auth/google/callback"


settings = Settings()