# SLIDEX — AI Presentation Generator

AI-powered presentation builder for government/enterprise use cases. Dark-themed editor with slide library, AI chat, and PDF export.

## Stack

- **Frontend**: React 18 + Vite (dashboard, editor, slide library, AI chat)
- **Backend**: FastAPI + Python
- **LLM**: Kimi K2 via OpenRouter
- **PDF**: Playwright (Chromium)

## Quick Start

### Backend
```bash
pip install -r requirements.txt
cp .env.example .env   # add OPENROUTER_API_KEY
uvicorn api:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# http://localhost:5173
```

## Environment

Create `.env` in project root:
```
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=moonshotai/kimi-k2:free
```

## Project Structure

```
slidex-mvp/
├── frontend/             # React + Vite UI
│   ├── src/
│   │   ├── App.jsx       # Dashboard + Editor
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── api.py                # FastAPI — /api/structure, /api/chat
├── llm.py                # OpenRouter LLM client
├── prompts.py            # Prompt templates
├── renderer.py           # HTML/PDF renderer (Jinja2 + Playwright)
├── brand_config.py       # Brand config
├── templates/            # Jinja2 HTML templates
├── output/               # Generated files
└── requirements.txt
```

## Slide JSON Format

```json
{
  "slide_number": 1,
  "layout": "title | agenda | content | metrics | two_columns | closing",
  "title": "Заголовок",
  "subtitle": "Подзаголовок",
  "bullets": ["Пункт 1", "Пункт 2"],
  "notes": "Заметки спикера"
}
```
