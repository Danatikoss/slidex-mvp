import { useState, useRef, useEffect, useCallback } from "react";

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#01101E", surface: "#071828", surface2: "#0a2035",
  border: "#0e2d47", border2: "#1a3d5c", accent: "#3173DD",
  accentLow: "#3173DD1A", accentMid: "#3173DD35", text: "#E2EBF4",
  textMid: "#7A9BB5", textLow: "#4A6E8A", white: "#ffffff",
  success: "#2ECC71", successLow: "#2ECC7115", warn: "#E88C31", warnLow: "#E88C3115",
  error: "#E84040", errorLow: "#E8404015",
};

const GlobalStyles = () => (
  <style>{`
    @keyframes dot{0%,100%{opacity:.25;transform:scale(.75)}50%{opacity:1;transform:scale(1.15)}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slideIn{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:translateX(0)}}
    @keyframes slideInR{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}
    @keyframes slideInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    *{box-sizing:border-box}
    ::-webkit-scrollbar{width:4px;height:4px}
    ::-webkit-scrollbar-track{background:transparent}
    ::-webkit-scrollbar-thumb{background:${C.border2};border-radius:2px}
    textarea{scrollbar-width:none}textarea::-webkit-scrollbar{display:none}
    ::placeholder{color:${C.textLow}}
    button{outline:none}
    .slide-strip{scrollbar-width:none}.slide-strip::-webkit-scrollbar{display:none}
    .lib-card{transition:all 0.15s}
    .lib-card:hover{border-color:${C.border2}!important;transform:translateY(-2px);box-shadow:0 8px 24px #00000040}
    .nav-btn:hover{background:${C.surface2}!important;border-color:${C.border2}!important}
    .upload-zone:hover{border-color:${C.border2}!important;background:${C.surface2}!important}
    .theme-btn:hover{transform:translateY(-1px)}
  `}</style>
);

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const s = { width: size, height: size, display: "block", flexShrink: 0 };
  const p = { fill: "none", stroke: color, strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" };
  const icons = {
    plus: <svg {...s} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19" {...p}/><line x1="5" y1="12" x2="19" y2="12" {...p}/></svg>,
    upload: <svg {...s} viewBox="0 0 24 24"><polyline points="16 16 12 12 8 16" {...p}/><line x1="12" y1="12" x2="12" y2="21" {...p}/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" {...p}/></svg>,
    search: <svg {...s} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" {...p}/><line x1="21" y1="21" x2="16.65" y2="16.65" {...p}/></svg>,
    send: <svg {...s} viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13" {...p}/><polygon points="22 2 15 22 11 13 2 9 22 2" {...p}/></svg>,
    check: <svg {...s} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" {...p}/></svg>,
    download: <svg {...s} viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" {...p}/><polyline points="7 10 12 15 17 10" {...p}/><line x1="12" y1="15" x2="12" y2="3" {...p}/></svg>,
    play: <svg {...s} viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3" fill={color} stroke="none"/></svg>,
    chevL: <svg {...s} viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6" {...p}/></svg>,
    chevR: <svg {...s} viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6" {...p}/></svg>,
    spark: <svg {...s} viewBox="0 0 24 24"><path d="M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z" {...p}/></svg>,
    slides: <svg {...s} viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" {...p}/><line x1="8" y1="21" x2="16" y2="21" {...p}/><line x1="12" y1="17" x2="12" y2="21" {...p}/></svg>,
    settings: <svg {...s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" {...p}/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" {...p}/></svg>,
    clock: <svg {...s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" {...p}/><polyline points="12 6 12 12 16 14" {...p}/></svg>,
    x: <svg {...s} viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" {...p}/><line x1="6" y1="6" x2="18" y2="18" {...p}/></svg>,
    info: <svg {...s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" {...p}/><line x1="12" y1="8" x2="12" y2="12" {...p}/><line x1="12" y1="16" x2="12.01" y2="16" {...p}/></svg>,
    panelLeft: <svg {...s} viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" {...p}/><line x1="9" y1="3" x2="9" y2="21" {...p}/></svg>,
    layers: <svg {...s} viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2" {...p}/><polyline points="2 17 12 22 22 17" {...p}/><polyline points="2 12 12 17 22 12" {...p}/></svg>,
    zoomIn: <svg {...s} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" {...p}/><line x1="21" y1="21" x2="16.65" y2="16.65" {...p}/><line x1="11" y1="8" x2="11" y2="14" {...p}/><line x1="8" y1="11" x2="14" y2="11" {...p}/></svg>,
    zoomOut: <svg {...s} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" {...p}/><line x1="21" y1="21" x2="16.65" y2="16.65" {...p}/><line x1="8" y1="11" x2="14" y2="11" {...p}/></svg>,
    grid: <svg {...s} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" {...p}/><rect x="14" y="3" width="7" height="7" {...p}/><rect x="3" y="14" width="7" height="7" {...p}/><rect x="14" y="14" width="7" height="7" {...p}/></svg>,
    list: <svg {...s} viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6" {...p}/><line x1="8" y1="12" x2="21" y2="12" {...p}/><line x1="8" y1="18" x2="21" y2="18" {...p}/><line x1="3" y1="6" x2="3.01" y2="6" {...p}/><line x1="3" y1="12" x2="3.01" y2="12" {...p}/><line x1="3" y1="18" x2="3.01" y2="18" {...p}/></svg>,
    msgCircle: <svg {...s} viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" {...p}/></svg>,
    grip: <svg {...s} viewBox="0 0 24 24"><circle cx="9" cy="6" r="1" fill={color} stroke="none"/><circle cx="15" cy="6" r="1" fill={color} stroke="none"/><circle cx="9" cy="12" r="1" fill={color} stroke="none"/><circle cx="15" cy="12" r="1" fill={color} stroke="none"/><circle cx="9" cy="18" r="1" fill={color} stroke="none"/><circle cx="15" cy="18" r="1" fill={color} stroke="none"/></svg>,
    barChart: <svg {...s} viewBox="0 0 24 24"><line x1="12" y1="20" x2="12" y2="10" {...p}/><line x1="18" y1="20" x2="18" y2="4" {...p}/><line x1="6" y1="20" x2="6" y2="16" {...p}/></svg>,
    layout: <svg {...s} viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" {...p}/><line x1="3" y1="9" x2="21" y2="9" {...p}/><line x1="9" y1="21" x2="9" y2="9" {...p}/></svg>,
    users: <svg {...s} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" {...p}/><circle cx="9" cy="7" r="4" {...p}/><path d="M23 21v-2a4 4 0 0 0-3-3.87" {...p}/><path d="M16 3.13a4 4 0 0 1 0 7.75" {...p}/></svg>,
    target: <svg {...s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" {...p}/><circle cx="12" cy="12" r="6" {...p}/><circle cx="12" cy="12" r="2" {...p}/></svg>,
    map: <svg {...s} viewBox="0 0 24 24"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" {...p}/><line x1="8" y1="2" x2="8" y2="18" {...p}/><line x1="16" y1="6" x2="16" y2="22" {...p}/></svg>,
    file: <svg {...s} viewBox="0 0 24 24"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" {...p}/><polyline points="13 2 13 9 20 9" {...p}/></svg>,
    palette: <svg {...s} viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".5" fill={color} stroke="none"/><circle cx="17.5" cy="10.5" r=".5" fill={color} stroke="none"/><circle cx="8.5" cy="7.5" r=".5" fill={color} stroke="none"/><circle cx="6.5" cy="12.5" r=".5" fill={color} stroke="none"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" {...p}/></svg>,
  };
  return icons[name] || null;
};

const Logo = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <div style={{ width: 30, height: 30, background: C.accent, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon name="slides" size={16} color={C.white} />
    </div>
    <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: "0.08em", color: C.white }}>SLIDEX</span>
  </div>
);

// ─── LIBRARY DATA ─────────────────────────────────────────────────────────────
const LIBRARY_CATEGORIES = [
  { id: "all", label: "Все", icon: "grid" },
  { id: "title", label: "Титульные", icon: "layout" },
  { id: "agenda", label: "Повестка", icon: "list" },
  { id: "data", label: "Данные", icon: "barChart" },
  { id: "team", label: "Команда", icon: "users" },
  { id: "strategy", label: "Стратегия", icon: "target" },
  { id: "roadmap", label: "Роадмэп", icon: "map" },
];

const LIBRARY_SLIDES = [
  { id: "lib-1", title: "Титульный — минимал", category: "title", color: C.accent, layout: "title-minimal", usedCount: 24 },
  { id: "lib-2", title: "Титульный — с фото", category: "title", color: C.accent, layout: "title-photo", usedCount: 18 },
  { id: "lib-3", title: "Повестка — нумерованная", category: "agenda", color: "#8B5CF6", layout: "agenda-numbered", usedCount: 31 },
  { id: "lib-4", title: "Повестка — с таймингом", category: "agenda", color: "#8B5CF6", layout: "agenda-timed", usedCount: 12 },
  { id: "lib-5", title: "3 метрики — крупные", category: "data", color: C.success, layout: "metrics-3", usedCount: 42 },
  { id: "lib-6", title: "4 метрики — сетка", category: "data", color: C.success, layout: "metrics-grid", usedCount: 28 },
  { id: "lib-7", title: "График — линейный", category: "data", color: C.success, layout: "chart-line", usedCount: 19 },
  { id: "lib-8", title: "Сравнение — 2 колонки", category: "data", color: C.success, layout: "compare-2col", usedCount: 35 },
  { id: "lib-9", title: "Команда — сетка фото", category: "team", color: C.warn, layout: "team-grid", usedCount: 15 },
  { id: "lib-10", title: "Команда — список", category: "team", color: C.warn, layout: "team-list", usedCount: 9 },
  { id: "lib-11", title: "Стратегия — 3 столпа", category: "strategy", color: "#E84040", layout: "strategy-pillars", usedCount: 22 },
  { id: "lib-12", title: "SWOT анализ", category: "strategy", color: "#E84040", layout: "swot", usedCount: 17 },
  { id: "lib-13", title: "Дорожная карта", category: "roadmap", color: "#06B6D4", layout: "roadmap-h", usedCount: 26 },
  { id: "lib-14", title: "Timeline — вертикальный", category: "roadmap", color: "#06B6D4", layout: "timeline-v", usedCount: 14 },
  { id: "lib-15", title: "Контакты / Спасибо", category: "title", color: C.accent, layout: "thank-you", usedCount: 38 },
];

const LibSlidePreview = ({ layout, color }) => {
  const base = { width: "100%", height: "100%", padding: "8px 10px", display: "flex", flexDirection: "column", position: "relative" };
  const bar = (w, h = 4, c = color, op = 0.7) => <div style={{ width: w, height: h, background: c, borderRadius: 2, opacity: op }} />;
  const layouts = {
    "title-minimal": <div style={{ ...base, justifyContent: "center", gap: 6 }}>{bar("45%", 6)}{bar("28%", 3, C.border2)}<div style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", width: 22, height: 22, borderRadius: "50%", background: color + "20" }} /></div>,
    "title-photo": <div style={{ ...base, flexDirection: "row", gap: 6 }}><div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 4 }}>{bar("80%", 5)}{bar("50%", 3, C.border2)}</div><div style={{ width: "40%", background: C.border, borderRadius: 3, opacity: 0.5 }} /></div>,
    "agenda-numbered": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("35%", 4)}<div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, marginTop: 2 }}>{[1,2,3,4].map(i => <div key={i} style={{ display: "flex", gap: 4, alignItems: "center" }}><div style={{ width: 4, height: 4, borderRadius: 1, background: color, opacity: 0.6, flexShrink: 0 }} />{bar("70%", 3, C.border2, 0.5)}</div>)}</div></div>,
    "agenda-timed": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("30%", 4)}<div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, marginTop: 2 }}>{[1,2,3].map(i => <div key={i} style={{ display: "flex", gap: 4, alignItems: "center", justifyContent: "space-between" }}>{bar("55%", 3, C.border2, 0.5)}{bar("15%", 3, color, 0.4)}</div>)}</div></div>,
    "metrics-3": <div style={{ ...base, gap: 5, paddingTop: 10 }}>{bar("30%", 4)}<div style={{ flex: 1, display: "flex", gap: 4 }}>{[1,2,3].map(i => <div key={i} style={{ flex: 1, background: C.surface2, borderRadius: 3, border: `1px solid ${C.border}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}><div style={{ width: 12, height: 5, background: color, borderRadius: 2, opacity: 0.7 }} /><div style={{ width: 16, height: 2, background: C.border2, borderRadius: 1 }} /></div>)}</div></div>,
    "metrics-grid": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("30%", 4)}<div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 }}>{[1,2,3,4].map(i => <div key={i} style={{ background: C.surface2, borderRadius: 3, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 10, height: 4, background: color, borderRadius: 1, opacity: 0.6 }} /></div>)}</div></div>,
    "chart-line": <div style={{ ...base, gap: 5, paddingTop: 10 }}>{bar("30%", 4)}<div style={{ flex: 1, position: "relative" }}><svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none"><polyline points="0,35 20,28 40,30 60,15 80,18 100,8" fill="none" stroke={color} strokeWidth="2" opacity="0.6" /><polyline points="0,35 20,28 40,30 60,15 80,18 100,8 100,40 0,40" fill={color} opacity="0.08" /></svg></div></div>,
    "compare-2col": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("35%", 4)}<div style={{ flex: 1, display: "flex", gap: 4 }}>{[1,2].map(i => <div key={i} style={{ flex: 1, background: C.surface2, borderRadius: 3, border: `1px solid ${C.border}`, padding: 4, display: "flex", flexDirection: "column", gap: 3 }}>{bar("60%", 3, i===1?color:C.warn, 0.6)}{bar("80%", 2, C.border2, 0.4)}{bar("50%", 2, C.border2, 0.3)}</div>)}</div></div>,
    "team-grid": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("25%", 4)}<div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 3 }}>{[1,2,3,4,5,6].map(i => <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}><div style={{ width: 10, height: 10, borderRadius: "50%", background: C.border2, opacity: i<=3?0.5:0.3 }} /><div style={{ width: 14, height: 2, background: C.border2, borderRadius: 1, opacity: 0.4 }} /></div>)}</div></div>,
    "team-list": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("25%", 4)}<div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>{[1,2,3].map(i => <div key={i} style={{ display: "flex", gap: 4, alignItems: "center" }}><div style={{ width: 8, height: 8, borderRadius: "50%", background: C.border2, opacity: 0.5, flexShrink: 0 }} /><div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>{bar("50%", 3, C.border2, 0.5)}{bar("70%", 2, C.border2, 0.3)}</div></div>)}</div></div>,
    "strategy-pillars": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("35%", 4)}<div style={{ flex: 1, display: "flex", gap: 3 }}>{[1,2,3].map(i => <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}><div style={{ height: 3, background: color, borderRadius: 1, opacity: 0.5 + i*0.1 }} /><div style={{ flex: 1, background: C.border, borderRadius: 3, opacity: 0.3 }} /></div>)}</div></div>,
    "swot": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("20%", 4)}<div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3 }}>{["#2ECC71","#3173DD","#E88C31","#E84040"].map((c,i) => <div key={i} style={{ background: c+"10", borderRadius: 3, border: `1px solid ${c}25`, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 8, height: 3, background: c, borderRadius: 1, opacity: 0.5 }} /></div>)}</div></div>,
    "roadmap-h": <div style={{ ...base, gap: 4, paddingTop: 10 }}>{bar("35%", 4)}<div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}><div style={{ height: 2, background: color, opacity: 0.3, borderRadius: 1, position: "relative" }}>{[0,25,50,75].map(l => <div key={l} style={{ position: "absolute", left: l+"%", top: -3, width: 8, height: 8, borderRadius: "50%", background: color, opacity: 0.5 }} />)}</div></div></div>,
    "timeline-v": <div style={{ ...base, flexDirection: "row", gap: 6, paddingTop: 10 }}><div style={{ width: 2, background: color, opacity: 0.3, borderRadius: 1, position: "relative", marginLeft: 4 }}>{[15,40,65].map(t => <div key={t} style={{ position: "absolute", top: t+"%", left: -3, width: 8, height: 8, borderRadius: "50%", background: color, opacity: 0.5 }} />)}</div><div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-around" }}>{[1,2,3].map(i => <div key={i} style={{ width: "60%", height: 3, background: C.border2, borderRadius: 1, opacity: 0.5 }} />)}</div></div>,
    "thank-you": <div style={{ ...base, alignItems: "center", justifyContent: "center", gap: 5 }}>{bar("40%", 5, color)}{bar("55%", 3, C.border2)}<div style={{ display: "flex", gap: 4, marginTop: 2 }}>{[1,2,3].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: C.border2, opacity: 0.4 }} />)}</div></div>,
  };
  return layouts[layout] || <div style={base}>{bar("40%", 4)}<div style={{ flex: 1, background: C.border, borderRadius: 3, opacity: 0.3, marginTop: 6 }} /></div>;
};

// ─── SLIDE LIBRARY PANEL ──────────────────────────────────────────────────────
const SlideLibrary = ({ onInsert, onClose }) => {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const filtered = LIBRARY_SLIDES.filter(s => {
    const matchCat = category === "all" || s.category === category;
    const matchSearch = !search || s.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ padding: "12px 14px 10px", borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: C.accentLow, border: `1px solid ${C.accent}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="layers" size={12} color={C.accent} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.text, letterSpacing: "0.04em" }}>БИБЛИОТЕКА</span>
            <span style={{ fontSize: 10, color: C.textLow, fontFamily: "monospace" }}>{filtered.length} шт</span>
          </div>
          {onClose && (
            <button type="button" onClick={onClose} style={{ width: 26, height: 26, background: "none", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="x" size={12} color={C.textMid} />
            </button>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 7, padding: "6px 10px" }}>
          <Icon name="search" size={12} color={C.textLow} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Найти шаблон..." style={{ background: "none", border: "none", outline: "none", color: C.text, fontSize: 11, width: "100%", fontFamily: "inherit" }} />
          {search && <button type="button" onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}><Icon name="x" size={10} color={C.textLow} /></button>}
        </div>
      </div>
      <div style={{ padding: "8px 14px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 5, overflowX: "auto", flexShrink: 0 }} className="slide-strip">
        {LIBRARY_CATEGORIES.map(cat => (
          <button type="button" key={cat.id} onClick={() => setCategory(cat.id)} style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 9px", borderRadius: 6, border: `1px solid ${category === cat.id ? C.accent + "50" : C.border}`, background: category === cat.id ? C.accentLow : "none", cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit", transition: "all 0.12s", flexShrink: 0 }}>
            <Icon name={cat.icon} size={10} color={category === cat.id ? C.accent : C.textLow} />
            <span style={{ fontSize: 10, fontWeight: category === cat.id ? 700 : 500, color: category === cat.id ? C.accent : C.textLow }}>{cat.label}</span>
          </button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 12px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, alignContent: "start" }}>
        {filtered.map(slide => (
          <div key={slide.id} className="lib-card" onClick={() => onInsert(slide)} style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 9, overflow: "hidden", cursor: "pointer" }}>
            <div style={{ aspectRatio: "16/9", background: "#061422", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: slide.color, opacity: 0.6 }} />
              <LibSlidePreview layout={slide.layout} color={slide.color} />
            </div>
            <div style={{ padding: "7px 8px", borderTop: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: C.text, lineHeight: 1.3, marginBottom: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{slide.title}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 9, color: C.textLow, fontFamily: "monospace" }}>×{slide.usedCount}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 3, opacity: 0.6 }}><Icon name="plus" size={9} color={C.textLow} /><span style={{ fontSize: 9, color: C.textLow }}>добавить</span></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding: "8px 14px 10px", borderTop: `1px solid ${C.border}`, flexShrink: 0, textAlign: "center" }}>
        <span style={{ fontSize: 10, color: C.textLow }}>Нажмите на шаблон чтобы добавить в презентацию</span>
      </div>
    </div>
  );
};

