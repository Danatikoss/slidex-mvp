#!/usr/bin/env python3
# ─── SLIDEX / app.py ──────────────────────────────────────────────────────
# MVP: CLI-интерфейс для генерации презентаций
# Запуск: python app.py
#
# Flow:
# 1. Пользователь вводит тему, аудиторию, кол-во слайдов
# 2. LLM генерирует структуру (JSON)
# 3. Пользователь может отредактировать через чат
# 4. Рендер в HTML + PDF
#
# Зависимости: requests, jinja2, playwright (node)
# ───────────────────────────────────────────────────────────────────────────

import os
import json
import sys
from pathlib import Path
from dotenv import load_dotenv

# Загрузить .env
env_path = Path(__file__).parent / ".env"
if env_path.exists():
    # Простой парсер .env (без python-dotenv)
    for line in env_path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip())

from llm import chat_json, chat
from prompts import generate_structure_prompt, generate_content_prompt, edit_slide_prompt
from renderer import generate_pdf, save_html
from brand_config import BRAND


def print_header():
    print("\n" + "=" * 60)
    print("  SLIDEX — AI Генератор Презентаций")
    print(f"  Клиент: {BRAND['company']}")
    print("=" * 60)


def print_structure(slides: list[dict]):
    """Красиво выводит структуру слайдов."""
    print(f"\n{'─' * 50}")
    print(f"  СТРУКТУРА: {len(slides)} слайдов")
    print(f"{'─' * 50}")
    for s in slides:
        layout_tag = f"[{s['layout'].upper()}]"
        print(f"  {s['slide_number']:02d}. {layout_tag:14s} {s['title']}")
        if s.get("bullets"):
            for b in s["bullets"][:3]:
                print(f"      • {b[:60]}{'...' if len(b) > 60 else ''}")
            if len(s.get("bullets", [])) > 3:
                print(f"      ... и ещё {len(s['bullets']) - 3}")
    print(f"{'─' * 50}\n")


def step_1_input() -> tuple[str, str, int]:
    """Шаг 1: Получить параметры от пользователя."""
    print("\n📋 Шаг 1: Расскажите о презентации\n")

    topic = input("  Тема: ").strip()
    if not topic:
        topic = "Стратегия цифровизации госсектора на 2025-2030"
        print(f"  → Используем: {topic}")

    audience = input("  Аудитория: ").strip()
    if not audience:
        audience = "Руководители министерств и ведомств"
        print(f"  → Используем: {audience}")

    slides_str = input("  Кол-во слайдов (8): ").strip()
    num_slides = int(slides_str) if slides_str.isdigit() else 8
    print(f"  → Слайдов: {num_slides}")

    return topic, audience, num_slides


def step_2_generate(topic: str, audience: str, num_slides: int) -> list[dict] | None:
    """Шаг 2: LLM генерирует структуру."""
    print("\n⚡ Шаг 2: Генерирую структуру...\n")

    messages = generate_structure_prompt(topic, audience, num_slides)
    structure = chat_json(messages)

    if not structure:
        print("  [!] Не удалось получить структуру. Попробуйте ещё раз.")
        return None

    if isinstance(structure, dict) and "slides" in structure:
        structure = structure["slides"]

    print_structure(structure)
    return structure


def step_3_edit(slides: list[dict]) -> list[dict]:
    """Шаг 3: Интерактивное редактирование через чат."""
    print("💬 Шаг 3: Редактирование (введите 'готово' для завершения)\n")
    print("  Команды:")
    print("  • 'готово'          — завершить и рендерить PDF")
    print("  • 'слайд 3: ...'   — отредактировать конкретный слайд")
    print("  • 'обогатить'       — LLM дополнит контент деталями")
    print("  • 'показать'        — показать текущую структуру")
    print()

    while True:
        user_input = input("  Вы: ").strip()

        if not user_input:
            continue

        if user_input.lower() in ("готово", "done", "exit", "выход"):
            break

        if user_input.lower() in ("показать", "show", "структура"):
            print_structure(slides)
            continue

        if user_input.lower() in ("обогатить", "enrich"):
            print("  ⚡ Обогащаю контент...")
            messages = generate_content_prompt(slides)
            enriched = chat_json(messages)
            if enriched:
                if isinstance(enriched, dict) and "slides" in enriched:
                    enriched = enriched["slides"]
                slides = enriched
                print_structure(slides)
                print("  ✅ Контент обогащён")
            else:
                print("  [!] Не удалось обогатить. Попробуйте ещё раз.")
            continue

        # Редактирование конкретного слайда: "слайд 3: сделай заголовок короче"
        if user_input.lower().startswith("слайд "):
            try:
                parts = user_input.split(":", 1)
                slide_num = int(parts[0].replace("слайд", "").strip())
                instruction = parts[1].strip() if len(parts) > 1 else "улучши этот слайд"

                idx = slide_num - 1
                if 0 <= idx < len(slides):
                    print(f"  ⚡ Редактирую слайд {slide_num}...")
                    messages = edit_slide_prompt(slides[idx], instruction)
                    updated = chat_json(messages)
                    if updated:
                        slides[idx] = updated
                        print(f"  ✅ Слайд {slide_num} обновлён: {updated.get('title', '')}")
                    else:
                        print("  [!] Не удалось обновить слайд.")
                else:
                    print(f"  [!] Слайд {slide_num} не найден (всего {len(slides)})")
            except (ValueError, IndexError):
                print("  [!] Формат: 'слайд 3: инструкция'")
            continue

        # Общий запрос — отправляем как есть
        print("  ⚡ Думаю...")
        response = chat([
            {"role": "system", "content": "Ты SLIDEX AI. Помоги пользователю с презентацией. Отвечай кратко на русском."},
            {"role": "user", "content": user_input},
        ])
        print(f"  AI: {response}\n")

    return slides


def step_4_render(slides: list[dict], name: str = "presentation"):
    """Шаг 4: Рендер в HTML + PDF."""
    print(f"\n🎨 Шаг 4: Рендерю презентацию...\n")

    # Всегда сохраняем HTML
    html_path = save_html(slides, f"{name}.html")

    # Пробуем PDF
    try:
        pdf_path = generate_pdf(slides, name)
        if pdf_path.exists():
            print(f"\n  📄 PDF: {pdf_path}")
    except Exception as e:
        print(f"  [!] PDF рендер не удался: {e}")
        print(f"  → HTML доступен: {html_path}")

    # Сохраняем JSON структуру
    json_path = Path("output") / f"{name}.json"
    json_path.write_text(json.dumps(slides, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  📋 JSON: {json_path}")

    print(f"\n{'=' * 60}")
    print("  ✅ Готово! Файлы в папке ./output/")
    print(f"{'=' * 60}\n")


def main():
    print_header()

    # Шаг 1: Ввод
    topic, audience, num_slides = step_1_input()

    # Шаг 2: Генерация
    slides = step_2_generate(topic, audience, num_slides)
    if not slides:
        print("\nПопробуйте запустить ещё раз.")
        sys.exit(1)

    # Шаг 3: Редактирование
    slides = step_3_edit(slides)

    # Шаг 4: Рендер
    name = topic[:40].replace(" ", "_").replace("/", "-")
    step_4_render(slides, name)


if __name__ == "__main__":
    main()
