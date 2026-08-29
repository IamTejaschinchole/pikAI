from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.6-flash"

    # V1 Scan Upload Limits
    max_scan_image_count: int = 5
    max_scan_image_size_bytes: int = 10 * 1024 * 1024  # 10MB
    supported_image_mimetypes: list[str] = ["image/jpeg", "image/png", "image/webp"]

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