// ─── WIZARD ───────────────────────────────────────────────────────────────────
const THEMES = [
  { id: "corporate", label: "Корпоратив", accent: "#3173DD" },
  { id: "government", label: "Государственный", accent: "#1A5C8A" },
  { id: "minimal", label: "Минимал", accent: "#6B7280" },
  { id: "dynamic", label: "Динамичный", accent: "#E84040" },
];
const SLIDE_COUNTS = [6, 8, 12, 16];
const ALLOWED_EXTS = [".pdf", ".pptx", ".docx", ".doc", ".txt", ".ppt"];

const Wizard = ({ onStart }) => {
  const [topic, setTopic] = useState("");
  const [file, setFile] = useState(null);
  const [theme, setTheme] = useState("corporate");
  const [slideCount, setSlideCount] = useState(8);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    const ext = "." + f.name.split(".").pop().toLowerCase();
    if (ALLOWED_EXTS.includes(ext)) setFile(f);
  };

  const canStart = topic.trim() || file;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Golos Text', system-ui, sans-serif", display: "flex", flexDirection: "column" }}>
      <header style={{ padding: "20px 32px" }}><Logo /></header>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 20px 40px" }}>
        <div style={{ width: "100%", maxWidth: 580 }}>
          {/* Heading */}
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: C.accentLow, border: `1px solid ${C.accent}30`, borderRadius: 20, padding: "5px 14px", marginBottom: 16 }}>
              <Icon name="spark" size={13} color={C.accent} />
              <span style={{ fontSize: 11, fontWeight: 700, color: C.accent, letterSpacing: "0.08em" }}>AI ГЕНЕРАТОР</span>
            </div>
            <h1 style={{ fontSize: 34, fontWeight: 900, color: C.white, margin: "0 0 10px", letterSpacing: "-0.04em", lineHeight: 1.1 }}>Создайте презентацию</h1>
            <p style={{ fontSize: 14, color: C.textMid, margin: 0, lineHeight: 1.6 }}>Загрузите документ или введите тему — AI создаст структуру за секунды</p>
          </div>

          {/* File upload */}
          <div
            className="upload-zone"
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => fileRef.current?.click()}
            style={{ border: `2px dashed ${dragOver ? C.accent : file ? C.success : C.border2}`, borderRadius: 14, padding: "24px", textAlign: "center", cursor: "pointer", background: dragOver ? C.accentLow : file ? C.successLow : C.surface2, marginBottom: 16, transition: "all 0.2s" }}
          >
            <input ref={fileRef} type="file" accept=".pdf,.pptx,.ppt,.docx,.doc,.txt" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: C.successLow, border: `1px solid ${C.success}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="file" size={18} color={C.success} />
                </div>
                <div style={{ textAlign: "left", flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.success }}>{file.name}</div>
                  <div style={{ fontSize: 11, color: C.textLow, marginTop: 2 }}>{(file.size / 1024).toFixed(0)} KB · нажмите чтобы заменить</div>
                </div>
                <button type="button" onClick={e => { e.stopPropagation(); setFile(null); }} style={{ width: 24, height: 24, background: "none", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="x" size={11} color={C.textMid} />
                </button>
              </div>
            ) : (
              <>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: C.surface, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                  <Icon name="upload" size={22} color={C.textLow} />
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.textMid, marginBottom: 4 }}>Загрузите документ-основу</div>
                <div style={{ fontSize: 12, color: C.textLow }}>PDF, PPTX, DOCX, TXT — перетащите или нажмите</div>
              </>
            )}
          </div>

          {/* OR divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1, height: 1, background: C.border }} />
            <span style={{ fontSize: 11, color: C.textLow, fontWeight: 600, letterSpacing: "0.06em" }}>ИЛИ</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>

          {/* Topic input */}
          <div style={{ marginBottom: 24 }}>
            <input value={topic} onChange={e => setTopic(e.target.value)}
              placeholder="Введите тему презентации (необязательно, если загружен файл)"
              style={{ width: "100%", background: C.surface, border: `1px solid ${topic ? C.accent + "55" : C.border}`, borderRadius: 10, padding: "13px 16px", color: C.text, fontSize: 13, outline: "none", fontFamily: "inherit", transition: "border-color 0.15s" }}
            />
          </div>

          {/* Theme */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.textLow, letterSpacing: "0.08em", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <Icon name="palette" size={12} color={C.textLow} />ТЕМА ОФОРМЛЕНИЯ
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {THEMES.map(t => (
                <button key={t.id} type="button" className="theme-btn" onClick={() => setTheme(t.id)} style={{ padding: "12px 8px", borderRadius: 10, border: `2px solid ${theme === t.id ? t.accent : C.border}`, background: theme === t.id ? t.accent + "15" : C.surface2, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  <div style={{ display: "flex", gap: 3 }}>
                    <div style={{ width: 20, height: 14, borderRadius: 3, background: t.accent, opacity: 0.85 }} />
                    <div style={{ width: 8, height: 14, borderRadius: 3, background: t.accent, opacity: 0.35 }} />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: theme === t.id ? 700 : 500, color: theme === t.id ? t.accent : C.textMid, textAlign: "center", lineHeight: 1.2 }}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Slide count */}
          <div style={{ marginBottom: 30 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.textLow, letterSpacing: "0.08em", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <Icon name="slides" size={12} color={C.textLow} />КОЛИЧЕСТВО СЛАЙДОВ
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {SLIDE_COUNTS.map(n => (
                <button key={n} type="button" onClick={() => setSlideCount(n)} style={{ flex: 1, padding: "11px", borderRadius: 9, border: `2px solid ${slideCount === n ? C.accent : C.border}`, background: slideCount === n ? C.accentLow : C.surface2, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s", fontSize: 15, fontWeight: 700, color: slideCount === n ? C.accent : C.textMid }}>{n}</button>
              ))}
            </div>
          </div>

          {/* CTA */}
          <button type="button" onClick={() => canStart && onStart({ topic, file, theme, slideCount })} style={{ width: "100%", padding: "15px", background: canStart ? C.accent : C.border, border: "none", borderRadius: 12, color: C.white, fontSize: 14, fontWeight: 700, cursor: canStart ? "pointer" : "not-allowed", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "all 0.2s", opacity: canStart ? 1 : 0.5 }}>
            <Icon name="spark" size={18} color={C.white} />Создать с AI
          </button>
          <div style={{ textAlign: "center", marginTop: 14 }}>
            <button type="button" onClick={() => onStart({ topic: "", file: null, theme: "corporate", slideCount: 8, skip: true })} style={{ background: "none", border: "none", color: C.textLow, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
              Пропустить — открыть пустой редактор
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const PROJECTS = [
  { id: 1, title: "Стратегия цифровизации 2025", date: "03 мар 2026", slides: 12, status: "ready", color: C.accent },
  { id: 2, title: "Отчёт Министерства Q1", date: "28 фев 2026", slides: 8, status: "ready", color: C.success },
  { id: 3, title: "Бюджетная презентация", date: "20 фев 2026", slides: 15, status: "ready", color: C.warn },
  { id: 4, title: "KPI Департамента", date: "14 фев 2026", slides: 6, status: "draft", color: C.accent },
];

const Dashboard = ({ onNew, onOpenEditor }) => {
  const [search, setSearch] = useState("");
  const filtered = PROJECTS.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Golos Text', system-ui, sans-serif" }}>
      <header style={{ height: 58, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", position: "sticky", top: 0, zIndex: 100, background: C.bg }}>
        <Logo />
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 9, padding: "7px 14px", width: 230 }}>
            <Icon name="search" size={13} color={C.textLow} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск презентаций..." style={{ background: "none", border: "none", outline: "none", color: C.textMid, fontSize: 12, width: "100%", fontFamily: "inherit" }} />
          </div>
          <button type="button" style={{ width: 34, height: 34, borderRadius: 9, background: C.surface, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Icon name="settings" size={15} color={C.textMid} /></button>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 6px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer" }}>
            <div style={{ width: 26, height: 26, borderRadius: 7, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 11, fontWeight: 800, color: C.white }}>Д</span></div>
            <span style={{ fontSize: 12, color: C.textMid }}>Данат К.</span>
          </div>
        </div>
      </header>
      <div style={{ maxWidth: 1320, margin: "0 auto", padding: "36px 28px" }}>
        <button type="button" onClick={onNew} style={{ width: "100%", background: `linear-gradient(130deg, ${C.accent}22 0%, ${C.surface2} 100%)`, border: `1px solid ${C.accent}35`, borderRadius: 20, padding: "30px 40px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 44, textAlign: "left", transition: "border-color 0.2s", fontFamily: "inherit" }}
          onMouseEnter={e => e.currentTarget.style.borderColor = C.accent + "70"} onMouseLeave={e => e.currentTarget.style.borderColor = C.accent + "35"}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="spark" size={12} color={C.white} /></div>
              <span style={{ fontSize: 11, color: C.accent, fontWeight: 700, letterSpacing: "0.1em" }}>AI ГЕНЕРАТОР</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: C.white, letterSpacing: "-0.03em", marginBottom: 6 }}>Создать новую презентацию</div>
            <div style={{ fontSize: 13, color: C.textMid }}>AI поможет подготовить структуру и контент в вашем фирменном стиле</div>
          </div>
          <div style={{ width: 54, height: 54, borderRadius: 15, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginLeft: 32 }}><Icon name="plus" size={26} color={C.white} /></div>
        </button>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div><h2 style={{ fontSize: 16, fontWeight: 700, color: C.text, margin: 0 }}>Мои презентации</h2><div style={{ fontSize: 12, color: C.textLow, marginTop: 3 }}>{filtered.length} проектов</div></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {filtered.map(p => (
            <button key={p.id} type="button" onClick={onOpenEditor} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden", cursor: "pointer", textAlign: "left", display: "flex", flexDirection: "column", fontFamily: "inherit", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = C.border2; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 14px 36px #00000045"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ height: 140, background: C.surface2, position: "relative", padding: 18 }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: p.color, opacity: 0.75 }} />
                <div style={{ height: 7, width: "52%", background: p.color, borderRadius: 4, marginBottom: 10, opacity: 0.6 }} />
                <div style={{ height: 4, width: "35%", background: C.border2, borderRadius: 3, marginBottom: 14 }} />
                <div style={{ display: "flex", gap: 8 }}><div style={{ flex: 1, height: 46, background: C.border, borderRadius: 6, opacity: 0.5 }} /><div style={{ flex: 1, height: 46, background: C.border, borderRadius: 6, opacity: 0.35 }} /></div>
                <div style={{ position: "absolute", top: 12, right: 12, background: p.status === "ready" ? C.successLow : C.accentLow, border: `1px solid ${p.status === "ready" ? C.success + "35" : C.accent + "35"}`, borderRadius: 6, padding: "3px 9px", fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", color: p.status === "ready" ? C.success : C.accent, fontFamily: "monospace" }}>{p.status === "ready" ? "ГОТОВО" : "ЧЕРНОВИК"}</div>
              </div>
              <div style={{ padding: "12px 14px 14px", borderTop: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 7, lineHeight: 1.35 }}>{p.title}</div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}><Icon name="clock" size={11} color={C.textLow} /><span style={{ fontSize: 11, fontFamily: "monospace", color: C.textLow }}>{p.date}</span></div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}><Icon name="slides" size={11} color={C.textLow} /><span style={{ fontSize: 11, fontFamily: "monospace", color: C.textLow }}>{p.slides}</span></div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── SLIDE THUMBNAIL ──────────────────────────────────────────────────────────
const SlideThumbnail = ({ slide, isActive, onClick, index }) => (
  <button type="button" onClick={onClick} style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 4, background: "none", border: "none", cursor: "pointer", padding: 0, alignItems: "center" }}>
    <div style={{ width: 130, height: 82, borderRadius: 6, border: `2px solid ${isActive ? C.accent : C.border}`, background: isActive ? "#0a1f36" : "#061422", position: "relative", overflow: "hidden", transition: "all 0.15s", boxShadow: isActive ? `0 0 0 3px ${C.accentLow}, 0 4px 16px #00000060` : "0 2px 8px #00000040" }}>
      {isActive && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: C.accent }} />}
      <div style={{ padding: "8px 9px", height: "100%", display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ width: "48%", height: 5, background: isActive ? C.accent : C.border2, borderRadius: 2, opacity: isActive ? 0.9 : 0.5 }} />
        <div style={{ width: "28%", height: 3, background: C.border, borderRadius: 2 }} />
        <div style={{ flex: 1, display: "flex", gap: 4, marginTop: 2 }}>
          <div style={{ flex: 1.2, background: C.border, borderRadius: 3, opacity: 0.5 }} />
          <div style={{ flex: 1, background: C.border, borderRadius: 3, opacity: 0.3 }} />
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 3, right: 5, fontSize: 8, color: isActive ? C.accent : C.textLow, fontFamily: "monospace", fontWeight: 700 }}>{String(index + 1).padStart(2, "0")}</div>
    </div>
    <div style={{ fontSize: 9, color: isActive ? C.text : C.textMid, fontWeight: isActive ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 130 }}>{slide.title}</div>
  </button>
);

