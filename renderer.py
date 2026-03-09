# ─── SLIDEX / renderer.py ──────────────────────────────────────────────────
# Jinja2 → HTML → PDF (Playwright)
# Зависимости: jinja2, playwright

import os
import json
import subprocess
from datetime import datetime
from pathlib import Path
from jinja2 import Environment, FileSystemLoader

from brand_config import BRAND

TEMPLATES_DIR = Path(__file__).parent / "templates"
OUTPUT_DIR = Path(__file__).parent / "output"
OUTPUT_DIR.mkdir(exist_ok=True)


def render_html(slides: list[dict]) -> str:
    """Рендерит список слайдов в HTML-строку через Jinja2."""
    env = Environment(loader=FileSystemLoader(str(TEMPLATES_DIR)))
    template = env.get_template("slide.html")

    html = template.render(
        slides=slides,
        brand=BRAND,
        year=datetime.now().year,
    )
    return html


def save_html(slides: list[dict], filename: str = "presentation.html") -> Path:
    """Сохраняет HTML-файл презентации."""
    html = render_html(slides)
    path = OUTPUT_DIR / filename
    path.write_text(html, encoding="utf-8")
    print(f"[OK] HTML сохранён: {path}")
    return path


def html_to_pdf(html_path: Path, pdf_path: Path = None) -> Path:
    """Конвертирует HTML в PDF через Playwright (Chromium)."""
    if pdf_path is None:
        pdf_path = html_path.with_suffix(".pdf")

    # Используем playwright CLI (node.js) — надёжнее чем Python-биндинги
    # т.к. не требует async
    script = f"""
const {{ chromium }} = require('playwright');
(async () => {{
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('file://{html_path.absolute()}', {{ waitUntil: 'networkidle' }});
    await page.pdf({{
        path: '{pdf_path.absolute()}',
        width: '{BRAND["slide_width"]}',
        height: '{BRAND["slide_height"]}',
        printBackground: true,
        margin: {{ top: '0', right: '0', bottom: '0', left: '0' }},
    }});
    await browser.close();
    console.log('PDF OK');
}})();
"""
    script_path = OUTPUT_DIR / "_render.js"
    script_path.write_text(script)

    try:
        result = subprocess.run(
            ["node", str(script_path)],
            capture_output=True, text=True, timeout=30,
        )
        if result.returncode == 0:
            print(f"[OK] PDF сохранён: {pdf_path}")
        else:
            print(f"[ERR] Playwright:\n{result.stderr}")
    except subprocess.TimeoutExpired:
        print("[ERR] Таймаут рендеринга PDF")
    except FileNotFoundError:
        print("[ERR] Node.js не найден. Установите Node.js и playwright.")

    # Cleanup
    script_path.unlink(missing_ok=True)
    return pdf_path


def generate_pdf(slides: list[dict], name: str = "presentation") -> Path:
    """Полный pipeline: slides JSON → HTML → PDF."""
    html_path = save_html(slides, f"{name}.html")
    pdf_path = html_to_pdf(html_path, OUTPUT_DIR / f"{name}.pdf")
    return pdf_path
