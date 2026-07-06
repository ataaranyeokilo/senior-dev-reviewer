import os
from dataclasses import dataclass


def _get_bool_env(name: str, default: bool) -> bool:
    value = os.getenv(name)

    if value is None:
        return default

    return value.strip().lower() in {"1", "true", "yes", "on"}


def _get_int_env(name: str, default: int) -> int:
    value = os.getenv(name)

    if value is None:
        return default

    try:
        parsed_value = int(value)
    except ValueError:
        return default

    return parsed_value if parsed_value > 0 else default


@dataclass(frozen=True)
class Settings:
    app_name: str = os.getenv("APP_NAME", "AI PR Reviewer")
    environment: str = os.getenv("ENVIRONMENT", "development")
    ai_provider_api_key: str | None = os.getenv("AI_PROVIDER_API_KEY")
    openai_api_key: str | None = os.getenv("OPENAI_API_KEY")
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    use_mock_review_service: bool = _get_bool_env("USE_MOCK_REVIEW_SERVICE", True)
    max_diff_chars: int = _get_int_env("MAX_DIFF_CHARS", 20_000)
    openai_timeout_seconds: int = _get_int_env("OPENAI_TIMEOUT_SECONDS", 30)


settings = Settings()
