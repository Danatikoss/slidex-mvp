# ─── SLIDEX / brand_config.py ──────────────────────────────────────────────
# Brand Guidelines для конкретного клиента
# В проде: отдельный конфиг на каждого клиента (JSON/YAML)

BRAND = {
    "company": "Министерство цифрового развития РК",
    "short_name": "МЦРИАП",
    "industry": "Государственный сектор",
    "tone": "formal",  # formal | neutral | friendly

    # Цвета
    "primary_color": "#3173DD",
    "secondary_color": "#071828",
    "accent_color": "#2ECC71",
    "bg_color": "#01101E",
    "text_color": "#E2EBF4",
    "text_muted": "#7A9BB5",

    # Шрифты (Google Fonts)
    "font_title": "Golos Text",
    "font_body": "Inter",

    # Правила
    "forbidden": [
        "красный цвет как основной",
        "декоративные шрифты",
        "яркие неоновые фоны",
        "emoji в заголовках",
    ],

    # Формат слайдов
    "slide_width": "1920px",
    "slide_height": "1080px",
    "aspect_ratio": "16:9",
}
