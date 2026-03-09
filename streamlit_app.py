#!/usr/bin/env python3
# ─── SLIDEX / streamlit_app.py ─────────────────────────────────────────────
# Streamlit UI стилизованный под React макет SLIDEX v5
# Запуск: streamlit run streamlit_app.py --server.port 8501
# ───────────────────────────────────────────────────────────────────────────

import os
import json
import time
from pathlib import Path
from datetime import datetime

# ── .env loader ──
env_path = Path(__file__).parent / ".env"
if env_path.exists():
    for line in env_path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip())

import streamlit as st
from llm import chat_json, chat
from prompts import generate_structure_prompt, generate_content_prompt, edit_slide_prompt
from renderer import save_html, generate_pdf
from brand_config import BRAND

# ─── DESIGN TOKENS ─────────────────────────────────────────────────────────
T = {
    "bg": "#01101E", "surface": "#071828", "surface2": "#0a2035",
    "border": "#0e2d47", "border2": "#1a3d5c", "accent": "#3173DD",
    "accentLow": "#3173DD1A", "text": "#E2EBF4",
    "textMid": "#7A9BB5", "textLow": "#4A6E8A",
    "success": "#2ECC71", "warn": "#E88C31", "error": "#E84040",
}

# ─── PAGE CONFIG ───────────────────────────────────────────────────────────
st.set_page_config(
    page_title="SLIDEX — AI Презентации",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# ─── MASSIVE CSS INJECTION ─────────────────────────────────────────────────
st.markdown(f"""
<style>
    /* ── Reset Streamlit defaults ── */
    .stApp {{ background: {T['bg']} !important; }}
    header[data-testid="stHeader"] {{ display: none !important; }}
    .block-container {{ padding: 0 !important; max-width: 100% !important; }}
    [data-testid="stSidebar"] {{ display: none !important; }}
    footer {{ display: none !important; }}
    .stDeployButton {{ display: none !important; }}
    #MainMenu {{ display: none !important; }}
    div[data-testid="stStatusWidget"] {{ display: none !important; }}

    /* ── Typography ── */
    @import url('https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600&display=swap');
    * {{ font-family: 'Golos Text', 'Inter', system-ui, sans-serif !important; }}

    /* ── Custom Header ── */
    .slidex-header {{
        height: 54px;
        background: {T['surface']};
        border-bottom: 1px solid {T['border']};
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        position: sticky;
        top: 0;
        z-index: 999;
    }}
    .slidex-logo {{
        display: flex;
        align-items: center;
        gap: 10px;
    }}
    .slidex-logo-icon {{
        width: 30px; height: 30px;
        background: {T['accent']};
        border-radius: 8px;
        display: flex; align-items: center; justify-content: center;
        color: white; font-weight: 800; font-size: 14px;
    }}
    .slidex-logo-text {{
        font-size: 14px; font-weight: 800;
        letter-spacing: 0.08em; color: white;
    }}
    .header-title {{
        font-size: 13px; font-weight: 600; color: {T['text']};
    }}
    .header-badge {{
        background: {T['success']}15;
        border: 1px solid {T['success']}28;
        border-radius: 5px;
        padding: 2px 9px;
        font-size: 9px;
        color: {T['success']};
        font-weight: 800;
        letter-spacing: 0.08em;
        font-family: monospace !important;
    }}
    .header-right {{
        display: flex; align-items: center; gap: 8px;
    }}

    /* ── Main Layout ── */
    .main-layout {{
        display: flex;
        height: calc(100vh - 54px);
        overflow: hidden;
    }}

    /* ── Chat Panel ── */
    .chat-panel {{
        width: 340px;
        min-width: 340px;
        background: {T['surface']};
        border-right: 1px solid {T['border']};
        display: flex;
        flex-direction: column;
    }}
    .chat-tabs {{
        display: flex;
        border-bottom: 1px solid {T['border']};
    }}
    .chat-tab {{
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 11px 0;
        font-size: 12px;
        color: {T['textLow']};
        cursor: pointer;
        border-bottom: 2px solid transparent;
        transition: all 0.15s;
        background: none;
        border-top: none; border-left: none; border-right: none;
    }}
    .chat-tab.active {{
        color: {T['text']};
        font-weight: 700;
        border-bottom-color: {T['accent']};
    }}
    .chat-messages {{
        flex: 1;
        overflow-y: auto;
        padding: 13px 12px 8px;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }}
    .msg-user {{
        display: flex;
        justify-content: flex-end;
    }}
    .msg-user-bubble {{
        background: {T['accentLow']};
        border: 1px solid {T['accent']}35;
        border-radius: 12px 12px 4px 12px;
        padding: 8px 12px;
        max-width: 88%;
    }}
    .msg-user-bubble p {{ margin: 0; font-size: 12px; color: {T['text']}; line-height: 1.55; }}

    .msg-ai-header {{
        display: flex; align-items: center; gap: 6px; margin-bottom: 4px;
    }}
    .msg-ai-icon {{
        width: 17px; height: 17px; border-radius: 5px;
        background: {T['accent']};
        display: flex; align-items: center; justify-content: center;
        font-size: 9px; color: white;
    }}
    .msg-ai-label {{
        font-size: 10px; color: {T['textLow']};
        font-weight: 700; letter-spacing: 0.06em;
    }}
    .msg-ai-bubble {{
        background: {T['surface2']};
        border: 1px solid {T['border']};
        border-radius: 4px 12px 12px 12px;
        padding: 8px 12px;
    }}
    .msg-ai-bubble p {{ margin: 0; font-size: 12px; color: {T['textMid']}; line-height: 1.55; }}

    /* AI Questions block */
    .msg-questions {{
        background: {T['bg']};
        border: 1px solid {T['border']};
        border-radius: 10px;
        padding: 10px 12px;
    }}
    .msg-q-item {{
        display: flex; align-items: flex-start; gap: 8px; padding: 6px 0;
    }}
    .msg-q-num {{
        width: 20px; height: 20px; border-radius: 5px;
        background: {T['accentLow']};
        border: 1px solid {T['accent']}30;
        display: flex; align-items: center; justify-content: center;
        font-size: 10px; font-weight: 800; color: {T['accent']};
        flex-shrink: 0;
    }}
    .msg-q-text {{ font-size: 12px; color: {T['text']}; line-height: 1.45; font-weight: 500; }}

    /* Structure block */
    .structure-block {{
        background: {T['bg']};
        border: 1px solid {T['border']};
        border-radius: 10px;
        overflow: hidden;
    }}
    .structure-header {{
        padding: 8px 12px 6px;
        border-bottom: 1px solid {T['border']};
        display: flex; justify-content: space-between;
    }}
    .structure-label {{
        font-size: 10px; color: {T['textLow']};
        font-weight: 700; letter-spacing: 0.08em;
    }}
    .structure-item {{
        display: flex; align-items: center; gap: 9px;
        padding: 6px 12px;
        border-left: 2px solid transparent;
        cursor: pointer;
        transition: all 0.1s;
    }}
    .structure-item:hover {{ background: {T['accentLow']}; }}
    .structure-item.active {{
        background: {T['accentLow']};
        border-left-color: {T['accent']};
    }}
    .structure-num {{
        font-size: 9px; color: {T['textLow']};
        font-family: monospace !important; font-weight: 700; width: 15px;
    }}
    .structure-item.active .structure-num {{ color: {T['accent']}; }}
    .structure-title {{ font-size: 12px; color: {T['textMid']}; flex: 1; }}
    .structure-item.active .structure-title {{ color: {T['text']}; }}

    /* Confirm block */
    .confirm-block {{
        background: {T['success']}15;
        border: 1px solid {T['success']}28;
        border-radius: 9px;
        padding: 9px 12px;
    }}
    .confirm-label {{
        font-size: 10px; color: {T['success']};
        font-weight: 700; letter-spacing: 0.06em;
    }}
    .confirm-text {{ font-size: 12px; color: {T['textMid']}; line-height: 1.5; margin-top: 4px; }}

    /* Chat input area */
    .chat-input-area {{
        padding: 9px 11px 13px;
        border-top: 1px solid {T['border']};
    }}
    .chat-input-hint {{
        font-size: 10px; color: {T['textLow']};
        text-align: center; margin-top: 5px;
    }}

    /* ── Canvas Area ── */
    .canvas-area {{
        flex: 1;
        display: flex;
        flex-direction: column;
        background: {T['bg']};
        overflow: hidden;
    }}
    .canvas-toolbar {{
        height: 44px;
        background: {T['surface']};
        border-bottom: 1px solid {T['border']};
        display: flex;
        align-items: center;
        padding: 0 20px;
        justify-content: space-between;
    }}
    .toolbar-left {{
        display: flex; align-items: center; gap: 8px;
        font-size: 11px; color: {T['textLow']};
    }}
    .toolbar-left strong {{ color: {T['text']}; font-weight: 600; }}
    .toolbar-sep {{
        width: 1px; height: 12px;
        background: {T['border']}; margin: 0 4px;
    }}
    .toolbar-slide-name {{ font-size: 11px; color: {T['textMid']}; }}

    /* Canvas viewport */
    .canvas-viewport {{
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 22px 30px;
        overflow: hidden;
    }}

    /* Slide frame */
    .slide-frame {{
        width: 100%;
        max-width: 860px;
        aspect-ratio: 16/9;
        background: #061422;
        border-radius: 12px;
        border: 1px solid {T['border2']};
        box-shadow: 0 20px 70px #00000055;
        position: relative;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 44px 60px;
    }}
    .slide-frame::before {{
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 3px;
        background: linear-gradient(90deg, {T['accent']}, {T['accent']}50, transparent);
    }}
    .slide-tag {{
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: {T['accent']};
        font-family: monospace !important;
        display: flex;
        align-items: center;
        gap: 7px;
        margin-bottom: 16px;
    }}
    .slide-tag::before {{
        content: '';
        width: 18px; height: 2px;
        background: {T['accent']};
        display: block;
    }}
    .slide-h1 {{
        font-size: 36px;
        font-weight: 900;
        color: {T['text']};
        line-height: 1.05;
        letter-spacing: -0.04em;
        margin-bottom: 12px;
        max-width: 70%;
    }}
    .slide-h1 .accent {{ color: {T['accent']}; }}
    .slide-h2 {{
        font-size: 26px;
        font-weight: 800;
        color: {T['text']};
        letter-spacing: -0.03em;
        margin-bottom: 18px;
    }}
    .slide-subtitle {{
        font-size: 13px;
        color: {T['textMid']};
        line-height: 1.6;
    }}
    .slide-bullet {{
        display: flex;
        align-items: flex-start;
        gap: 12px;
        font-size: 15px;
        color: {T['textMid']};
        line-height: 1.5;
        margin-bottom: 10px;
    }}
    .slide-bullet-dot {{
        width: 6px; height: 6px;
        border-radius: 50%;
        background: {T['accent']};
        flex-shrink: 0;
        margin-top: 8px;
    }}
    .slide-number {{
        position: absolute;
        bottom: 20px; right: 32px;
        font-size: 11px;
        color: {T['textMid']}60;
        font-family: monospace !important;
        font-weight: 700;
    }}
    .slide-deco {{
        position: absolute;
        right: 50px; top: 50%;
        transform: translateY(-50%);
        width: 160px; height: 160px;
        border-radius: 50%;
        background: radial-gradient(circle, {T['accent']}18, transparent 70%);
        border: 1px solid {T['accent']}20;
    }}

    /* Agenda items */
    .agenda-item {{
        display: flex; align-items: center; gap: 14px;
        padding: 12px 18px;
        background: {T['surface2']};
        border-radius: 8px;
        border: 1px solid {T['border']};
        margin-bottom: 8px;
    }}
    .agenda-bar {{
        width: 3px; height: 18px;
        background: {T['accent']};
        border-radius: 2px;
        opacity: 0.7;
    }}
    .agenda-text {{ font-size: 15px; color: {T['text']}; font-weight: 500; }}

    /* Metric cards */
    .metrics-grid {{
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 14px;
    }}
    .metric-card {{
        background: {T['surface2']};
        border: 1px solid {T['border']};
        border-radius: 10px;
        padding: 18px 16px 14px;
    }}
    .metric-value {{
        font-size: 30px;
        font-weight: 900;
        color: {T['accent']};
        letter-spacing: -0.04em;
        margin-bottom: 4px;
    }}
    .metric-label {{
        font-size: 12px; color: {T['textMid']}; line-height: 1.4;
    }}

    /* ── Slide Strip ── */
    .slide-strip {{
        height: 110px;
        background: {T['surface']};
        border-top: 1px solid {T['border']};
        display: flex;
        align-items: center;
        padding: 0 16px;
        gap: 10px;
        overflow-x: auto;
    }}
    .slide-strip::-webkit-scrollbar {{ height: 3px; }}
    .slide-strip::-webkit-scrollbar-thumb {{ background: {T['border2']}; border-radius: 2px; }}

    .slide-thumb {{
        flex-shrink: 0;
        width: 140px;
        cursor: pointer;
    }}
    .slide-thumb-box {{
        width: 140px; height: 84px;
        border-radius: 7px;
        border: 2px solid {T['border']};
        background: {T['surface']};
        position: relative;
        overflow: hidden;
        transition: all 0.15s;
        padding: 8px;
    }}
    .slide-thumb-box.active {{
        border-color: {T['accent']};
        background: {T['surface2']};
        box-shadow: 0 0 0 3px {T['accentLow']};
    }}
    .slide-thumb-box.active::before {{
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 2px;
        background: {T['accent']};
    }}
    .slide-thumb-label {{
        font-size: 10px;
        color: {T['textMid']};
        text-align: center;
        margin-top: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 140px;
    }}
    .slide-thumb-label.active {{
        color: {T['text']};
        font-weight: 600;
    }}
    .slide-thumb-num {{
        position: absolute;
        bottom: 3px; right: 5px;
        font-size: 8px;
        color: {T['textLow']};
        font-family: monospace !important;
        font-weight: 700;
    }}
    .slide-thumb-box.active .slide-thumb-num {{ color: {T['accent']}; }}

    /* ── Empty state ── */
    .empty-state {{
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        gap: 14px;
        opacity: 0.6;
    }}
    .empty-icon {{
        width: 52px; height: 52px;
        border-radius: 14px;
        background: {T['surface2']};
        border: 1px solid {T['border']};
        display: flex; align-items: center; justify-content: center;
        font-size: 22px;
    }}
    .empty-title {{ font-size: 15px; font-weight: 700; color: {T['textMid']}; }}
    .empty-desc {{ font-size: 12px; color: {T['textLow']}; text-align: center; line-height: 1.5; }}

    /* ── Speaker notes ── */
    .notes-area {{
        background: {T['surface']};
        border-top: 1px solid {T['border']};
        padding: 8px 16px;
    }}
    .notes-label {{
        font-size: 10px; font-weight: 700;
        color: {T['textLow']}; letter-spacing: 0.06em;
        margin-bottom: 4px;
    }}

    /* ── Streamlit overrides ── */
    .stTextInput > div > div > input {{
        background: {T['bg']} !important;
        border: 1px solid {T['border']} !important;
        color: {T['text']} !important;
        border-radius: 10px !important;
        font-size: 12px !important;
    }}
    .stTextInput > div > div > input:focus {{
        border-color: {T['accent']}80 !important;
        box-shadow: none !important;
    }}
    .stTextArea > div > div > textarea {{
        background: {T['bg']} !important;
        border: 1px solid {T['border']} !important;
        color: {T['text']} !important;
        border-radius: 8px !important;
        font-size: 12px !important;
    }}
    .stButton > button {{
        background: {T['accent']} !important;
        color: white !important;
        border: none !important;
        border-radius: 9px !important;
        font-weight: 600 !important;
        font-size: 12px !important;
        padding: 8px 20px !important;
    }}
    .stButton > button:hover {{
        opacity: 0.9;
    }}
    div[data-testid="stChatInput"] {{
        background: {T['bg']} !important;
    }}
    div[data-testid="stChatInput"] textarea {{
        background: {T['bg']} !important;
        color: {T['text']} !important;
        font-size: 12px !important;
    }}
    .stChatMessage {{
        background: transparent !important;
        padding: 4px 0 !important;
    }}
    div[data-testid="stExpander"] {{
        background: {T['surface']} !important;
        border: 1px solid {T['border']} !important;
        border-radius: 10px !important;
    }}
    div[data-testid="stExpander"] summary {{
        color: {T['textMid']} !important;
    }}
    .stTabs [data-baseweb="tab-list"] {{
        gap: 0;
        background: {T['surface']};
        border-bottom: 1px solid {T['border']};
    }}
    .stTabs [data-baseweb="tab"] {{
        color: {T['textLow']} !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        padding: 10px 20px !important;
    }}
    .stTabs [aria-selected="true"] {{
        color: {T['text']} !important;
        font-weight: 700 !important;
        border-bottom-color: {T['accent']} !important;
    }}
    .stSelectbox > div > div {{
        background: {T['surface']} !important;
        border-color: {T['border']} !important;
        color: {T['text']} !important;
    }}
    h1,h2,h3,h4,h5,h6 {{ color: {T['text']} !important; }}
    p, li, span, label {{ color: {T['textMid']}; }}
    .stDownloadButton > button {{
        background: none !important;
        border: 1px solid {T['border']} !important;
        color: {T['textMid']} !important;
    }}
</style>
""", unsafe_allow_html=True)

# ─── SESSION STATE ─────────────────────────────────────────────────────────
if "slides" not in st.session_state:
    st.session_state.slides = None
if "messages" not in st.session_state:
    st.session_state.messages = []
if "active" not in st.session_state:
    st.session_state.active = 0
if "phase" not in st.session_state:
    st.session_state.phase = "new"  # new | ready

# ─── HEADER ────────────────────────────────────────────────────────────────
has_slides = st.session_state.slides is not None and len(st.session_state.slides) > 0
title_text = "Новая презентация" if not has_slides else st.session_state.slides[0].get("title", "Презентация")

st.markdown(f"""
<div class="slidex-header">
    <div class="slidex-logo">
        <div class="slidex-logo-icon">S</div>
        <div class="slidex-logo-text">SLIDEX</div>
    </div>
    <div style="display:flex;align-items:center;gap:10px;">
        <span class="header-title">{title_text}</span>
        {'<span class="header-badge">ГОТОВО</span>' if has_slides else ''}
    </div>
    <div class="header-right">
        <span style="font-size:12px;color:{T['textLow']};">{BRAND['short_name']}</span>
    </div>
</div>
""", unsafe_allow_html=True)

# ─── MAIN LAYOUT ───────────────────────────────────────────────────────────
chat_col, canvas_col = st.columns([1, 2.5], gap="small")

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# LEFT: CHAT PANEL
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
with chat_col:
    chat_tab, thesis_tab = st.tabs(["💬 Чат", "📝 Тезисы"])

    with chat_tab:
        # ── Messages display ──
        msg_container = st.container(height=420)
        with msg_container:
            # Initial AI message for new presentations
            if not st.session_state.messages:
                st.session_state.messages = [
                    {"role": "assistant", "type": "text", "content": "Привет! Я помогу создать презентацию. Давайте начнём:"},
                    {"role": "assistant", "type": "questions", "content": ["Какая тема презентации?", "Кто будет аудиторией?", "Сколько слайдов нужно?"]}
                ]

            for msg in st.session_state.messages:
                if msg["role"] == "user":
                    st.markdown(f"""
                    <div class="msg-user">
                        <div class="msg-user-bubble"><p>{msg['content']}</p></div>
                    </div>""", unsafe_allow_html=True)

                elif msg["role"] == "assistant":
                    if msg.get("type") == "questions":
                        items_html = ""
                        for i, q in enumerate(msg["content"]):
                            items_html += f'<div class="msg-q-item"><div class="msg-q-num">{i+1}</div><span class="msg-q-text">{q}</span></div>'
                        st.markdown(f"""
                        <div class="msg-ai-header">
                            <div class="msg-ai-icon">✦</div>
                            <span class="msg-ai-label">SLIDEX AI</span>
                        </div>
                        <div class="msg-questions">{items_html}</div>
                        """, unsafe_allow_html=True)

                    elif msg.get("type") == "structure":
                        slides = st.session_state.slides or []
                        items_html = ""
                        for i, s in enumerate(slides):
                            active_cls = "active" if i == st.session_state.active else ""
                            items_html += f"""
                            <div class="structure-item {active_cls}">
                                <span class="structure-num">{i+1:02d}</span>
                                <span class="structure-title">{s.get('title','')}</span>
                            </div>"""
                        st.markdown(f"""
                        <div class="structure-block">
                            <div class="structure-header">
                                <span class="structure-label">СТРУКТУРА · {len(slides)} СЛАЙДОВ</span>
                            </div>
                            {items_html}
                        </div>""", unsafe_allow_html=True)

                    elif msg.get("type") == "confirm":
                        st.markdown(f"""
                        <div class="confirm-block">
                            <span class="confirm-label">✓ СТРУКТУРА СОЗДАНА</span>
                            <p class="confirm-text">{msg['content']}</p>
                        </div>""", unsafe_allow_html=True)

                    else:
                        st.markdown(f"""
                        <div class="msg-ai-header">
                            <div class="msg-ai-icon">✦</div>
                            <span class="msg-ai-label">SLIDEX AI</span>
                        </div>
                        <div class="msg-ai-bubble"><p>{msg['content']}</p></div>
                        """, unsafe_allow_html=True)

        # ── Chat input ──
        user_input = st.chat_input("Опишите тему или отредактируйте слайд...")
        if user_input:
            st.session_state.messages.append({"role": "user", "type": "text", "content": user_input})

            # ── If no slides yet — generate structure ──
            if not has_slides:
                with st.spinner("⚡ Генерирую структуру..."):
                    # Parse: try to extract topic, audience, slides count from freeform input
                    messages = generate_structure_prompt(
                        topic=user_input,
                        audience="Руководители",
                        num_slides=8
                    )
                    result = chat_json(messages)

                    if result:
                        if isinstance(result, dict) and "slides" in result:
                            result = result["slides"]
                        st.session_state.slides = result
                        st.session_state.phase = "ready"
                        st.session_state.active = 0
                        st.session_state.messages.append({"role": "assistant", "type": "text", "content": f"Создал структуру из {len(result)} слайдов."})
                        st.session_state.messages.append({"role": "assistant", "type": "structure", "content": ""})
                        st.session_state.messages.append({"role": "assistant", "type": "confirm", "content": "Слайды сгенерированы. Редактируйте через чат: «слайд 3: добавь KPI»"})
                    else:
                        st.session_state.messages.append({"role": "assistant", "type": "text", "content": "Не удалось сгенерировать. Попробуйте описать тему подробнее."})
                st.rerun()

            # ── Edit specific slide ──
            elif user_input.lower().startswith("слайд "):
                try:
                    parts = user_input.split(":", 1)
                    num = int(parts[0].replace("слайд", "").strip())
                    instr = parts[1].strip() if len(parts) > 1 else "улучши"
                    idx = num - 1
                    slides = st.session_state.slides
                    if 0 <= idx < len(slides):
                        with st.spinner(f"Редактирую слайд {num}..."):
                            messages = edit_slide_prompt(slides[idx], instr)
                            updated = chat_json(messages)
                            if updated:
                                slides[idx] = updated
                                st.session_state.slides = slides
                                st.session_state.active = idx
                                st.session_state.messages.append({"role": "assistant", "type": "text", "content": f"✅ Слайд {num} обновлён: {updated.get('title', '')}"})
                            else:
                                st.session_state.messages.append({"role": "assistant", "type": "text", "content": "Не удалось обновить."})
                except (ValueError, IndexError):
                    st.session_state.messages.append({"role": "assistant", "type": "text", "content": "Формат: «слайд 3: сделай заголовок короче»"})
                st.rerun()

            # ── General chat ──
            else:
                with st.spinner("Думаю..."):
                    resp = chat([
                        {"role": "system", "content": "Ты SLIDEX AI. Помоги с презентацией. Кратко на русском."},
                        {"role": "user", "content": user_input},
                    ])
                    st.session_state.messages.append({"role": "assistant", "type": "text", "content": resp})
                st.rerun()

    # ── Thesis tab ──
    with thesis_tab:
        st.markdown(f"""
        <div style="background:{T['accentLow']};border:1px solid {T['accent']}25;border-radius:9px;padding:10px 12px;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
                <span style="font-size:10px;font-weight:700;color:{T['accent']};letter-spacing:0.06em;">ℹ КАК РАБОТАТЬ</span>
            </div>
            <p style="margin:0;font-size:11px;color:{T['textMid']};line-height:1.5;">Добавьте ключевые тезисы — AI распределит их по слайдам.</p>
        </div>
        """, unsafe_allow_html=True)

        theses = st.text_area("Тезисы (по одному на строку)", height=200,
            placeholder="84% госуслуг онлайн\n2.3M пользователей eGov\n100% цифровизация к 2030")

        if st.button("✦ Применить к слайдам", disabled=not has_slides, use_container_width=True):
            if theses.strip() and st.session_state.slides:
                theses_list = [t.strip() for t in theses.strip().split("\n") if t.strip()]
                with st.spinner("Обогащаю контент тезисами..."):
                    messages = generate_content_prompt(st.session_state.slides, theses_list)
                    enriched = chat_json(messages)
                    if enriched:
                        if isinstance(enriched, dict) and "slides" in enriched:
                            enriched = enriched["slides"]
                        st.session_state.slides = enriched
                        st.session_state.messages.append({"role": "assistant", "type": "text", "content": f"✅ Тезисы применены к {len(enriched)} слайдам."})
                st.rerun()

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# RIGHT: CANVAS + SLIDE STRIP
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
with canvas_col:
    slides = st.session_state.slides

    if has_slides:
        active = st.session_state.active
        if active >= len(slides):
            active = 0
            st.session_state.active = 0
        slide = slides[active]
        layout = slide.get("layout", "content")

        # ── Canvas toolbar ──
        tb_left, tb_right = st.columns([2, 1])
        with tb_left:
            st.markdown(f"""
            <div style="display:flex;align-items:center;gap:8px;padding:6px 0;">
                <span style="font-size:11px;color:{T['textLow']};">Слайд <strong style="color:{T['text']};">{active+1}</strong> из {len(slides)}</span>
                <div style="width:1px;height:12px;background:{T['border']};margin:0 4px;"></div>
                <span style="font-size:11px;color:{T['textMid']};">{slide.get('title','')}</span>
                <div style="width:1px;height:12px;background:{T['border']};margin:0 4px;"></div>
                <span style="font-size:10px;color:{T['textLow']};background:{T['surface2']};padding:2px 8px;border-radius:4px;border:1px solid {T['border']};font-family:monospace;">{layout.upper()}</span>
            </div>
            """, unsafe_allow_html=True)
        with tb_right:
            c1, c2, c3 = st.columns(3)
            with c1:
                if st.button("⬅", key="prev", use_container_width=True):
                    st.session_state.active = max(0, active - 1)
                    st.rerun()
            with c2:
                if st.button("➡", key="next", use_container_width=True):
                    st.session_state.active = min(len(slides) - 1, active + 1)
                    st.rerun()
            with c3:
                # Export
                name = (slides[0].get("title", "presentation"))[:40].replace(" ", "_")
                html_path = save_html(slides, f"{name}.html")
                with open(html_path, "r", encoding="utf-8") as f:
                    st.download_button("📥 HTML", f.read(), f"{name}.html", "text/html", use_container_width=True)

        # ── Slide Render ──
        tag_text = f"{BRAND['short_name']} · {datetime.now().year}"

        if layout == "title":
            subtitle = slide.get("subtitle", "")
            st.markdown(f"""
            <div class="slide-frame">
                <div class="slide-tag">{tag_text}</div>
                <div class="slide-h1">{slide['title']}<br><span class="accent">{subtitle}</span></div>
                <div class="slide-subtitle">{BRAND['company']}</div>
                <div class="slide-deco"></div>
                <div class="slide-number">{active+1:02d}</div>
            </div>
            """, unsafe_allow_html=True)

        elif layout == "agenda":
            items_html = ""
            for i, b in enumerate(slide.get("bullets", [])):
                items_html += f'<div class="agenda-item"><div class="agenda-bar"></div><span class="agenda-text">{i+1:02d} · {b}</span></div>'
            st.markdown(f"""
            <div class="slide-frame">
                <div class="slide-tag">{tag_text}</div>
                <div class="slide-h2">{slide['title']}</div>
                {items_html}
                <div class="slide-number">{active+1:02d}</div>
            </div>
            """, unsafe_allow_html=True)

        elif layout == "metrics":
            cards_html = ""
            for b in slide.get("bullets", []):
                parts = b.split("|", 1)
                val = parts[0].strip()
                label = parts[1].strip() if len(parts) > 1 else ""
                cards_html += f'<div class="metric-card"><div class="metric-value">{val}</div><div class="metric-label">{label}</div></div>'
            st.markdown(f"""
            <div class="slide-frame">
                <div class="slide-tag">{tag_text}</div>
                <div class="slide-h2">{slide['title']}</div>
                <div class="metrics-grid">{cards_html}</div>
                <div class="slide-number">{active+1:02d}</div>
            </div>
            """, unsafe_allow_html=True)

        elif layout == "closing":
            contacts = ""
            for b in slide.get("bullets", []):
                contacts += f'<span style="font-size:14px;color:{T["textMid"]};margin-right:30px;">{b}</span>'
            st.markdown(f"""
            <div class="slide-frame" style="text-align:center;align-items:center;">
                <div class="slide-tag" style="justify-content:center;">{tag_text}</div>
                <div class="slide-h1" style="max-width:100%;text-align:center;">{slide['title']}</div>
                <div class="slide-subtitle" style="text-align:center;">{slide.get('subtitle','')}</div>
                <div style="margin-top:24px;display:flex;justify-content:center;">{contacts}</div>
                <div class="slide-number">{active+1:02d}</div>
            </div>
            """, unsafe_allow_html=True)

        else:  # content, two_columns, etc
            bullets_html = ""
            for b in slide.get("bullets", []):
                bullets_html += f'<div class="slide-bullet"><div class="slide-bullet-dot"></div><span>{b}</span></div>'
            sub = f'<div class="slide-subtitle" style="margin-bottom:16px;">{slide["subtitle"]}</div>' if slide.get("subtitle") else ""
            st.markdown(f"""
            <div class="slide-frame">
                <div class="slide-tag">{tag_text}</div>
                <div class="slide-h2">{slide['title']}</div>
                {sub}
                {bullets_html}
                <div class="slide-number">{active+1:02d}</div>
            </div>
            """, unsafe_allow_html=True)

        # ── Speaker Notes ──
        with st.expander("📝 Заметки спикера"):
            note = slide.get("notes", "")
            new_note = st.text_area("Заметки", value=note, height=60, key=f"note_{active}", label_visibility="collapsed")
            if new_note != note:
                st.session_state.slides[active]["notes"] = new_note

        # ── Slide Strip ──
        st.markdown('<div class="slide-strip">', unsafe_allow_html=True)
        strip_cols = st.columns(min(len(slides), 8))
        for i, s in enumerate(slides[:8]):
            with strip_cols[i]:
                active_cls = "active" if i == active else ""
                layout_icon = {"title": "◼", "agenda": "☰", "metrics": "◉", "closing": "✦"}.get(s.get("layout", ""), "▪")
                if st.button(f"{i+1:02d}", key=f"thumb_{i}", use_container_width=True):
                    st.session_state.active = i
                    st.rerun()
                st.markdown(f'<div style="font-size:9px;color:{T["textLow"]};text-align:center;margin-top:-8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">{s.get("title","")[:18]}</div>', unsafe_allow_html=True)
        st.markdown('</div>', unsafe_allow_html=True)

    else:
        # ── Empty State ──
        st.markdown(f"""
        <div style="display:flex;align-items:center;justify-content:center;min-height:500px;">
            <div class="empty-state">
                <div class="empty-icon">✦</div>
                <div class="empty-title">Презентация пока пуста</div>
                <div class="empty-desc">Опишите тему в чате слева —<br>AI сгенерирует слайды автоматически</div>
            </div>
        </div>
        """, unsafe_allow_html=True)