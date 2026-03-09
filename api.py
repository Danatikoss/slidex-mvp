#!/usr/bin/env python3
# ─── SLIDEX / api.py ─────────────────────────────────────────────────────────
# FastAPI backend — serves React frontend and handles AI requests
# Run: uvicorn api:app --reload --port 8000
# ─────────────────────────────────────────────────────────────────────────────

import os
from pathlib import Path

# Load .env
env_path = Path(__file__).parent / ".env"
if env_path.exists():
    for line in env_path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip())

from fastapi import FastAPI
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


# ─── API routes ───────────────────────────────────────────────────────────────

@app.post("/api/structure")
async def generate_structure(req: StructureReq):
    """Generate slide structure from user message."""
    messages = generate_structure_prompt(req.message, req.audience, req.num_slides)
    structure = chat_json(messages)

    if not structure:
        # Fallback structure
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

    if current_slide and req.message:
        messages = edit_slide_prompt(current_slide, req.message)
        updated = chat_json(messages)
        if updated and isinstance(updated, dict):
            return {"text": f"Слайд «{updated.get('title', '')}» обновлён.", "updated_slide": updated}

    response = chat([
        {"role": "system", "content": "Ты SLIDEX AI — помощник по созданию презентаций. Отвечай кратко на русском."},
        {"role": "user", "content": req.message},
    ])
    return {"text": response}


# ─── Serve React frontend ─────────────────────────────────────────────────────

dist = Path(__file__).parent / "frontend" / "dist"
if dist.exists():
    app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        return FileResponse(dist / "index.html")