// ─── EDITOR ───────────────────────────────────────────────────────────────────
const SLIDES_FULL = [
  { id: 1, title: "Титульный слайд" }, { id: 2, title: "Повестка" }, { id: 3, title: "Текущее состояние" },
  { id: 4, title: "Ключевые метрики" }, { id: 5, title: "Стратегия 2030" }, { id: 6, title: "Дорожная карта" },
  { id: 7, title: "Команда" }, { id: 8, title: "Следующие шаги" },
];

const Editor = ({ onBack, isNew, wizardData }) => {
  const [active, setActive] = useState(0);
  const [input, setInput] = useState("");
  const [gen, setGen] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [libOpen, setLibOpen] = useState(false);
  const [zoom, setZoom] = useState(70);
  const [slidesData, setSlidesData] = useState(isNew ? [{ id: 1, title: "Слайд 1" }] : SLIDES_FULL);
  const [hasContent, setHasContent] = useState(!isNew);
  const [dismissedIds, setDismissedIds] = useState(new Set());

  // Build initial chat messages
  const getInitialMsgs = () => {
    if (!isNew) return [
      { id: "msg-1", role: "ai", text: "Презентация загружена. Выберите слайд и напишите что нужно изменить — или просто спросите что угодно." },
    ];
    const msgs = [
      { id: "msg-welcome", role: "ai", text: "Готов к работе! Перед генерацией — рекомендую добавить базовые шаблоны из библиотеки. Большинство компаний используют одинаковые слайды в каждой презентации: титульный, повестка, контакты." },
      { id: "msg-lib-suggest", role: "lib-suggest" },
    ];
    if (wizardData?.topic || wizardData?.file) {
      const what = wizardData.file ? `файл «${wizardData.file.name}»` : `тему «${wizardData.topic}»`;
      msgs.push({ id: "msg-gen-start", role: "ai", text: `Принял ${what}. Формирую структуру...` });
    } else if (!wizardData?.skip) {
      msgs.push({ id: "msg-ask", role: "ai", text: "Или сразу опишите в чате: тему, аудиторию и количество слайдов." });
    }
    return msgs;
  };

  const [msgs, setMsgs] = useState(getInitialMsgs);
  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);
  const prevActiveRef = useRef(-1);
  const autoGeneratedRef = useRef(false);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, gen]);

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 96) + "px";
  }, []);
  useEffect(() => { autoResize(); }, [input, autoResize]);

  // Slide switch notification in chat
  useEffect(() => {
    if (prevActiveRef.current !== -1 && prevActiveRef.current !== active && hasContent && slidesData[active]) {
      setMsgs(m => [...m, { id: `sw-${Date.now()}`, role: "slide-switch", slideNum: active + 1, slideTitle: slidesData[active].title }]);
    }
    prevActiveRef.current = active;
  }, [active]); // eslint-disable-line

  // Auto-generate when wizard has topic/file
  useEffect(() => {
    if (isNew && !autoGeneratedRef.current && wizardData && (wizardData.topic || wizardData.file) && !wizardData.skip) {
      autoGeneratedRef.current = true;
      setTimeout(() => autoGenerate(), 800);
    }
  }, []); // eslint-disable-line

  const applyStructure = (slides) => {
    const mapped = (slides || SLIDES_FULL).map((s, i) => ({ id: i + 1, title: s.title || String(s) }));
    setSlidesData(mapped);
    setHasContent(true);
    const sid = `struct-${Date.now()}`;
    setMsgs(m => [...m, { id: sid, role: "structure", slides: mapped }, { id: sid + "-c", role: "confirm" }]);
  };

  const autoGenerate = async () => {
    setGen(true);
    try {
      const res = await fetch("/api/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: wizardData?.topic || (wizardData?.file?.name || "Создай презентацию"), num_slides: wizardData?.slideCount || 8 }),
      });
      const data = await res.json();
      applyStructure(data.slides);
    } catch {
      applyStructure(SLIDES_FULL);
    }
    setGen(false);
  };

  const send = async () => {
    if (!input.trim() || gen) return;
    const t = input;
    setInput("");
    setGen(true);
    const uid = `u-${Date.now()}`;
    setMsgs(m => [...m, { id: uid, role: "user", text: t }]);

    // Full conversation history for real AI dialogue
    const history = msgs
      .filter(m => (m.role === "user" || m.role === "ai") && m.text)
      .map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));

    try {
      if (!hasContent) {
        const res = await fetch("/api/structure", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: t, num_slides: wizardData?.slideCount || 8 }),
        });
        const data = await res.json();
        applyStructure(data.slides);
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: t, slide_index: active, slides: slidesData, history }),
        });
        const data = await res.json();
        setMsgs(m => [...m, { id: `a-${Date.now()}`, role: "ai", text: data.text }]);
        if (data.updated_slide) {
          setSlidesData(s => s.map((sl, i) => i === active ? { ...sl, ...data.updated_slide, id: sl.id } : sl));
        }
      }
    } catch {
      if (!hasContent) applyStructure(SLIDES_FULL);
      else setMsgs(m => [...m, { id: `a-${Date.now()}`, role: "ai", text: "Понял! Обрабатываю ваш запрос." }]);
    }
    setGen(false);
  };

  const insertLibSlide = (libSlide) => {
    const newSlide = { id: Date.now(), title: libSlide.title };
    setSlidesData(s => { const next = [...s, newSlide]; setActive(next.length - 1); return next; });
    if (!hasContent) setHasContent(true);
  };

  const SlideContent = () => {
    if (!hasContent) return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16, opacity: 0.5 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: C.surface2, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="spark" size={24} color={C.textLow} /></div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.textMid, marginBottom: 6 }}>Презентация пока пуста</div>
          <div style={{ fontSize: 12, color: C.textLow, lineHeight: 1.6 }}>Добавьте шаблоны из библиотеки или опишите тему в AI-чате</div>
        </div>
      </div>
    );
    const lbl = (txt) => <div style={{ fontSize: 9, color: C.accent, fontWeight: 800, letterSpacing: "0.14em", marginBottom: 18, fontFamily: "monospace", display: "flex", alignItems: "center", gap: 7 }}><div style={{ width: 18, height: 2, background: C.accent }} />{txt}</div>;
    if (active === 0) return (<>{lbl("МИНИСТЕРСТВО ЦИФРОВОГО РАЗВИТИЯ · 2025")}<h1 style={{ fontSize: 40, fontWeight: 900, color: C.white, margin: "0 0 14px", lineHeight: 1.05, letterSpacing: "-0.04em", maxWidth: "62%" }}>Стратегия<br />цифровизации<br /><span style={{ color: C.accent }}>госсектора РК</span></h1><p style={{ fontSize: 13, color: C.textMid, margin: 0, lineHeight: 1.65 }}>Программа трансформации 2025–2030</p><div style={{ position: "absolute", right: 64, top: "50%", transform: "translateY(-50%)", width: 190, height: 190, borderRadius: "50%", background: `radial-gradient(circle, ${C.accent}18, transparent 70%)`, border: `1px solid ${C.accent}20` }} /></>);
    if (active === 1) return (<>{lbl("ПОВЕСТКА")}<h2 style={{ fontSize: 28, fontWeight: 800, color: C.white, margin: "0 0 22px", letterSpacing: "-0.03em" }}>Что обсудим сегодня</h2><div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{["01 · Текущее состояние", "02 · Стратегические приоритеты", "03 · Дорожная карта", "04 · Следующие шаги"].map((s, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", background: C.surface2, borderRadius: 8, border: `1px solid ${C.border}` }}><div style={{ width: 3, height: 16, background: C.accent, borderRadius: 2, opacity: 0.7 }} /><span style={{ fontSize: 13, color: C.text, fontWeight: 500 }}>{s}</span></div>)}</div></>);
    if (active === 3) return (<>{lbl("КЛЮЧЕВЫЕ МЕТРИКИ")}<h2 style={{ fontSize: 28, fontWeight: 800, color: C.white, margin: "0 0 22px", letterSpacing: "-0.03em" }}>Результаты 2024</h2><div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>{[{ v: "84%", l: "Госуслуг онлайн" }, { v: "2.3M", l: "Пользователей eGov" }, { v: "×4.2", l: "Рост транзакций" }].map((s, i) => <div key={i} style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "18px 16px 14px" }}><div style={{ fontSize: 32, fontWeight: 900, color: C.accent, letterSpacing: "-0.04em", marginBottom: 6 }}>{s.v}</div><div style={{ fontSize: 11, color: C.textMid }}>{s.l}</div></div>)}</div></>);
    return (<>{lbl(slidesData[active]?.title?.toUpperCase())}<h2 style={{ fontSize: 28, fontWeight: 800, color: C.white, margin: "0 0 22px", letterSpacing: "-0.03em" }}>{slidesData[active]?.title}</h2><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{[1,2,3,4].map(i => <div key={i} style={{ background: C.surface2, borderRadius: 9, border: `1px solid ${C.border}`, height: 68 }} />)}</div></>);
  };

  return (
    <div style={{ height: "100vh", background: C.bg, display: "flex", flexDirection: "column", fontFamily: "'Golos Text', system-ui, sans-serif", color: C.text }}>

      {/* ── HEADER ── */}
      <header style={{ height: 54, background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", flexShrink: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 200 }}>
          <button type="button" onClick={onBack} style={{ width: 30, height: 30, background: C.accent, borderRadius: 8, border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Icon name="slides" size={15} color={C.white} /></button>
          <div style={{ width: 1, height: 18, background: C.border }} />
          {["Файл", "Правка", "Вид"].map(i => <button type="button" key={i} style={{ background: "none", border: "none", color: C.textLow, fontSize: 12, cursor: "pointer", padding: "3px 7px", borderRadius: 5, fontFamily: "inherit" }} onMouseEnter={e => e.currentTarget.style.color = C.textMid} onMouseLeave={e => e.currentTarget.style.color = C.textLow}>{i}</button>)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{isNew ? "Новая презентация" : "Стратегия цифровизации 2025"}</span>
          {!isNew && <div style={{ background: C.successLow, border: `1px solid ${C.success}28`, borderRadius: 5, padding: "2px 9px", fontSize: 9, color: C.success, fontWeight: 800, letterSpacing: "0.08em", fontFamily: "monospace" }}>СОХРАНЕНО</div>}
        </div>
        <div style={{ display: "flex", gap: 6, minWidth: 200, justifyContent: "flex-end", alignItems: "center" }}>
          <button type="button" onClick={() => setChatOpen(!chatOpen)} style={{ width: 30, height: 30, background: chatOpen ? C.accentLow : "none", border: `1px solid ${chatOpen ? C.accent + "50" : C.border}`, borderRadius: 7, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }} title="AI-чат">
            <Icon name="msgCircle" size={14} color={chatOpen ? C.accent : C.textMid} />
          </button>
          <div style={{ width: 1, height: 18, background: C.border }} />
          <button type="button" style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: `1px solid ${C.border}`, borderRadius: 7, cursor: "pointer", padding: "5px 12px", color: C.textMid, fontSize: 12, fontFamily: "inherit" }}>
            <Icon name="download" size={13} color={C.textMid} />PDF
          </button>
          <button type="button" disabled={!hasContent} style={{ display: "flex", alignItems: "center", gap: 6, background: hasContent ? C.accent : C.border, border: "none", borderRadius: 7, cursor: hasContent ? "pointer" : "not-allowed", padding: "6px 14px", color: C.white, fontSize: 12, fontFamily: "inherit", opacity: hasContent ? 1 : 0.5 }}>
            <Icon name="play" size={11} color={C.white} />Слайд-шоу
          </button>
        </div>
      </header>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* ── LEFT: AI Chat ── */}
        {chatOpen && (
          <div style={{ width: 340, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", flexShrink: 0, animation: "slideIn 0.15s ease", zIndex: 10 }}>
            {/* Chat header */}
            <div style={{ padding: "11px 14px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, background: C.accentLow, border: `1px solid ${C.accent}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="spark" size={11} color={C.accent} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.text, letterSpacing: "0.04em" }}>SLIDEX AI</span>
              <div style={{ marginLeft: "auto", background: C.accentLow, border: `1px solid ${C.accent}30`, borderRadius: 5, padding: "2px 8px" }}>
                <span style={{ fontSize: 9, color: C.accent, fontWeight: 700, fontFamily: "monospace" }}>Kimi K2</span>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "12px 11px 8px", display: "flex", flexDirection: "column", gap: 9 }}>
              {msgs.map(m => {
                // User bubble
                if (m.role === "user") return (
                  <div key={m.id} style={{ display: "flex", justifyContent: "flex-end", animation: "fadeUp 0.15s ease" }}>
                    <div style={{ background: C.accentLow, border: `1px solid ${C.accentMid}`, borderRadius: "12px 12px 4px 12px", padding: "8px 12px", maxWidth: "88%" }}>
                      <p style={{ margin: 0, fontSize: 12, color: C.text, lineHeight: 1.55 }}>{m.text}</p>
                    </div>
                  </div>
                );
                // AI bubble
                if (m.role === "ai") return (
                  <div key={m.id} style={{ display: "flex", flexDirection: "column", gap: 4, animation: "fadeUp 0.15s ease" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <div style={{ width: 16, height: 16, borderRadius: 4, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="spark" size={8} color={C.white} /></div>
                      <span style={{ fontSize: 10, color: C.textLow, fontWeight: 700, letterSpacing: "0.06em" }}>SLIDEX AI</span>
                    </div>
                    <div style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: "4px 12px 12px 12px", padding: "8px 12px" }}>
                      <p style={{ margin: 0, fontSize: 12, color: C.textMid, lineHeight: 1.6 }}>{m.text}</p>
                    </div>
                  </div>
                );
                // Library suggestion card
                if (m.role === "lib-suggest" && !dismissedIds.has(m.id)) return (
                  <div key={m.id} style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", animation: "fadeUp 0.2s ease" }}>
                    <div style={{ padding: "10px 12px 6px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <Icon name="layers" size={12} color={C.accent} />
                        <span style={{ fontSize: 10, fontWeight: 700, color: C.accent, letterSpacing: "0.06em" }}>БИБЛИОТЕКА ШАБЛОНОВ</span>
                      </div>
                      <p style={{ margin: "0 0 8px", fontSize: 12, color: C.textMid, lineHeight: 1.5 }}>Добавьте готовые базовые слайды и сэкономьте время на оформление.</p>
                    </div>
                    <div style={{ display: "flex", borderTop: `1px solid ${C.border}` }}>
                      <button type="button" onClick={() => setLibOpen(true)} style={{ flex: 1, background: "none", border: "none", borderRight: `1px solid ${C.border}`, padding: "9px", fontSize: 12, fontWeight: 600, color: C.accent, cursor: "pointer", fontFamily: "inherit" }}>
                        Открыть библиотеку
                      </button>
                      <button type="button" onClick={() => setDismissedIds(s => new Set([...s, m.id]))} style={{ flex: 1, background: "none", border: "none", padding: "9px", fontSize: 12, color: C.textLow, cursor: "pointer", fontFamily: "inherit" }}>
                        Пропустить
                      </button>
                    </div>
                  </div>
                );
                // Structure list
                if (m.role === "structure") return (
                  <div key={m.id} style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", animation: "fadeUp 0.2s ease" }}>
                    <div style={{ padding: "8px 12px 6px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 10, color: C.textLow, fontWeight: 700, letterSpacing: "0.08em" }}>СТРУКТУРА · {(m.slides || slidesData).length} СЛАЙДОВ</span>
                    </div>
                    <div style={{ padding: "4px 0" }}>
                      {(m.slides || slidesData).map((s, i) => (
                        <button type="button" key={s.id || i} onClick={() => setActive(i)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "6px 12px", background: i === active ? C.accentLow : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer", borderLeft: `2px solid ${i === active ? C.accent : "transparent"}`, fontFamily: "inherit" }}>
                          <span style={{ fontSize: 9, color: i === active ? C.accent : C.textLow, fontFamily: "monospace", fontWeight: 700, width: 15 }}>{String(i + 1).padStart(2, "0")}</span>
                          <span style={{ fontSize: 12, color: i === active ? C.text : C.textMid, flex: 1 }}>{s.title}</span>
                          {i < 3 && <Icon name="check" size={11} color={C.success} />}
                        </button>
                      ))}
                    </div>
                  </div>
                );
                // Confirm card
                if (m.role === "confirm") return (
                  <div key={m.id} style={{ background: C.successLow, border: `1px solid ${C.success}28`, borderRadius: 9, padding: "9px 12px", animation: "fadeUp 0.2s ease" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <Icon name="check" size={12} color={C.success} />
                      <span style={{ fontSize: 10, color: C.success, fontWeight: 700, letterSpacing: "0.06em" }}>СТРУКТУРА СОЗДАНА</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, color: C.textMid, lineHeight: 1.5 }}>Слайды готовы. Выберите любой и опишите что нужно изменить — или задайте любой вопрос.</p>
                  </div>
                );
                // Slide switch notification
                if (m.role === "slide-switch") return (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 0", opacity: 0.65, animation: "fadeIn 0.2s ease" }}>
                    <div style={{ flex: 1, height: 1, background: C.border }} />
                    <span style={{ fontSize: 10, color: C.textLow, whiteSpace: "nowrap" }}>⟳ Слайд {m.slideNum}: {m.slideTitle}</span>
                    <div style={{ flex: 1, height: 1, background: C.border }} />
                  </div>
                );
                return null;
              })}
              {/* Typing indicator */}
              {gen && (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="spark" size={8} color={C.white} /></div>
                    <span style={{ fontSize: 10, color: C.textLow, fontWeight: 700 }}>SLIDEX AI</span>
                  </div>
                  <div style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: "4px 12px 12px 12px", padding: "11px 14px", display: "flex", gap: 5 }}>
                    {[0,1,2].map(i => <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: C.accent, animation: `dot 1.2s ease-in-out ${i*0.25}s infinite` }} />)}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Active slide context badge */}
            {hasContent && (
              <div style={{ padding: "6px 12px", borderTop: `1px solid ${C.border}`, background: C.bg, display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: C.textLow }}>Слайд {active + 1} —</span>
                <span style={{ fontSize: 11, color: C.text, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{slidesData[active]?.title}</span>
              </div>
            )}

            {/* Input */}
            <div style={{ padding: "8px 11px 12px", borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 7, background: C.bg, border: `1px solid ${input ? C.accent + "55" : C.border}`, borderRadius: 10, padding: "7px 8px 7px 12px", transition: "border-color 0.15s" }}>
                <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder={!hasContent ? "Опишите тему, аудиторию или задайте вопрос..." : "Задайте вопрос или измените слайд..."}
                  rows={1}
                  style={{ flex: 1, background: "none", border: "none", outline: "none", color: C.text, fontSize: 12, resize: "none", minHeight: 34, maxHeight: 96, lineHeight: 1.55, fontFamily: "inherit", paddingTop: 2, caretColor: C.accent, overflow: "hidden" }}
                />
                <button type="button" onClick={send} disabled={gen} style={{ width: 30, height: 30, borderRadius: 7, flexShrink: 0, border: "none", background: input.trim() && !gen ? C.accent : C.border, cursor: input.trim() && !gen ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>
                  <Icon name="send" size={12} color={input.trim() && !gen ? C.white : C.textLow} />
                </button>
              </div>
              <div style={{ fontSize: 10, color: C.textLow, marginTop: 5, textAlign: "center" }}>Enter — отправить · Shift+Enter — перенос строки</div>
            </div>
          </div>
        )}

        {/* ── CENTER + RIGHT: Canvas Area (full width) ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Canvas toolbar */}
          <div style={{ height: 44, background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 18px", justifyContent: "space-between", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button type="button" className="nav-btn" onClick={() => setActive(Math.max(0, active - 1))} disabled={active === 0} style={{ width: 26, height: 26, background: "none", border: `1px solid ${C.border}`, borderRadius: 6, cursor: active === 0 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: active === 0 ? 0.4 : 1, transition: "all 0.12s" }}>
                <Icon name="chevL" size={12} color={C.textMid} />
              </button>
              <span style={{ fontSize: 11, color: C.textMid, minWidth: 60, textAlign: "center" }}>
                <span style={{ color: C.text, fontWeight: 600 }}>{active + 1}</span> / {slidesData.length}
              </span>
              <button type="button" className="nav-btn" onClick={() => setActive(Math.min(slidesData.length - 1, active + 1))} disabled={active === slidesData.length - 1} style={{ width: 26, height: 26, background: "none", border: `1px solid ${C.border}`, borderRadius: 6, cursor: active === slidesData.length - 1 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: active === slidesData.length - 1 ? 0.4 : 1, transition: "all 0.12s" }}>
                <Icon name="chevR" size={12} color={C.textMid} />
              </button>
              <div style={{ width: 1, height: 14, background: C.border, margin: "0 6px" }} />
              <span style={{ fontSize: 11, color: C.textMid, maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{slidesData[active]?.title}</span>
            </div>
            <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
              <button type="button" onClick={() => setZoom(z => Math.max(z - 10, 30))} style={{ width: 26, height: 26, background: "none", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="zoomOut" size={12} color={C.textMid} /></button>
              <button type="button" onClick={() => setZoom(70)} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 6, padding: "4px 10px", fontSize: 11, color: C.textMid, cursor: "pointer", fontFamily: "monospace", fontWeight: 600, minWidth: 44, textAlign: "center" }}>{zoom}%</button>
              <button type="button" onClick={() => setZoom(z => Math.min(z + 10, 150))} style={{ width: 26, height: 26, background: "none", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="zoomIn" size={12} color={C.textMid} /></button>
              <div style={{ width: 1, height: 14, background: C.border, margin: "0 6px" }} />
              <button type="button" onClick={() => setLibOpen(!libOpen)} style={{ display: "flex", alignItems: "center", gap: 6, background: libOpen ? C.accentLow : "none", border: `1px solid ${libOpen ? C.accent + "50" : C.border}`, borderRadius: 7, cursor: "pointer", padding: "5px 12px", color: libOpen ? C.accent : C.textMid, fontSize: 11, fontFamily: "inherit", fontWeight: 600, transition: "all 0.15s" }}>
                <Icon name="layers" size={13} color={libOpen ? C.accent : C.textMid} />
                Библиотека
              </button>
            </div>
          </div>

          {/* Canvas + floating overlays */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden", background: C.bg }}>

            {/* Centered slide — with bottom padding when strip is visible */}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: hasContent ? "24px 36px 128px" : "24px 36px" }}>
              <div style={{ width: "100%", maxWidth: 980, aspectRatio: "16/9", background: "#061422", borderRadius: 12, border: `1px solid ${C.border2}`, boxShadow: "0 24px 80px #00000060", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", padding: "48px 66px", transform: `scale(${zoom / 100})`, transformOrigin: "center center", transition: "transform 0.2s ease" }}>
                {hasContent && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${C.accent}, ${C.accent}55, transparent)` }} />}
                <SlideContent />
              </div>
            </div>

            {/* ── FLOATING SLIDE STRIP (bottom overlay) ── */}
            {hasContent && (
              <div className="slide-strip" style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 116, background: `${C.surface}EC`, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderTop: `1px solid ${C.border}60`, display: "flex", alignItems: "center", padding: "0 16px", gap: 8, overflowX: "auto", zIndex: 20, animation: "slideInUp 0.25s ease" }}>
                <button type="button" onClick={() => setActive(Math.max(0, active - 1))} disabled={active === 0} style={{ flexShrink: 0, width: 22, height: 22, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 5, cursor: active === 0 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: active === 0 ? 0.4 : 1 }}>
                  <Icon name="chevL" size={10} color={C.textMid} />
                </button>
                {slidesData.map((s, i) => (
                  <SlideThumbnail key={s.id} slide={s} isActive={i === active} onClick={() => setActive(i)} index={i} />
                ))}
                <button type="button" onClick={() => setActive(Math.min(slidesData.length - 1, active + 1))} disabled={active === slidesData.length - 1} style={{ flexShrink: 0, width: 22, height: 22, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 5, cursor: active === slidesData.length - 1 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: active === slidesData.length - 1 ? 0.4 : 1 }}>
                  <Icon name="chevR" size={10} color={C.textMid} />
                </button>
                <button type="button" onClick={() => setLibOpen(true)} style={{ flexShrink: 0, width: 38, height: 82, borderRadius: 6, border: `2px dashed ${C.border}`, background: "none", color: C.textLow, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent + "55"; e.currentTarget.style.color = C.accent; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.textLow; }}>
                  <Icon name="plus" size={14} color="currentColor" />
                </button>
              </div>
            )}

            {/* ── FLOATING LIBRARY (right overlay) ── */}
            {libOpen && (
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 308, background: C.surface, borderLeft: `1px solid ${C.border}`, display: "flex", flexDirection: "column", zIndex: 30, animation: "slideInR 0.18s ease", boxShadow: "-8px 0 32px #00000045" }}>
                <SlideLibrary onInsert={insertLibSlide} onClose={() => setLibOpen(false)} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("dashboard");
  const [isNew, setIsNew] = useState(false);
  const [wizardData, setWizardData] = useState(null);

  return (
    <>
      <GlobalStyles />
      {screen === "dashboard" && (
        <Dashboard
          onNew={() => { setIsNew(true); setScreen("wizard"); }}
          onOpenEditor={() => { setIsNew(false); setWizardData(null); setScreen("editor"); }}
        />
      )}
      {screen === "wizard" && (
        <Wizard onStart={data => { setWizardData(data); setScreen("editor"); }} />
      )}
      {screen === "editor" && (
        <Editor onBack={() => setScreen("dashboard")} isNew={isNew} wizardData={wizardData} />
      )}
    </>
  );
}
