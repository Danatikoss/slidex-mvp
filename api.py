#!/usr/bin/env python3
# ─── SLIDEX / api.py ─────────────────────────────────────────────────────────
# FastAPI backend — serves React frontend and handles AI requests
# Run: uvicorn api:app --reload --port 8000
# ─────────────────────────────────────────────────────────────────────────────

import os
import io
from pathlib import Path

# Load .env
env_path = Path(__file__).parent / ".env"
if env_path.exists():
    for line in env_path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip())

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from llm import chat_json, chat
from prompts import generate_structure_prompt, edit_slide_prompt

app = FastAPI(title="SLIDEX API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request models ───────────────────────────────────────────────────────────

class StructureReq(BaseModel):
    message: str
    audience: str = "Руководители"
    num_slides: int = 8


class ChatReq(BaseModel):
    message: str
    slide_index: int = 0
    slides: list[dict] = []
    history: list[dict] = []


# ─── API routes ───────────────────────────────────────────────────────────────

@app.post("/api/structure")
async def generate_structure(req: StructureReq):
    """Generate slide structure from user message."""
    messages = generate_structure_prompt(req.message, req.audience, req.num_slides)
    structure = chat_json(messages)

    if not structure:
        return {"slides": [
            {"title": "Титульный слайд", "layout": "title"},
            {"title": "Повестка", "layout": "agenda"},
            {"title": "Основные положения", "layout": "content"},
            {"title": "Ключевые метрики", "layout": "metrics"},
            {"title": "Стратегия", "layout": "content"},
            {"title": "Дорожная карта", "layout": "content"},
            {"title": "Команда", "layout": "content"},
            {"title": "Следующие шаги", "layout": "closing"},
        ]}

    if isinstance(structure, dict) and "slides" in structure:
        structure = structure["slides"]

    return {"slides": structure}


@app.post("/api/chat")
async def chat_message(req: ChatReq):
    """Handle chat messages for slide editing."""
    current_slide = req.slides[req.slide_index] if req.slides and req.slide_index < len(req.slides) else {}

    # Detect slide-edit intent
    edit_keywords = ["измени", "обнови", "добавь", "убери", "удали", "замени", "перепиши", "сделай", "поменяй", "исправь"]
    is_edit = current_slide and any(kw in req.message.lower() for kw in edit_keywords)

    if is_edit:
        messages = edit_slide_prompt(current_slide, req.message)
        updated = chat_json(messages)
        if updated and isinstance(updated, dict):
            return {"text": f"Слайд «{updated.get('title', '')}» обновлён.", "updated_slide": updated}

    # General conversation with full history
    sys_msg = {
        "role": "system",
        "content": (
            "Ты SLIDEX AI — профессиональный помощник по созданию презентаций. "
            "Ты помогаешь пользователям создавать и редактировать слайды для корпоративных и государственных нужд. "
            "Отвечай кратко и по делу на русском языке."
        )
    }
    messages = [sys_msg]
    for h in req.history:
        if h.get("role") in ("user", "assistant") and h.get("content"):
            messages.append({"role": h["role"], "content": h["content"]})
    messages.append({"role": "user", "content": req.message})

    response = chat(messages)
    return {"text": response}


@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """Extract text from uploaded document (PDF, PPTX, DOCX, TXT)."""
    content = await file.read()
    filename = file.filename or ""
    ext = Path(filename).suffix.lower()
    text = ""

    try:
        if ext == ".txt":
            text = content.decode("utf-8", errors="ignore")

        elif ext == ".pdf":
            try:
                import pdfplumber
                with pdfplumber.open(io.BytesIO(content)) as pdf:
                    text = "\n".join(page.extract_text() or "" for page in pdf.pages)
            except ImportError:
                return {"error": "pdfplumber не установлен. Установите: pip install pdfplumber", "text": ""}

        elif ext in (".pptx", ".ppt"):
            try:
                from pptx import Presentation
                prs = Presentation(io.BytesIO(content))
                parts = []
                for slide in prs.slides:
                    for shape in slide.shapes:
                        if hasattr(shape, "text") and shape.text.strip():
                            parts.append(shape.text.strip())
                text = "\n".join(parts)
            except ImportError:
                return {"error": "python-pptx не установлен. Установите: pip install python-pptx", "text": ""}

        elif ext in (".docx", ".doc"):
            try:
                import docx
                doc = docx.Document(io.BytesIO(content))
                text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
            except ImportError:
                return {"error": "python-docx не установлен. Установите: pip install python-docx", "text": ""}

        else:
            return {"error": f"Формат {ext} не поддерживается", "text": ""}

    except Exception as e:
        return {"error": str(e), "text": ""}

    # Truncate to avoid token overflow (~12k chars ≈ ~3k tokens)
    text = text[:12000]
    return {"text": text, "filename": filename}


# ─── Serve React frontend ─────────────────────────────────────────────────────

dist = Path(__file__).parent / "frontend" / "dist"
if dist.exists():
    app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        return FileResponse(dist / "index.html")
