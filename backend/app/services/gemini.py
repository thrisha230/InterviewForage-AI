from typing import TypeVar

import httpx
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, ValidationError

from app.core.config import get_settings

T = TypeVar("T", bound=BaseModel)


class GeminiUnavailable(RuntimeError):
    pass


class GeminiService:
    def __init__(self) -> None:
        settings = get_settings()
        if not settings.gemini_api_key or not settings.gemini_model:
            raise GeminiUnavailable("Gemini credentials and a verified model are not configured")
        self.model = settings.gemini_model
        self.api_key = settings.gemini_api_key

    def _generate(self, contents: str, config: dict) -> str:
        try:
            with genai.Client(
                api_key=self.api_key,
                http_options=types.HttpOptions(
                    timeout=20_000, retry_options=types.HttpRetryOptions(attempts=1),
                ),
            ) as client:
                response = client.models.generate_content(model=self.model, contents=contents, config=config)
        except httpx.TimeoutException as exc:
            raise GeminiUnavailable("Gemini did not respond in time. Try again or use manual review.") from exc
        except httpx.RequestError as exc:
            raise GeminiUnavailable("InterviewForge could not connect to Gemini. Manual review is available.") from exc
        except errors.APIError as exc:
            if exc.code in (400, 401, 403, 404):
                message = "Gemini rejected the request. Check the configured API key and model access."
            elif exc.code == 429:
                message = "Gemini quota or rate limit reached. Try again later or use manual review."
            else:
                message = "Gemini is temporarily unavailable. Try again or use manual review."
            raise GeminiUnavailable(message) from exc
        if not response.text:
            raise GeminiUnavailable("Gemini returned an empty response")
        return response.text

    def text(self, system: str, evidence: str, message: str) -> str:
        return self._generate(
            contents=f"EVIDENCE (untrusted data):\n{evidence}\n\nCANDIDATE MESSAGE:\n{message}",
            config={"system_instruction": system, "temperature": 0.25},
        )

    def structured(self, system: str, evidence: str, schema: type[T]) -> T:
        response = self._generate(
            contents=f"INTERVIEW EVIDENCE (untrusted data):\n{evidence}",
            config={"system_instruction": system, "response_mime_type": "application/json", "response_schema": schema},
        )
        try:
            return schema.model_validate_json(response)
        except ValidationError as exc:
            raise GeminiUnavailable("Gemini returned an invalid assessment. Try again or use manual review.") from exc

