# ─── SLIDEX / llm.py ───────────────────────────────────────────────────────
# Kimi K2 через OpenRouter (OpenAI-совместимый API)

import os
import json
import requests

# ── Config ──
API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
MODEL = os.environ.get("OPENROUTER_MODEL", "moonshotai/kimi-k2:free")
BASE_URL = "https://openrouter.ai/api/v1/chat/completions"


def _headers():
    key = API_KEY or os.environ.get("OPENROUTER_API_KEY", "")
    return {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://slidex.kz",
        "X-Title": "SLIDEX",
    }


def chat(messages: list[dict], temperature: float = 0.7, max_tokens: int = 4096) -> str:
    """Отправить сообщения в Kimi K2 и получить текстовый ответ."""
    model = MODEL or os.environ.get("OPENROUTER_MODEL", "moonshotai/kimi-k2:free")

    payload = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }

    headers = _headers()

    # Debug
    print(f"  [DEBUG] Model: {model}")
    print(f"  [DEBUG] API Key: {headers['Authorization'][:20]}...{headers['Authorization'][-6:]}")
    print(f"  [DEBUG] URL: {BASE_URL}")

    try:
        resp = requests.post(BASE_URL, headers=headers, json=payload, timeout=90)

        # Debug response
        print(f"  [DEBUG] Status: {resp.status_code}")

        if resp.status_code != 200:
            error_body = resp.text[:500]
            print(f"  [DEBUG] Response body: {error_body}")

            # Если free tier недоступен — пробуем платный
            if resp.status_code in (404, 503) and ":free" in model:
                print("  [WARN] Free tier недоступен, пробую moonshotai/kimi-k2-0905...")
                payload["model"] = "moonshotai/kimi-k2-0905"
                resp = requests.post(BASE_URL, headers=headers, json=payload, timeout=90)
                print(f"  [DEBUG] Fallback status: {resp.status_code}")

                if resp.status_code != 200:
                    return f"[ERROR] API вернул {resp.status_code}: {resp.text[:300]}"

            elif resp.status_code == 401:
                return "[ERROR] Неверный API ключ. Проверьте OPENROUTER_API_KEY в .env"
            else:
                return f"[ERROR] API вернул {resp.status_code}: {resp.text[:300]}"

        data = resp.json()

        if "choices" not in data or len(data["choices"]) == 0:
            print(f"  [DEBUG] Unexpected response: {json.dumps(data, ensure_ascii=False)[:300]}")
            return "[ERROR] Пустой ответ от LLM."

        content = data["choices"][0]["message"]["content"]
        return content

    except requests.exceptions.Timeout:
        return "[ERROR] Таймаут запроса к LLM (90с). Попробуйте ещё раз."
    except requests.exceptions.ConnectionError:
        return "[ERROR] Нет подключения к интернету."
    except requests.exceptions.RequestException as e:
        return f"[ERROR] Ошибка сети: {e}"
    except (KeyError, IndexError) as e:
        return f"[ERROR] Неожиданный формат ответа: {e}"


def chat_json(messages: list[dict], temperature: float = 0.4) -> dict | list | None:
    """Отправить запрос и распарсить JSON из ответа."""
    raw = chat(messages, temperature=temperature)

    if raw.startswith("[ERROR]"):
        print(raw)
        return None

    # Убрать markdown-обёртку если есть
    text = raw.strip()
    if text.startswith("```json"):
        text = text[7:]
    if text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    text = text.strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Попробовать найти JSON внутри текста
        start = text.find("[")
        if start == -1:
            start = text.find("{")
        if start >= 0:
            try:
                return json.loads(text[start:])
            except json.JSONDecodeError:
                pass

        print(f"  [WARN] Не удалось распарсить JSON:\n{text[:300]}...")
        return None
