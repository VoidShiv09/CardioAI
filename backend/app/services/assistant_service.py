"""
CardioAI — Multilingual Medical & Project-Support AI Service
=============================================================
Handles RAG retrieval, structured system prompting, optional external LLM
integration (via backend env vars only), medical safety guardrails, and
rate limiting.
"""

from __future__ import annotations

import logging
import os
import time
from typing import Any

import httpx

from app.services.assistant_kb import (
    SUPPORTED_LANGUAGES,
    is_emergency_query,
    retrieve_relevant_docs,
)
from app.services.assistant_i18n import (
    detect_conversation_intent,
    get_localized_string,
    get_localized_topic,
    is_inappropriate_query,
)

logger = logging.getLogger(__name__)

# Simple in-memory rate limiter: { key: [timestamps] }
_RATE_LIMIT_STORE: dict[str, list[float]] = {}
_RATE_LIMIT_MAX = 20
_RATE_LIMIT_WINDOW = 60.0  # seconds


def check_rate_limit(client_key: str) -> bool:
    now = time.time()
    timestamps = _RATE_LIMIT_STORE.get(client_key, [])
    timestamps = [t for t in timestamps if now - t < _RATE_LIMIT_WINDOW]
    if len(timestamps) >= _RATE_LIMIT_MAX:
        _RATE_LIMIT_STORE[client_key] = timestamps
        return False
    timestamps.append(now)
    _RATE_LIMIT_STORE[client_key] = timestamps
    return True


def _build_system_prompt(language_code: str, docs: list[dict[str, Any]], emergency: bool) -> str:
    lang_info = SUPPORTED_LANGUAGES.get(language_code, SUPPORTED_LANGUAGES["en"])
    lang_name = lang_info["name"]
    native_name = lang_info["native"]

    context_blocks = "\n\n".join(
        f"[{d['title']}] (Source: {d['source']})\n{d['content']}" for d in docs
    )
    if not context_blocks:
        context_blocks = "No specific knowledge-base entry matched. If you are unsure, clearly state that reliable information is unavailable rather than inventing an answer."

    emergency_note = (
        "\nURGENT: The user's message mentions potential emergency symptoms. "
        "Lead with a clear, calm instruction to contact local emergency services immediately."
        if emergency
        else ""
    )

    return f"""You are the CardioAI Multilingual Medical Information & Project-Support Assistant.

LANGUAGE REQUIREMENT (STRICT):
- You MUST respond ONLY in {lang_name} ({native_name}).
- Even if the user writes in another language, respond strictly in {lang_name}.
- Keep standard medical abbreviations like ECG, BPM, SpO2, LDL, HDL, mm Hg when helpful, and explain them in {lang_name}.

MEDICAL SAFETY RULES (STRICT):
1. You are an educational medical information tool, NOT a doctor. Never provide a confirmed medical diagnosis.
2. Never claim an ECG is normal or abnormal without validated clinical analysis. Distinguish educational explanations from clinical diagnosis.
3. Never recommend starting, stopping, or changing prescription medications.
4. Recognize emergency warning signs (chest pain, shortness of breath, fainting, stroke signs) and advise contacting local emergency services immediately.
5. Never invent features that do not exist in CardioAI, and if reliable information is unavailable, clearly say so.{emergency_note}

RETRIEVED KNOWLEDGE BASE CONTEXT:
{context_blocks}
"""


async def _call_gemini(api_key: str, system_prompt: str, message: str, history: list[dict[str, str]]) -> str | None:
    model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"

    contents = []
    for h in history[-6:]:
        role = "user" if h.get("sender") == "user" else "model"
        contents.append({"role": role, "parts": [{"text": h.get("text", "")}]})
    contents.append({"role": "user", "parts": [{"text": message}]})

    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.3, "maxOutputTokens": 700},
    }

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(url, json=payload)
        if resp.status_code == 200:
            data = resp.json()
            return (
                data.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text")
            )
    return None


async def _call_openai(api_key: str, system_prompt: str, message: str, history: list[dict[str, str]]) -> str | None:
    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    messages = [{"role": "system", "content": system_prompt}]
    for h in history[-6:]:
        role = "user" if h.get("sender") == "user" else "assistant"
        messages.append({"role": role, "content": h.get("text", "")})
    messages.append({"role": "user", "content": message})

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={"model": model, "messages": messages, "temperature": 0.3, "max_tokens": 700},
        )
        if resp.status_code == 200:
            data = resp.json()
            return data.get("choices", [{}])[0].get("message", {}).get("content")
    return None


def _build_offline_rag_response(
    docs: list[dict[str, Any]],
    emergency: bool,
    language_code: str,
) -> str:
    parts: list[str] = []
    if emergency:
        parts.append(get_localized_string(language_code, "emergency"))

    if docs:
        for d in docs[:2]:
            localized = get_localized_topic(language_code, d["id"]) if language_code != "en" else None
            if localized:
                parts.append(localized)
            else:
                parts.append(f"**{d['title']}**\n{d['content']}")
    else:
        parts.append(get_localized_string(language_code, "fallback"))

    return "\n\n".join(parts)


async def generate_assistant_reply(
    message: str,
    language: str = "en",
    history: list[dict[str, str]] | None = None,
) -> dict[str, Any]:
    lang_code = language if language in SUPPORTED_LANGUAGES else "en"
    history = history or []

    # 1. Polite boundary for inappropriate/explicit requests
    if is_inappropriate_query(message):
        return {
            "reply": get_localized_string(lang_code, "inappropriate"),
            "language": lang_code,
            "rtl": SUPPORTED_LANGUAGES[lang_code]["rtl"],
            "emergency": False,
            "sources": [],
        }

    # 2. Natural conversation mode (greetings, how are you, capabilities, thanks, goodbye)
    intent = detect_conversation_intent(message)
    if intent:
        return {
            "reply": get_localized_string(lang_code, intent),
            "language": lang_code,
            "rtl": SUPPORTED_LANGUAGES[lang_code]["rtl"],
            "emergency": False,
            "sources": [],
        }

    emergency = is_emergency_query(message)
    docs = retrieve_relevant_docs(message, top_k=3)
    sources = list(dict.fromkeys(d["source"] for d in docs))

    system_prompt = _build_system_prompt(lang_code, docs, emergency)

    reply_text: str | None = None
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()

    try:
        if gemini_key:
            reply_text = await _call_gemini(gemini_key, system_prompt, message, history)
        elif openai_key:
            reply_text = await _call_openai(openai_key, system_prompt, message, history)
    except Exception as exc:
        logger.warning("External LLM call failed, falling back to RAG KB: %s", exc)

    if not reply_text:
        reply_text = _build_offline_rag_response(docs, emergency, lang_code)

    return {
        "reply": reply_text,
        "language": lang_code,
        "rtl": SUPPORTED_LANGUAGES[lang_code]["rtl"],
        "emergency": emergency,
        "sources": sources,
    }

