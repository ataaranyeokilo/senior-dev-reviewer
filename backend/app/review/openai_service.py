from app.config import Settings
from app.review.models import ReviewResponse, ReviewType
from app.review.parser import (
    missing_api_key_response,
    parse_review_response,
    provider_error_response,
)
from app.review.prompt_builder import build_review_prompt


class OpenAIReviewService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def review(self, diff: str, review_type: ReviewType) -> ReviewResponse:
        if not self.settings.openai_api_key:
            return missing_api_key_response()

        prompt = build_review_prompt(diff, review_type)

        try:
            client = self._create_client()
            response = client.chat.completions.create(
                model=self.settings.openai_model,
                response_format={"type": "json_object"},
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You return only valid JSON that matches the requested schema."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
            )
            raw_content = response.choices[0].message.content
        except Exception:
            return provider_error_response()

        return parse_review_response(raw_content)

    def _create_client(self):
        openai_client_class = self._load_openai_client()

        return openai_client_class(
            api_key=self.settings.openai_api_key,
            timeout=float(self.settings.openai_timeout_seconds),
        )

    def _load_openai_client(self):
        from openai import OpenAI

        return OpenAI
