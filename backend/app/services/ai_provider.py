
from abc import ABC, abstractmethod
from typing import List, Dict
import time

from fastapi import HTTPException

from app.core.config import settings


class AIProvider(ABC):
    @abstractmethod
    def generate(self, system_prompt: str, messages: List[Dict[str, str]]) -> str:
        raise NotImplementedError


class AnthropicProvider(AIProvider):
    def __init__(self):
        import anthropic

        self.client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

    def generate(self, system_prompt, messages):
        response = self.client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1024,
            system=system_prompt,
            messages=messages,
        )
        return "".join(
            b.text for b in response.content if b.type == "text"
        )


class OpenAIProvider(AIProvider):
    def __init__(self):
        from openai import OpenAI

        self.client = OpenAI(api_key=settings.openai_api_key)

    def generate(self, system_prompt, messages):
        full = [{"role": "system", "content": system_prompt}] + messages

        response = self.client.chat.completions.create(
            model="gpt-4o-mini",
            messages=full,
            max_tokens=1024,
        )

        return response.choices[0].message.content


class GeminiProvider(AIProvider):
    def __init__(self):
        from google import genai

        self.client = genai.Client(api_key=settings.gemini_api_key)

    def generate(self, system_prompt, messages):
        from google.genai import types

        contents = [
            types.Content(
                role="user" if m["role"] == "user" else "model",
                parts=[types.Part.from_text(text=m["content"])],
            )
            for m in messages
        ]

        models = [
            "gemini-3.8-flash",
            "gemini-3.5-flash-lite",
        ]

        config = types.GenerateContentConfig(
            system_instruction=system_prompt,
            max_output_tokens=8192,
        )

        start_time = time.time()
        last_error = None

        for model in models:
            for attempt in range(3):
                try:
                    print(f"Trying Gemini model: {model}")

                    response = self.client.models.generate_content(
                        model=model,
                        contents=contents,
                        config=config,
                    )

                    if not response.text:
                        raise ValueError(
                            "Gemini returned an empty response."
                        )

                    print(
                        f"Response generated using {model} "
                        f"in {time.time() - start_time:.2f} seconds"
                    )

                    return response.text

                except Exception as e:
                    last_error = e
                    error_message = str(e).upper()

                    is_temporary = any(
                        code in error_message
                        for code in [
                            "503",
                            "UNAVAILABLE",
                            "429",
                            "RESOURCE_EXHAUSTED",
                            "500",
                            "502",
                            "504",
                        ]
                    )

                    if not is_temporary:
                        raise

                    if attempt < 2:
                        wait_time = 2 ** (attempt + 1)

                        print(
                            f"{model} temporarily unavailable. "
                            f"Retrying in {wait_time} seconds..."
                        )

                        time.sleep(wait_time)
                    else:
                        print(
                            f"{model} failed after 3 attempts. "
                            "Trying fallback model..."
                        )

        raise last_error


_provider_instance = None


def get_ai_provider() -> AIProvider:
    global _provider_instance

    if _provider_instance is None:
        if settings.ai_provider == "openai":
            _provider_instance = OpenAIProvider()
        elif settings.ai_provider == "gemini":
            _provider_instance = GeminiProvider()
        else:
            _provider_instance = AnthropicProvider()

    return _provider_instance


def generate_completion(
    system_prompt: str,
    messages: List[Dict[str, str]]
) -> str:
    try:
        return get_ai_provider().generate(system_prompt, messages)

    except Exception as e:
        print(f"AI Provider Error: {type(e).__name__}: {str(e)}")

        raise HTTPException(
            status_code=502,
            detail=f"AI error: {type(e).__name__}: {str(e)[:300]}",
        )
