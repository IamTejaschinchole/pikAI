import os
from pydantic import Field, AliasChoices, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    gemini_api_key: str = Field(
        default="",
        validation_alias=AliasChoices(
            "GEMINI_API_KEY",
            "gemini_api_key",
            "GOOGLE_API_KEY",
            "google_api_key",
            "VITE_GEMINI_API_KEY",
            "GEMINI_KEY",
        ),
    )
    gemini_model: str = Field(
        default="gemini-3.6-flash",
        validation_alias=AliasChoices(
            "GEMINI_MODEL",
            "gemini_model",
            "VITE_GEMINI_MODEL",
        ),
    )

    # V1 Scan Upload Limits
    max_scan_image_count: int = 5
    max_scan_image_size_bytes: int = 10 * 1024 * 1024  # 10MB
    supported_image_mimetypes: list[str] = ["image/jpeg", "image/png", "image/webp"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @model_validator(mode="after")
    def resolve_environment_fallbacks(self) -> "Settings":
        # If gemini_api_key wasn't resolved by pydantic, fallback to direct os.environ lookup
        if not self.gemini_api_key:
            for key in ["GEMINI_API_KEY", "GOOGLE_API_KEY", "VITE_GEMINI_API_KEY", "GEMINI_KEY"]:
                val = os.environ.get(key)
                if val:
                    self.gemini_api_key = val
                    break

        if self.gemini_api_key:
            # Strip accidental surrounding whitespace and quotes
            self.gemini_api_key = self.gemini_api_key.strip().strip("'\"")

        if not self.gemini_model:
            self.gemini_model = (
                os.environ.get("GEMINI_MODEL")
                or os.environ.get("VITE_GEMINI_MODEL")
                or "gemini-3.6-flash"
            )
        if self.gemini_model:
            self.gemini_model = self.gemini_model.strip().strip("'\"")

        return self


settings = Settings()
