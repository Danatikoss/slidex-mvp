# ─── SLIDEX / prompts.py ───────────────────────────────────────────────────
# Промпты для генерации презентаций

from brand_config import BRAND


def system_prompt() -> str:
    """Системный промпт для LLM — задаёт роль и контекст."""
    return f"""Ты — SLIDEX AI, профессиональный генератор презентаций для {BRAND['company']}.

ПРАВИЛА:
1. Ты генерируешь ТОЛЬКО структурированный JSON. Никакого markdown, никакого текста вне JSON.
2. Язык контента: русский. Технические термины можно на английском.
3. Тон: {'официальный, строгий' if BRAND['tone'] == 'formal' else 'деловой' if BRAND['tone'] == 'neutral' else 'дружелюбный'}.
4. Каждый слайд должен быть информативным и лаконичным.
5. Заголовки — максимум 8 слов. Буллеты — максимум 15 слов каждый.
6. Используй конкретные данные и цифры где возможно.

ЗАПРЕЩЕНО: {', '.join(BRAND['forbidden'])}

Отвечай ТОЛЬКО валидным JSON без обёрток, пояснений и markdown."""


def generate_structure_prompt(topic: str, audience: str, num_slides: int) -> list[dict]:
    """Промпт для генерации структуры презентации."""
    return [
        {"role": "system", "content": system_prompt()},
        {"role": "user", "content": f"""Создай структуру презентации:

ТЕМА: {topic}
АУДИТОРИЯ: {audience}
КОЛИЧЕСТВО СЛАЙДОВ: {num_slides}

Ответь JSON-массивом. Каждый элемент:
{{
  "slide_number": 1,
  "layout": "title" | "agenda" | "content" | "metrics" | "two_columns" | "closing",
  "title": "Заголовок слайда",
  "subtitle": "Подзаголовок (опционально, пустая строка если не нужен)",
  "bullets": ["Пункт 1", "Пункт 2", "Пункт 3"],
  "notes": "Заметки для спикера"
}}

Типы layout:
- title: титульный слайд (только title + subtitle)
- agenda: повестка (bullets = список тем)
- content: основной контент (title + bullets)
- metrics: ключевые метрики (bullets = ["84%|Описание метрики", "2.3M|Описание"])
- two_columns: две колонки (bullets первые 3 = левая, остальные = правая)
- closing: финальный слайд (title + subtitle + bullets для контактов)

Ответь ТОЛЬКО JSON-массивом."""}
    ]


def generate_content_prompt(structure: list[dict], theses: list[str] = None) -> list[dict]:
    """Промпт для обогащения структуры контентом на основе тезисов."""
    theses_text = ""
    if theses:
        theses_text = f"\n\nТЕЗИСЫ ОТ ПОЛЬЗОВАТЕЛЯ (встроить в слайды):\n" + "\n".join(f"- {t}" for t in theses)

    return [
        {"role": "system", "content": system_prompt()},
        {"role": "user", "content": f"""Обогати структуру презентации конкретным контентом.
{theses_text}

ТЕКУЩАЯ СТРУКТУРА:
{__import__('json').dumps(structure, ensure_ascii=False, indent=2)}

Верни тот же JSON-массив, но с доработанным контентом:
- Добавь конкретные цифры и факты
- Раскрой каждый bullet до полной мысли (но не длиннее 15 слов)
- Для metrics — используй формат "ЗНАЧЕНИЕ|Описание"
- Для closing — добавь email, телефон (выдумай правдоподобные)

Ответь ТОЛЬКО JSON-массивом."""}
    ]


def edit_slide_prompt(slide: dict, instruction: str) -> list[dict]:
    """Промпт для редактирования конкретного слайда."""
    return [
        {"role": "system", "content": system_prompt()},
        {"role": "user", "content": f"""Отредактируй слайд по инструкции пользователя.

ТЕКУЩИЙ СЛАЙД:
{__import__('json').dumps(slide, ensure_ascii=False, indent=2)}

ИНСТРУКЦИЯ: {instruction}

Верни ОДИН обновлённый объект слайда (тот же формат JSON). Сохрани slide_number и layout если пользователь не просит сменить.
Ответь ТОЛЬКО JSON-объектом."""}
    ]
