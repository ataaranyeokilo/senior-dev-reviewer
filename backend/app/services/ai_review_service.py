from app.services.prompt_builder import build_review_prompt
from app.services.response_parser import ReviewResult, parse_review_response


class AIReviewService:
    def build_prompt(self, diff_text: str) -> str:
        return build_review_prompt(diff_text)

    async def review_diff(self, diff_text: str) -> ReviewResult:
        prompt = self.build_prompt(diff_text)

        # AI provider integration will replace this placeholder response.
        return parse_review_response(
            f"Review generation is not implemented yet. Prompt length: {len(prompt)}"
        )
