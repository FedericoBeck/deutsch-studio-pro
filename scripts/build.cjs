#!/usr/bin/env node
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORTABLE = path.join(ROOT, 'index.html');
const MANIFEST = path.join(ROOT, 'scripts', 'phrases_manifest.json');

const dataModules = fs.readFileSync(path.join(ROOT, 'src', 'data_modules.js'), 'utf8');
const dataAdvanced = fs.readFileSync(path.join(ROOT, 'src', 'data_advanced.js'), 'utf8');
const dataFundamente = fs.readFileSync(path.join(ROOT, 'src', 'data_fundamente.js'), 'utf8');
const engine = fs.readFileSync(path.join(ROOT, 'src', 'otto_and_engine.js'), 'utf8');

function normalizeSpeechText(str) {
  return String(str || '')
    .replace(/[„“"«»]/g, '')
    .replace(/🔊/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.?!,;:])/g, '$1')
    .trim();
}

function hashPhrase(str) {
  const s = normalizeSpeechText(str).toLowerCase();
  let h1 = 0x811c9dc5;
  let h2 = 5381;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = ((h2 << 5) + h2 + c) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

// 1. Extract every static German study phrase for dual-voice neural MP3 synthesis
const ctx = vm.createContext({ Math, Set, Map, Array, Object, Number, String, Boolean, JSON, Date });
vm.runInContext(
  dataModules + '\n' + dataAdvanced + '\n' + dataFundamente +
  '\nvar __EXP = { PARTIKEL_REF, PARTIKEL_SCENARIOS, PARTIKEL_TON_DUELL, FVG_BANK, KONNEKTOR_DRILLS, KONNEKTOR_MIXER, SYNTAX_DRILLS, SYNTAX_MIRROR, REKTION_BANK, SHADOWING_TRACKS, REDEWENDUNGEN_BANK, SPRACHPERLEN, OTTO_MEMES, DATIV_AKK_VERBS_REF, FUND_PRONOMEN_DRILLS, FUND_KASUS_DRILLS, FUND_ADJEKTIV_DRILLS, FUND_ZEITEN_DRILLS };',
  ctx
);

const D = ctx.__EXP;
const map = new Map();
const add = (raw, opts = null) => {
  const clean = normalizeSpeechText(String(raw || '').replace(/___/g, ''));
  if (!clean || clean.length < 2) return;
  const k = hashPhrase(clean);
  if (!map.has(k)) {
    const entry = { key: k, text: clean };
    if (opts && opts.voice) entry.voice = opts.voice;
    if (opts && opts.rate) entry.rate = opts.rate;
    map.set(k, entry);
  }
};

for (const p of D.PARTIKEL_REF) add(p.ex);
for (const s of D.PARTIKEL_SCENARIOS) add(s.tpl.replace('___', s.p));
for (const t of D.PARTIKEL_TON_DUELL) add(t.promptDe);
for (const f of D.FVG_BANK) {
  add(f.fullEx);
  add(f.mirrorC1);
}
for (const k of D.KONNEKTOR_DRILLS) add(k.full);
for (const km of D.KONNEKTOR_MIXER) add(km.sol + km.punct);
for (const sy of D.SYNTAX_DRILLS) add(sy.full);
for (const sm of D.SYNTAX_MIRROR) add(sm.c1);
for (const r of D.REKTION_BANK) {
  add(`${r.wo.charAt(0).toUpperCase() + r.wo.slice(1)}?`);
  add(`Genau ${r.da}!`);
}
for (const sh of D.SHADOWING_TRACKS) add(sh.cleanText);
for (const rw of D.REDEWENDUNGEN_BANK) add(rw.ex);
for (const sp of D.SPRACHPERLEN) add(sp.dePhrase);
for (const om of D.OTTO_MEMES) add(om.de, { voice: 'de-DE-FlorianMultilingualNeural', rate: '+3%' });
for (const da of D.DATIV_AKK_VERBS_REF) { add(da.akkEx); add(da.datEx); }
for (const arr of [D.FUND_PRONOMEN_DRILLS, D.FUND_KASUS_DRILLS, D.FUND_ADJEKTIV_DRILLS, D.FUND_ZEITEN_DRILLS]) {
  for (const x of arr) add(x.tpl.replace('___', x.ans));
}

const manifest = [...map.values()];
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`Extracted ${manifest.length} unique German B2-C2 phrases -> scripts/phrases_manifest.json`);

const audioKeysJson = JSON.stringify(manifest.map(x => x.key));

const bodyHtml = `<body class="antialiased m-0 p-0">
  <div id="app" class="studio-frame">
    <aside class="studio-sidebar" aria-label="Navegación y progreso">
      <div class="studio-brand">
        <button id="btn-otto-mascot" type="button" class="studio-orb" title="Tocá Klang para un meme alemán o frase de Umgangssprache" aria-label="Klang, memes y Umgangssprache">
          <span id="header-otto-svg"></span>
        </button>
        <div class="studio-brand-meta">
          <div class="studio-wordmark">Klang</div>
          <div class="studio-brand-badges">
            <span class="studio-level-pill">🇩🇪 B2 → C2</span>
            <span id="header-rank-pill" class="studio-rank-pill">🧭 B2 · Solide Basis</span>
          </div>
        </div>
      </div>

      <section class="studio-bento" aria-label="Resumen de progreso">
        <div class="studio-bento-top">
          <div class="studio-bento-grid">
            <div class="studio-bento-stat">
              <div class="studio-bento-label">XP</div>
              <div id="stat-xp" class="studio-bento-value tabular-nums">0</div>
            </div>
            <div class="studio-bento-stat">
              <div class="studio-bento-label">Racha</div>
              <div id="stat-streak" class="studio-bento-value tabular-nums">0 🔥</div>
            </div>
            <div class="studio-bento-stat">
              <div class="studio-bento-label">Hoy</div>
              <div id="stat-daily" class="studio-bento-value tabular-nums">0</div>
            </div>
          </div>
          <div class="studio-ring-wrap" title="Meta diaria: 10 ejercicios">
            <svg class="studio-ring-svg" viewBox="0 0 44 44" aria-hidden="true">
              <circle class="studio-ring-bg" cx="22" cy="22" r="17" />
              <circle id="stat-daily-ring" class="studio-ring-arc" cx="22" cy="22" r="17" />
            </svg>
            <span id="stat-daily-goal" class="studio-ring-text tabular-nums">0/10</span>
          </div>
        </div>
        <div class="studio-daily-track studio-daily-hairline">
          <div id="stat-daily-fill" class="studio-daily-fill" style="width: 0%;"></div>
        </div>
      </section>

      <div class="studio-spaces" role="group" aria-label="Espacios especiales">
        <button id="btn-tagesmix-open" type="button" class="studio-space-btn studio-space-primary" title="Interleaving cognitivo: mezcla los 6 módulos automáticamente">
          <span class="studio-space-label">⚡ Tages-Mix (∞)</span>
          <span id="tagesmix-header-count" class="studio-space-pill tabular-nums">0</span>
        </button>
        <button id="btn-fundamente-open" type="button" class="studio-space-btn studio-space-tertiary" title="Repaso integral de todos los niveles A1→C2: Dativ, Akkusativ, Pronombres, Adjektive, Zeiten y Mega-Mix">
          <span class="studio-space-label">🧱 A1→C2 (∞)</span>
          <span id="fundamente-header-count" class="studio-space-pill tabular-nums">0</span>
        </button>
        <button id="btn-anki-open" type="button" class="studio-space-btn studio-space-indigo" title="Anki SRS inteligente: repaso espaciado automático + tus palabras guardadas">
          <span class="studio-space-label">🃏 Karten (SRS)</span>
          <span id="anki-header-count" class="studio-space-pill tabular-nums">0</span>
        </button>
        <button id="btn-badges-open" type="button" class="studio-space-btn studio-space-card" title="Ver medallas, rangos y progreso">
          <span class="studio-space-label">🏅 Medallas</span>
          <span id="badge-header-count" class="studio-space-pill tabular-nums">0/20</span>
        </button>
      </div>

      <div class="studio-chapters-wrap">
        <div class="studio-chapters-head">
          <span class="studio-chapters-kicker">Capítulos · B2→C2</span>
          <button id="btn-chapters-expand" type="button" class="studio-chapters-toggle">Ver todos ▾</button>
        </div>
        <div id="topic-switcher" class="studio-chapter-list"></div>
      </div>

      <div class="studio-dock" role="toolbar" aria-label="Utilidades del estudio">
        <button id="btn-perle-fact" type="button" class="studio-dock-btn studio-dock-wide" title="Descubrir una perla de alemán C1/C2">
          <span>💎</span><span id="perle-header-count" class="tabular-nums">0/30</span>
        </button>
        <button id="btn-mode-toggle" type="button" class="studio-dock-btn studio-dock-wide" title="Alternar modo sin reloj o Turbo 15s">
          🎓 Sin reloj
        </button>
        <button id="btn-speed-toggle" type="button" class="studio-dock-btn studio-dock-wide" title="Cambiar velocidad de voz">
          🎙️ 1.0x
        </button>
        <button id="btn-sfx-toggle" type="button" class="studio-dock-btn" title="Activar o silenciar efectos de sonido">
          🔔
        </button>
        <button id="btn-theme-toggle" type="button" class="studio-dock-btn" title="Cambiar entre modo claro y oscuro">
          🌙
        </button>
        <button id="btn-install-app" type="button" class="studio-dock-btn" title="Instalar Klang como app en tu celular">
          📲
        </button>
        <button id="btn-reset-toggle" type="button" class="studio-dock-btn studio-dock-danger" title="Resetear historial" aria-label="Resetear historial">
          🗑️
        </button>
      </div>
    </aside>

    <div class="studio-stage-outer">
      <div class="studio-stage">
        <div id="reset-confirm-bar" class="hidden studio-banner studio-banner-error anim-pop">
          <span class="text-xs sm:text-sm font-semibold">⚠️ ¿Borrar todo tu historial, XP, racha y progreso B2→C2?</span>
          <div class="flex items-center gap-2">
            <button id="btn-reset-cancel" type="button" class="studio-porcelain-pill studio-porcelain-sm">Cancelar</button>
            <button id="btn-reset-confirm" type="button" class="studio-danger-pill">Sí, resetear</button>
          </div>
        </div>

        <div id="install-guide-bar" class="hidden studio-banner studio-banner-info anim-pop">
          <div class="text-xs leading-relaxed">
            <strong>📲 Instalar en tu celular (pantalla completa + offline):</strong><br/>
            🍎 <strong>iPhone (Safari):</strong> tocá <strong>Compartir ⬆️</strong> → <strong>Agregar a pantalla de inicio</strong>.<br/>
            🤖 <strong>Android (Chrome):</strong> tocá el menú <strong>⋮</strong> → <strong>Instalar app</strong> (o <strong>Agregar a pantalla principal</strong>).
          </div>
          <button id="btn-install-guide-close" type="button" class="studio-audio-btn" aria-label="Cerrar guía">✕</button>
        </div>

        <div id="header-toast" class="hidden studio-toast anim-pop" role="status"></div>

        <header id="studio-masthead" class="studio-masthead" data-tone="pine" data-mode="full">
          <span id="topic-header-badge" class="studio-kicker"></span>
          <h1 id="stage-title" class="studio-stage-title">Modalpartikeln &amp; Nuancen</h1>
          <p id="topic-header-subtitle" class="studio-stage-subtitle"></p>
          <div id="mastery-wrap" class="studio-mastery-wrap">
            <div id="mastery-strip" class="studio-mastery-grid"></div>
          </div>
        </header>

        <div id="studio-tabs-wrap" class="studio-tabs-wrap">
          <nav id="nav-tabs" class="tab-strip studio-tabs-pill" aria-label="Modos de práctica"></nav>
        </div>

        <main id="view-container" class="min-w-0"></main>
      </div>
    </div>

    <div id="anki-selection-host" class="hidden fixed bottom-4 left-4 right-4 z-50 flex justify-center studio-sel-wrap"></div>
    <aside id="otto-meme-host" aria-live="polite" class="hidden fixed bottom-4 left-4 right-4 sm:right-auto z-50 max-w-sm"></aside>
    <aside id="perle-popup-host" aria-live="polite" class="hidden fixed bottom-4 right-4 left-4 sm:left-auto z-50 max-w-sm"></aside>
  </div>`;

const baseThemeCss = `    :root {
      --background: #f9f8f6;
      --surface-sidebar: #f2efe9;
      --card: #ffffff;
      --secondary: #f4f1eb;
      --secondary-high: #e8e3da;
      --foreground: #191815;
      --secondary-foreground: #191815;
      --muted-foreground: #666159;
      --border: #e5dfd5;
      --card-border: #ece7de;
      --primary: #1a5c49;
      --primary-foreground: #ffffff;
      --primary-container: #d2eee4;
      --on-primary-container: #082e23;
      --tertiary: #c44b32;
      --tertiary-container: #fde4dc;
      --on-tertiary-container: #4d1508;
      --accent-gold: #b87a14;
      --accent-gold-bg: #fdf1d4;
      --indigo-tint: #eceaf8;
      --indigo-ink: #32266b;
      --success: #167247;
      --success-container: #d4f4e3;
      --warning: #a86408;
      --error: #be2a2a;
      --error-container: #fde2e2;
      --chart-1: #23589e;
      --chart-2: #b53463;
      --chart-3: #1a5c49;
      --chart-4: #b87314;
      --chart-5: #6649b8;
      --dot-ink: rgba(25, 24, 21, 0.048);
      --font-display: "New York", "Iowan Old Style", "Palatino Linotype", Georgia, serif;
      --font-sans: "SF Pro Text", "Avenir Next", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      --m3-elev-1: 0 1px 2px rgba(25, 24, 21, 0.05), 0 2px 6px rgba(25, 24, 21, 0.04);
      --m3-elev-2: 0 4px 12px rgba(25, 24, 21, 0.08), 0 1px 3px rgba(25, 24, 21, 0.05);
      --m3-elev-3: 0 14px 36px rgba(25, 24, 21, 0.13), 0 4px 12px rgba(25, 24, 21, 0.06);
      --m3-tactile-rim: rgba(25, 24, 21, 0.12);
      --specular-top: rgba(255, 255, 255, 0.5);
      --glow-pine: rgba(26, 92, 73, 0.20);
      --glow-coral: rgba(196, 75, 50, 0.20);
      --glow-gold: rgba(184, 122, 20, 0.22);
      --glow-indigo: rgba(102, 73, 184, 0.20);
      --glow-blue: rgba(35, 88, 158, 0.16);
      --glow-berry: rgba(181, 52, 99, 0.16);
      --glass-bg: rgba(255, 255, 255, 0.72);
      --glass-sidebar: rgba(242, 239, 233, 0.72);
      --glass-pill: rgba(255, 255, 255, 0.76);
      --glass-rim: rgba(255, 255, 255, 0.88);
      --glass-rim-soft: rgba(255, 255, 255, 0.42);
      --glass-stroke: rgba(25, 24, 21, 0.085);
      --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
      --prism-edge: linear-gradient(135deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.14) 36%, rgba(26, 92, 73, 0.18) 68%, rgba(196, 75, 50, 0.22) 100%);
    }
    html[data-theme="dark"] {
      --background: #11100f;
      --surface-sidebar: #171513;
      --card: #1d1b18;
      --secondary: #26231f;
      --secondary-high: #322e28;
      --foreground: #f4efe7;
      --secondary-foreground: #f4efe7;
      --muted-foreground: #a8a094;
      --border: #343029;
      --card-border: #2a2621;
      --primary: #72d6b3;
      --primary-foreground: #06271c;
      --primary-container: #153f31;
      --on-primary-container: #c5f5e3;
      --tertiary: #ff9c84;
      --tertiary-container: #552116;
      --on-tertiary-container: #ffe0d7;
      --accent-gold: #f4c15d;
      --accent-gold-bg: #3b2d12;
      --indigo-tint: #28243f;
      --indigo-ink: #dfd7ff;
      --success: #75d999;
      --success-container: #143a24;
      --warning: #f4c15d;
      --error: #ff8e88;
      --error-container: #541d1c;
      --chart-1: #82b8ff;
      --chart-2: #f48eb5;
      --chart-3: #72d6b3;
      --chart-4: #f4c15d;
      --chart-5: #c1a8ff;
      --dot-ink: rgba(244, 239, 231, 0.045);
      --m3-elev-1: 0 1px 2px rgba(0, 0, 0, 0.32), 0 2px 8px rgba(0, 0, 0, 0.24);
      --m3-elev-2: 0 6px 18px rgba(0, 0, 0, 0.38), 0 2px 6px rgba(0, 0, 0, 0.26);
      --m3-elev-3: 0 18px 44px rgba(0, 0, 0, 0.52), 0 6px 16px rgba(0, 0, 0, 0.34);
      --m3-tactile-rim: rgba(0, 0, 0, 0.48);
      --specular-top: rgba(255, 255, 255, 0.08);
      --glow-pine: rgba(114, 214, 179, 0.19);
      --glow-coral: rgba(255, 156, 132, 0.19);
      --glow-gold: rgba(244, 193, 93, 0.20);
      --glow-indigo: rgba(193, 168, 255, 0.20);
      --glow-blue: rgba(130, 184, 255, 0.16);
      --glow-berry: rgba(244, 142, 181, 0.16);
      --glass-bg: rgba(29, 27, 24, 0.72);
      --glass-sidebar: rgba(23, 21, 19, 0.74);
      --glass-pill: rgba(36, 33, 28, 0.74);
      --glass-rim: rgba(255, 255, 255, 0.16);
      --glass-rim-soft: rgba(255, 255, 255, 0.06);
      --glass-stroke: rgba(244, 239, 231, 0.11);
      --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
      --prism-edge: linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.04) 38%, rgba(114, 214, 179, 0.22) 70%, rgba(255, 156, 132, 0.20) 100%);
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { min-height: 100%; background-color: var(--background); }
    body {
      min-height: 100vh;
      font-family: var(--font-sans);
      background-color: var(--background);
      background-image: radial-gradient(var(--dot-ink) 1px, transparent 1px);
      background-size: 22px 22px;
      color: var(--foreground);
      margin: 0;
      padding: 0;
      padding-top: env(safe-area-inset-top);
      padding-bottom: env(safe-area-inset-bottom);
      overflow-x: hidden;
    }
    body::before {
      content: "";
      position: fixed;
      inset: -12%;
      pointer-events: none;
      z-index: 0;
      background-image:
        radial-gradient(ellipse 48% 42% at 14% 12%, color-mix(in srgb, var(--primary) 13%, transparent) 0%, transparent 66%),
        radial-gradient(ellipse 46% 40% at 88% 10%, color-mix(in srgb, var(--tertiary) 12%, transparent) 0%, transparent 65%),
        radial-gradient(ellipse 44% 44% at 82% 84%, color-mix(in srgb, var(--chart-5) 11%, transparent) 0%, transparent 68%),
        radial-gradient(ellipse 48% 42% at 18% 88%, color-mix(in srgb, var(--accent-gold) 11%, transparent) 0%, transparent 68%);
      animation: atelierDrift 28s ease-in-out infinite alternate;
      will-change: transform;
    }
    #app { position: relative; z-index: 1; }
    button { font: inherit; color: inherit; }
    h1, main h2, .studio-wordmark { font-family: var(--font-display); letter-spacing: -0.02em; }
    button:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }`;

const atelierCss = `    /* === ATELIER BERLIN · 2-COLUMN STUDIO SHELL === */
    .studio-frame { display: flex; flex-direction: column; min-height: 100vh; }
    .studio-sidebar {
      background-color: var(--glass-sidebar);
      background-image:
        radial-gradient(circle at 12% 4%, color-mix(in srgb, var(--primary) 12%, transparent) 0%, transparent 52%),
        radial-gradient(circle at 92% 94%, color-mix(in srgb, var(--accent-gold) 12%, transparent) 0%, color-mix(in srgb, var(--tertiary) 7%, transparent) 44%, transparent 72%);
      -webkit-backdrop-filter: blur(22px) saturate(165%);
      backdrop-filter: blur(22px) saturate(165%);
      border-bottom: 1px solid var(--glass-stroke);
      box-shadow: inset 0 1px 0 var(--glass-rim-soft);
      padding: 0.7rem 0.85rem 0.65rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .studio-brand { display: flex; align-items: center; gap: 0.68rem; min-width: 0; }
    .studio-orb {
      width: 2.95rem;
      height: 2.95rem;
      flex: 0 0 2.95rem;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background:
        radial-gradient(circle at 26% 18%, rgba(255, 255, 255, 0.34) 0%, transparent 42%),
        radial-gradient(circle at 76% 84%, rgba(244, 193, 93, 0.28) 0%, transparent 50%),
        radial-gradient(circle at 50% 42%, #1a5c49 0%, #0d2f25 68%, #091e18 100%);
      -webkit-backdrop-filter: blur(18px) saturate(185%);
      backdrop-filter: blur(18px) saturate(185%);
      box-shadow: inset 0 1.5px 2.5px rgba(255, 255, 255, 0.42), inset 0 -2px 4px rgba(0, 0, 0, 0.34), 0 4px 14px rgba(10, 34, 27, 0.34);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      cursor: pointer;
      transition: transform 0.18s var(--ease-spring), box-shadow 0.18s ease;
    }
    .studio-orb:hover { transform: translateY(-1px) scale(1.04); box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.52), inset 0 -2px 4px rgba(0, 0, 0, 0.3), 0 7px 20px rgba(26, 92, 73, 0.42); }
    .studio-orb:active { transform: translateY(1px) scale(0.98); }
    .studio-brand-meta { min-width: 0; flex: 1 1 0%; }
    .studio-wordmark {
      font-size: 1.2rem;
      font-weight: 700;
      line-height: 1.15;
      color: var(--foreground);
      letter-spacing: -0.025em;
    }
    .studio-brand-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; margin-top: 0.25rem; }
    .studio-level-pill {
      display: inline-flex;
      align-items: center;
      padding: 0.14rem 0.5rem;
      border-radius: 9999px;
      background: var(--primary);
      color: var(--primary-foreground);
      font-size: 0.67rem;
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    .studio-rank-pill {
      display: inline-flex;
      align-items: center;
      padding: 0.14rem 0.52rem;
      border-radius: 9999px;
      background: var(--card);
      border: 1px solid var(--border);
      color: var(--muted-foreground);
      font-size: 0.68rem;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    /* Bento progress capsule with SVG daily ring */
    .studio-bento {
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 8% 0%, color-mix(in srgb, var(--primary) 11%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 96% 100%, color-mix(in srgb, var(--accent-gold) 13%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      backdrop-filter: blur(18px) saturate(160%);
      border: 1px solid var(--glass-stroke);
      border-radius: 1.05rem;
      padding: 0.56rem 0.68rem 0.5rem;
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
    }
    .studio-bento-top {
      display: flex;
      align-items: center;
      gap: 0.55rem;
    }
    .studio-bento-grid {
      flex: 1 1 0%;
      min-width: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.25rem;
      text-align: center;
    }
    .studio-ring-wrap {
      position: relative;
      width: 2.85rem;
      height: 2.85rem;
      flex: 0 0 2.85rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .studio-ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
    .studio-ring-bg { fill: none; stroke: var(--secondary-high); stroke-width: 3.4; }
    .studio-ring-arc {
      fill: none;
      stroke: var(--primary);
      stroke-width: 3.4;
      stroke-linecap: round;
      stroke-dasharray: 106.81;
      stroke-dashoffset: 106.81;
      transition: stroke-dashoffset 0.55s var(--ease-spring), stroke 0.25s ease;
    }
    .studio-ring-text {
      position: absolute;
      inset: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.6rem;
      font-weight: 800;
      color: var(--foreground);
      letter-spacing: -0.02em;
    }
    .studio-daily-hairline {
      margin-top: 0.42rem;
      height: 3px;
    }
    .studio-bento-stat { padding: 0.1rem 0.2rem; border-radius: 0.65rem; }
    .studio-bento-stat + .studio-bento-stat { border-left: 1px solid var(--border); border-radius: 0; }
    .studio-bento-label {
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted-foreground);
    }
    .studio-bento-value {
      font-size: 0.96rem;
      font-weight: 700;
      color: var(--foreground);
      margin-top: 0.12rem;
      line-height: 1.25;
    }
    .studio-daily-block { margin-top: 0.58rem; padding-top: 0.52rem; border-top: 1px solid var(--card-border); }
    .studio-daily-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.7rem;
      margin-bottom: 0.3rem;
    }
    .studio-daily-label { color: var(--muted-foreground); font-weight: 600; }
    .studio-daily-count { color: var(--primary); font-weight: 700; }
    .studio-daily-track {
      width: 100%;
      height: 5px;
      border-radius: 9999px;
      background: var(--secondary-high);
      overflow: hidden;
    }
    .studio-daily-fill {
      height: 100%;
      border-radius: 9999px;
      background: linear-gradient(90deg, var(--primary) 0%, var(--chart-1) 52%, var(--accent-gold) 100%);
      transition: width 0.3s ease;
    }

    /* Tonal special spaces */
    .studio-spaces { display: flex; flex-wrap: wrap; gap: 0.45rem; }
    .studio-space-btn {
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.48rem 0.78rem;
      border-radius: 9999px;
      border: 1px solid var(--glass-stroke);
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      backdrop-filter: blur(14px) saturate(160%);
      transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
    }
    .studio-space-btn:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 var(--glass-rim), var(--m3-elev-2); }
    .studio-space-btn:active { transform: translateY(1px); }
    .studio-space-label { white-space: nowrap; }
    .studio-space-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.1rem 0.46rem;
      border-radius: 9999px;
      font-size: 0.69rem;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.52);
      color: inherit;
      box-shadow: inset 0 1px 0 var(--glass-rim-soft);
    }
    html[data-theme="dark"] .studio-space-pill { background: rgba(0, 0, 0, 0.30); }
    .studio-space-primary {
      background-color: color-mix(in srgb, var(--primary-container) 72%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 8% 12%, color-mix(in srgb, var(--primary) 22%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--chart-5) 18%, transparent) 0%, transparent 60%);
      color: var(--on-primary-container);
      border-color: color-mix(in srgb, var(--primary) 22%, var(--glass-stroke));
    }
    .studio-space-primary.is-active {
      background-color: color-mix(in srgb, var(--primary) 88%, transparent);
      background-image:
        radial-gradient(circle at 14% 0%, rgba(255, 255, 255, 0.24) 0%, transparent 56%),
        linear-gradient(135deg, color-mix(in srgb, var(--primary) 94%, var(--chart-1)) 0%, color-mix(in srgb, var(--primary) 88%, var(--chart-5)) 100%);
      color: var(--primary-foreground);
      border-color: color-mix(in srgb, var(--primary) 72%, var(--glass-rim));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.36), 0 6px 18px color-mix(in srgb, var(--primary) 28%, transparent);
    }
    .studio-space-primary.is-active .studio-space-pill { background: rgba(255, 255, 255, 0.22); color: var(--primary-foreground); }
    .studio-space-tertiary {
      background-color: color-mix(in srgb, var(--tertiary-container) 74%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 8% 12%, color-mix(in srgb, var(--tertiary) 22%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--accent-gold) 22%, transparent) 0%, transparent 60%);
      color: var(--on-tertiary-container);
      border-color: color-mix(in srgb, var(--tertiary) 22%, var(--glass-stroke));
    }
    .studio-space-tertiary.is-active {
      background-color: color-mix(in srgb, var(--tertiary) 88%, transparent);
      background-image:
        radial-gradient(circle at 14% 0%, rgba(255, 255, 255, 0.24) 0%, transparent 56%),
        linear-gradient(135deg, color-mix(in srgb, var(--tertiary) 92%, var(--chart-2)) 0%, color-mix(in srgb, var(--tertiary) 82%, var(--accent-gold)) 100%);
      color: #ffffff;
      border-color: color-mix(in srgb, var(--tertiary) 72%, var(--glass-rim));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 6px 18px color-mix(in srgb, var(--tertiary) 28%, transparent);
    }
    html[data-theme="dark"] .studio-space-tertiary.is-active { color: #1b0905; }
    .studio-space-tertiary.is-active .studio-space-pill { background: rgba(255, 255, 255, 0.24); color: inherit; }
    .studio-space-indigo {
      background-color: color-mix(in srgb, var(--indigo-tint) 76%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 8% 12%, color-mix(in srgb, var(--chart-5) 22%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--chart-1) 18%, transparent) 0%, transparent 60%);
      color: var(--indigo-ink);
      border-color: color-mix(in srgb, var(--chart-5) 24%, var(--glass-stroke));
    }
    .studio-space-indigo.is-active {
      background-color: color-mix(in srgb, var(--chart-5) 88%, transparent);
      background-image:
        radial-gradient(circle at 14% 0%, rgba(255, 255, 255, 0.26) 0%, transparent 56%),
        linear-gradient(135deg, var(--chart-5) 0%, var(--chart-1) 100%);
      color: #ffffff;
      border-color: color-mix(in srgb, var(--chart-5) 72%, var(--glass-rim));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 6px 18px color-mix(in srgb, var(--chart-5) 28%, transparent);
    }
    html[data-theme="dark"] .studio-space-indigo.is-active { color: #130d24; }
    .studio-space-indigo.is-active .studio-space-pill { background: rgba(255, 255, 255, 0.24); color: inherit; }
    .studio-space-card {
      background-color: var(--glass-pill);
      background-image:
        radial-gradient(circle at 10% 10%, color-mix(in srgb, var(--accent-gold) 18%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 94% 92%, color-mix(in srgb, var(--chart-2) 14%, transparent) 0%, transparent 60%);
      color: var(--foreground);
      border-color: var(--glass-stroke);
    }
    .studio-space-card .studio-space-pill { background: color-mix(in srgb, var(--accent-gold-bg) 82%, transparent); color: var(--accent-gold); }
    .studio-space-card.is-active {
      background-color: color-mix(in srgb, var(--accent-gold-bg) 82%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 10% 0%, color-mix(in srgb, var(--accent-gold) 26%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 100%, color-mix(in srgb, var(--tertiary) 18%, transparent) 0%, transparent 60%);
      color: var(--foreground);
      border-color: color-mix(in srgb, var(--accent-gold) 58%, var(--glass-stroke));
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 6px 18px color-mix(in srgb, var(--accent-gold) 20%, transparent);
    }

    /* Numbered chapter index */
    .studio-chapters-wrap { display: flex; flex-direction: column; gap: 0.4rem; min-width: 0; }
    .studio-chapters-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0 0.15rem; }
    .studio-chapters-kicker {
      font-size: 0.67rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted-foreground);
    }
    .studio-chapters-toggle {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      padding: 0.18rem 0.58rem;
      border-radius: 9999px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--muted-foreground);
      font-size: 0.68rem;
      font-weight: 700;
      cursor: pointer;
    }
    .studio-chapter-list {
      display: flex;
      align-items: stretch;
      gap: 0.4rem;
      overflow-x: auto;
      padding: 0.1rem 0.05rem 0.25rem;
      scrollbar-width: thin;
    }
    .studio-chapter-list::-webkit-scrollbar { height: 4px; }
    .studio-chapter-list::-webkit-scrollbar-thumb { background: var(--border); border-radius: 9999px; }
    .studio-chapter-list.is-expanded {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
      overflow-x: visible;
    }
    .studio-chapter-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.68rem;
      border-radius: 0.85rem;
      border: 1px solid var(--glass-stroke);
      background: var(--glass-pill);
      -webkit-backdrop-filter: blur(12px) saturate(145%);
      backdrop-filter: blur(12px) saturate(145%);
      color: var(--foreground);
      font-size: 0.78rem;
      font-weight: 600;
      text-align: left;
      white-space: nowrap;
      cursor: pointer;
      flex: 0 0 auto;
      transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
    }
    .studio-chapter-btn:hover { background: color-mix(in srgb, var(--primary-container) 34%, var(--glass-pill)); border-color: var(--glass-stroke); }
    .studio-chapter-btn.is-active {
      background-color: var(--glass-bg);
      background-image: radial-gradient(ellipse 90% 120% at 0% 50%, color-mix(in srgb, var(--primary) 19%, transparent) 0%, transparent 72%);
      color: var(--on-primary-container);
      border-color: color-mix(in srgb, var(--primary) 28%, var(--glass-stroke));
      font-weight: 700;
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
    }
    html[data-theme="dark"] .studio-chapter-btn.is-active { color: var(--foreground); }
    .studio-chapter-num {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--muted-foreground);
      font-variant-numeric: tabular-nums;
      min-width: 1.25rem;
    }
    .studio-chapter-btn.is-active .studio-chapter-num { color: var(--primary); }
    .studio-chapter-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .studio-chapter-count {
      margin-left: auto;
      padding: 0.08rem 0.42rem;
      border-radius: 9999px;
      font-size: 0.67rem;
      font-weight: 700;
      background: var(--secondary);
      color: var(--muted-foreground);
      font-variant-numeric: tabular-nums;
    }
    .studio-chapter-btn.is-active .studio-chapter-count {
      background: var(--card);
      color: var(--primary);
    }

    /* Discrete utility dock */
    .studio-dock {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.38rem;
      padding-top: 0.55rem;
      border-top: 1px solid var(--border);
    }
    .studio-dock-btn {
      height: 2.05rem;
      min-width: 2.05rem;
      padding: 0 0.48rem;
      border-radius: 9999px;
      border: 1px solid var(--glass-stroke);
      background: var(--glass-pill);
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      backdrop-filter: blur(14px) saturate(160%);
      box-shadow: inset 0 1px 0 var(--glass-rim), var(--m3-elev-1);
      color: var(--foreground);
      font-size: 0.72rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.28rem;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, transform 0.14s ease, box-shadow 0.14s ease;
    }
    .studio-dock-btn:hover { background: color-mix(in srgb, var(--primary-container) 45%, var(--glass-pill)); transform: translateY(-1px); box-shadow: inset 0 1px 0 var(--glass-rim), var(--m3-elev-2); }
    .studio-dock-wide { padding: 0 0.62rem; }
    .studio-dock-danger { color: var(--muted-foreground); }
    .studio-dock-danger:hover {
      background: var(--error-container);
      border-color: color-mix(in srgb, var(--error) 45%, transparent);
      color: var(--error);
    }

    /* Stage (right editorial column) */
    .studio-stage-outer { flex: 1 1 0%; min-width: 0; }
    .studio-stage {
      max-width: 58rem;
      margin: 0 auto;
      padding: 1.05rem 0.95rem 2.75rem;
    }

    /* Desktop sticky sidebar */
    @media (min-width: 1024px) {
      .studio-frame { flex-direction: row; align-items: flex-start; }
      .studio-sidebar {
        position: sticky;
        top: 0;
        width: 276px;
        flex: 0 0 276px;
        height: 100vh;
        overflow-y: auto;
        border-bottom: none;
        border-right: 1px solid var(--glass-stroke);
        padding: 0.95rem 0.88rem 0.8rem;
        gap: 0.6rem;
      }
      .studio-orb { width: 3.15rem; height: 3.15rem; flex: 0 0 3.15rem; }
      .studio-spaces { flex-direction: column; flex-wrap: nowrap; gap: 0.36rem; }
      .studio-space-btn { width: 100%; border-radius: 0.95rem; padding: 0.5rem 0.78rem; font-size: 0.8rem; }
      .studio-chapters-toggle { display: none; }
      .studio-chapter-list,
      .studio-chapter-list.is-expanded {
        display: flex;
        flex-direction: column;
        gap: 0.16rem;
        overflow-x: visible;
        padding: 0;
      }
      .studio-chapter-btn {
        width: 100%;
        border-color: transparent;
        background: transparent;
        -webkit-backdrop-filter: none;
        backdrop-filter: none;
        border-radius: 0.78rem;
        padding: 0.44rem 0.62rem 0.44rem 0.74rem;
        white-space: normal;
        line-height: 1.2;
      }
      .studio-chapter-btn:hover { background: color-mix(in srgb, var(--card) 58%, transparent); border-color: var(--glass-stroke); }
      .studio-chapter-btn.is-active {
        background-color: var(--glass-bg);
        background-image: radial-gradient(ellipse 85% 130% at 0% 50%, color-mix(in srgb, var(--primary) 20%, transparent) 0%, transparent 72%);
        color: var(--foreground);
        border-color: var(--glass-stroke);
        -webkit-backdrop-filter: blur(16px) saturate(160%);
        backdrop-filter: blur(16px) saturate(160%);
        box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
      }
      .studio-chapter-btn.is-active::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0.45rem;
        bottom: 0.45rem;
        width: 3px;
        border-radius: 9999px;
        background: var(--primary);
      }
      .studio-dock { margin-top: auto; padding-top: 0.55rem; }
      .studio-stage { padding: 1.35rem 2rem 3.25rem; }
    }

    /* Banners & toast */
    .studio-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem;
      padding: 0.85rem 1rem;
      border-radius: 1.15rem;
      margin-bottom: 0.85rem;
      box-shadow: var(--m3-elev-1);
      border: 1px solid var(--border);
    }
    .studio-banner-error { background: var(--error-container); border-color: var(--error); color: var(--foreground); }
    .studio-banner-info { background: var(--primary-container); border-color: var(--primary); color: var(--on-primary-container); }
    .studio-toast {
      padding: 0.65rem 1rem;
      border-radius: 9999px;
      background: var(--card);
      border: 1px solid var(--success);
      color: var(--foreground);
      font-size: 0.78rem;
      font-weight: 600;
      margin-bottom: 0.85rem;
      box-shadow: var(--m3-elev-2);
      text-align: center;
    }
    .studio-danger-pill {
      padding: 0.4rem 0.9rem;
      border-radius: 9999px;
      border: none;
      background: var(--error);
      color: #ffffff;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
    }

    /* Dynamic editorial masthead (Liquid Glass mesh + prismatic border + smart focus mode) */
    .studio-masthead {
      position: relative;
      overflow: hidden;
      --masthead-glow: var(--glow-pine);
      --masthead-glow-2: var(--glow-blue);
      --masthead-glow-3: var(--glow-gold);
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 94% 6%, var(--masthead-glow) 0%, transparent 56%),
        radial-gradient(circle at 8% 96%, var(--masthead-glow-2) 0%, transparent 54%),
        radial-gradient(circle at 52% 0%, var(--masthead-glow-3) 0%, transparent 62%);
      -webkit-backdrop-filter: blur(24px) saturate(175%);
      backdrop-filter: blur(24px) saturate(175%);
      border: 1px solid var(--glass-stroke);
      border-radius: 1.75rem;
      padding: 1.2rem 1.4rem 1.15rem;
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
      margin-bottom: 0.78rem;
      transition: padding 0.25s var(--ease-spring), border-radius 0.25s var(--ease-spring);
    }
    .studio-masthead::after,
    .studio-spotlight::after,
    .studio-perle-card::after,
    .studio-otto-meme-card::after,
    .studio-anki-face::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 1px;
      background: var(--prism-edge);
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
    }
    .studio-masthead[data-mode="focus"] {
      padding: 0.88rem 1.25rem 0.82rem;
      border-radius: 1.4rem;
    }
    .studio-masthead[data-mode="focus"] .studio-stage-title {
      font-size: clamp(1.22rem, 2.05vw, 1.58rem);
      margin: 0.16rem 0 0;
    }
    .studio-masthead[data-mode="focus"] .studio-stage-subtitle { display: none; }
    .studio-masthead[data-mode="focus"] .studio-mastery-wrap {
      margin-top: 0.58rem;
      padding-top: 0.52rem;
    }
    .studio-masthead[data-tone="pine"] { --masthead-glow: var(--glow-pine); --masthead-glow-2: var(--glow-blue); --masthead-glow-3: color-mix(in srgb, var(--glow-gold) 72%, transparent); }
    .studio-masthead[data-tone="coral"] { --masthead-glow: var(--glow-coral); --masthead-glow-2: var(--glow-berry); --masthead-glow-3: color-mix(in srgb, var(--glow-gold) 80%, transparent); }
    .studio-masthead[data-tone="gold"] { --masthead-glow: var(--glow-gold); --masthead-glow-2: var(--glow-coral); --masthead-glow-3: color-mix(in srgb, var(--glow-pine) 72%, transparent); }
    .studio-masthead[data-tone="indigo"] { --masthead-glow: var(--glow-indigo); --masthead-glow-2: var(--glow-blue); --masthead-glow-3: color-mix(in srgb, var(--glow-pine) 68%, transparent); }
    .studio-kicker {
      display: inline-flex;
      align-items: center;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--primary);
    }
    .studio-masthead[data-tone="coral"] .studio-kicker { color: var(--tertiary); }
    .studio-masthead[data-tone="gold"] .studio-kicker { color: var(--accent-gold); }
    .studio-masthead[data-tone="indigo"] .studio-kicker { color: var(--indigo-ink); }
    .studio-stage-title {
      font-family: var(--font-display);
      font-size: clamp(1.55rem, 2.7vw, 2.25rem);
      font-weight: 700;
      line-height: 1.14;
      color: var(--foreground);
      margin: 0.35rem 0 0.42rem;
    }
    .studio-stage-subtitle {
      font-size: 0.87rem;
      line-height: 1.5;
      color: var(--muted-foreground);
      margin: 0;
      max-width: 48rem;
    }
    .studio-mastery-wrap {
      margin-top: 1rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--card-border);
    }
    .studio-mastery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 0.55rem;
    }
    .studio-meter {
      background: var(--glass-pill);
      -webkit-backdrop-filter: blur(12px) saturate(150%);
      backdrop-filter: blur(12px) saturate(150%);
      border: 1px solid var(--glass-stroke);
      border-radius: 0.85rem;
      padding: 0.52rem 0.68rem;
      display: flex;
      flex-direction: column;
      gap: 0.32rem;
      box-shadow: inset 0 1px 0 var(--glass-rim);
    }
    .studio-meter-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.45rem;
      font-size: 0.72rem;
    }
    .studio-meter-name {
      display: inline-flex;
      align-items: center;
      gap: 0.38rem;
      font-weight: 600;
      color: var(--foreground);
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .studio-meter-dot { width: 0.48rem; height: 0.48rem; border-radius: 9999px; flex: 0 0 auto; }
    .studio-meter-val { color: var(--muted-foreground); font-weight: 700; white-space: nowrap; }
    .studio-meter-track {
      width: 100%;
      height: 4px;
      border-radius: 9999px;
      background: var(--secondary-high);
      overflow: hidden;
    }
    .studio-meter-fill { height: 100%; border-radius: 9999px; transition: width 0.25s ease; }

    /* Sticky centered floating tab island */
    .studio-tabs-wrap {
      position: sticky;
      top: 0.55rem;
      z-index: 20;
      display: flex;
      justify-content: center;
      margin: 0.15rem 0 0.95rem;
      pointer-events: none;
    }
    .studio-tabs-pill {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      max-width: 100%;
      overflow-x: auto;
      white-space: nowrap;
      padding: 0.3rem;
      border-radius: 9999px;
      background-color: var(--glass-pill);
      background-image: linear-gradient(180deg, color-mix(in srgb, var(--glass-rim) 36%, transparent) 0%, transparent 100%);
      -webkit-backdrop-filter: blur(24px) saturate(185%);
      backdrop-filter: blur(24px) saturate(185%);
      border: 1px solid var(--glass-stroke);
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-2);
    }
    .studio-tab-btn {
      padding: 0.48rem 0.95rem;
      border-radius: 9999px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--muted-foreground);
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.16s ease;
    }
    .studio-tab-btn:hover { color: var(--foreground); background: color-mix(in srgb, var(--primary-container) 42%, transparent); }
    .studio-tab-btn.is-active {
      background-color: color-mix(in srgb, var(--primary) 90%, transparent);
      background-image:
        radial-gradient(circle at 20% 0%, rgba(255, 255, 255, 0.28) 0%, transparent 60%),
        linear-gradient(135deg, var(--primary) 0%, color-mix(in srgb, var(--primary) 78%, var(--chart-1)) 100%);
      color: var(--primary-foreground);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.36), 0 4px 12px color-mix(in srgb, var(--primary) 26%, transparent);
    }

    /* === GLOBAL POLISH FOR <main> COMPONENTS === */
    main section,
    main article {
      border-radius: 1.5rem;
      border-color: var(--glass-stroke);
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 96% 4%, color-mix(in srgb, var(--primary) 6%, transparent) 0%, transparent 48%),
        radial-gradient(circle at 4% 98%, color-mix(in srgb, var(--accent-gold) 6%, transparent) 0%, transparent 48%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      backdrop-filter: blur(18px) saturate(160%);
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
    }
    main .border-2 { border-width: 1.5px; }
    main [data-drill-opt],
    main [data-mir-opt],
    main [data-place],
    main [data-unplace] {
      -webkit-backdrop-filter: blur(12px) saturate(155%);
      backdrop-filter: blur(12px) saturate(155%);
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 2px 0 var(--m3-tactile-rim), var(--m3-elev-1);
      transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
    }
    main [data-drill-opt]:hover:not(:disabled),
    main [data-mir-opt]:hover:not(:disabled),
    main [data-place]:hover:not(:disabled),
    main [data-unplace]:hover:not(:disabled) {
      transform: translateY(-1.5px);
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 3.5px 0 var(--m3-tactile-rim), 0 8px 20px color-mix(in srgb, var(--primary) 16%, transparent);
      border-color: var(--primary);
    }
    main [data-drill-opt]:active:not(:disabled),
    main [data-mir-opt]:active:not(:disabled),
    main [data-place]:active:not(:disabled),
    main [data-unplace]:active:not(:disabled) {
      transform: translateY(1px);
      box-shadow: 0 1px 0 var(--m3-tactile-rim);
    }
    main button.bg-\\[var\\(--primary\\)\\]:not(.studio-card-action):not([data-mc]) {
      border-radius: 9999px;
      border: 1px solid color-mix(in srgb, var(--primary) 70%, var(--glass-rim));
      background-color: color-mix(in srgb, var(--primary) 90%, transparent);
      background-image:
        radial-gradient(circle at 22% 0%, rgba(255, 255, 255, 0.28) 0%, transparent 56%),
        linear-gradient(135deg, var(--primary) 0%, color-mix(in srgb, var(--primary) 78%, var(--chart-1)) 100%);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.36), 0 2px 0 var(--m3-tactile-rim), 0 6px 16px color-mix(in srgb, var(--primary) 24%, transparent);
      transition: transform 0.14s ease, box-shadow 0.14s ease, opacity 0.14s ease;
    }
    main button.bg-\\[var\\(--primary\\)\\]:not(.studio-card-action):not([data-mc]):hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), 0 3px 0 var(--m3-tactile-rim), 0 10px 22px color-mix(in srgb, var(--primary) 30%, transparent);
    }
    main button.bg-\\[var\\(--primary\\)\\]:not(.studio-card-action):not([data-mc]):active:not(:disabled) {
      transform: translateY(1px);
      box-shadow: 0 1px 0 var(--m3-tactile-rim);
    }

    /* Interactive spotlight stage with triple radial Liquid Glass glow */
    .studio-spotlight {
      position: relative;
      overflow: hidden;
      background-color: color-mix(in srgb, var(--secondary) 66%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 6% 10%, color-mix(in srgb, var(--primary) 22%, transparent) 0%, transparent 54%),
        radial-gradient(circle at 95% 16%, color-mix(in srgb, var(--tertiary) 20%, transparent) 0%, color-mix(in srgb, var(--accent-gold) 14%, transparent) 38%, transparent 64%),
        radial-gradient(circle at 52% 102%, color-mix(in srgb, var(--chart-5) 17%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(16px) saturate(165%);
      backdrop-filter: blur(16px) saturate(165%);
      border: 1px solid var(--glass-stroke);
      border-radius: 1.35rem;
      box-shadow: inset 0 1.5px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
    }

    /* Editorial German hero & interactive blank/filled capsules */
    .studio-de-hero {
      font-family: var(--font-display);
      font-size: clamp(1.3rem, 2.55vw, 1.88rem);
      font-weight: 700;
      line-height: 1.42;
      letter-spacing: -0.015em;
      color: var(--foreground);
    }
    .studio-de-head {
      font-family: var(--font-display);
      font-weight: 700;
      letter-spacing: -0.015em;
    }
    .studio-ref-divider {
      height: 1px;
      background: linear-gradient(90deg, transparent 0%, var(--border) 16%, var(--border) 84%, transparent 100%);
      margin: 0.35rem 0;
    }
    .studio-blank-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 4.1rem;
      padding: 0.04rem 0.65rem;
      margin: 0 0.14rem;
      border-radius: 9999px;
      border: 1.5px dashed var(--primary);
      background: color-mix(in srgb, var(--primary-container) 78%, var(--glass-pill));
      color: var(--primary);
      font-family: var(--font-sans);
      font-size: 0.8em;
      font-weight: 700;
      vertical-align: baseline;
      animation: blankBreathe 2.6s ease-in-out infinite;
    }
    .studio-filled-pill {
      display: inline-block;
      padding: 0.02rem 0.56rem;
      border-radius: 9999px;
      background: var(--success-container);
      border: 1px solid color-mix(in srgb, var(--success) 56%, transparent);
      color: var(--success);
      animation: springPop 0.28s var(--ease-spring);
    }
    .studio-prosody-sep {
      color: var(--tertiary);
      opacity: 0.72;
      font-family: var(--font-sans);
      font-weight: 600;
      margin: 0 0.12rem;
    }

    /* Unified drill metadata header + physical keycaps */
    .studio-drill-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--card-border);
    }
    .studio-drill-solved { animation: successPulse 0.55s var(--ease-spring); }
    .studio-shake { animation: softShake 0.34s ease; }
    .studio-kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.55rem;
      height: 1.55rem;
      flex: 0 0 1.55rem;
      border-radius: 0.48rem;
      background: var(--secondary);
      border: 1px solid var(--border);
      box-shadow: 0 1.5px 0 var(--m3-tactile-rim), inset 0 1px 0 var(--glass-rim);
      font-family: var(--font-sans);
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--muted-foreground);
      margin-right: 0.58rem;
    }
    .studio-kbd.is-right {
      background: var(--success);
      border-color: var(--success);
      color: #ffffff;
      box-shadow: 0 1.5px 0 color-mix(in srgb, var(--success) 50%, #000);
    }
    html[data-theme="dark"] .studio-kbd.is-right { color: #052212; }
    .studio-kbd.is-wrong {
      background: var(--error);
      border-color: var(--error);
      color: #ffffff;
    }
    .studio-shortcut-hint {
      display: none;
      text-align: center;
      font-size: 0.7rem;
      color: var(--muted-foreground);
      padding-top: 0.15rem;
    }
    @media (min-width: 768px) {
      .studio-shortcut-hint { display: block; }
    }

    /* Shadowing 18-track visual selector */
    .studio-track-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.32rem;
      padding: 0.55rem 0.65rem;
      border-radius: 1rem;
      background: var(--glass-pill);
      border: 1px solid var(--glass-stroke);
      box-shadow: inset 0 1px 0 var(--glass-rim);
    }
    .studio-track-dot {
      min-width: 1.9rem;
      height: 1.9rem;
      padding: 0 0.32rem;
      border-radius: 9999px;
      border: 1px solid var(--glass-stroke);
      background: var(--card);
      color: var(--muted-foreground);
      font-size: 0.68rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.14s var(--ease-spring), background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .studio-track-dot:hover { transform: translateY(-1px); border-color: var(--primary); color: var(--foreground); }
    .studio-track-dot.is-done {
      background: var(--success-container);
      border-color: color-mix(in srgb, var(--success) 55%, transparent);
      color: var(--success);
    }
    .studio-track-dot.is-current {
      background: var(--tertiary);
      border-color: var(--tertiary);
      color: #ffffff;
      box-shadow: 0 4px 12px color-mix(in srgb, var(--tertiary) 32%, transparent);
      transform: scale(1.06);
    }
    html[data-theme="dark"] .studio-track-dot.is-current { color: #1b0905; }

    /* 90s-Monolog SVG countdown ring */
    .studio-timer-ring-wrap {
      position: relative;
      width: 4.85rem;
      height: 4.85rem;
      flex: 0 0 4.85rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .studio-timer-ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
    .studio-timer-ring-bg { fill: var(--glass-pill); stroke: var(--secondary-high); stroke-width: 5; }
    .studio-timer-ring-arc {
      fill: none;
      stroke: var(--primary);
      stroke-width: 5;
      stroke-linecap: round;
      stroke-dasharray: 201.06;
      stroke-dashoffset: 0;
      transition: stroke-dashoffset 0.85s linear, stroke 0.25s ease;
    }
    .studio-timer-ring-label {
      position: absolute;
      inset: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-display);
      font-size: 1.08rem;
      font-weight: 700;
      color: var(--foreground);
    }

    /* Vitrina summary & metallic tiers */
    .studio-vitrina-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 0.45rem;
      padding-top: 0.35rem;
    }
    .studio-vitrina-stat {
      padding: 0.5rem 0.65rem;
      border-radius: 0.9rem;
      background: var(--glass-pill);
      border: 1px solid var(--glass-stroke);
      box-shadow: inset 0 1px 0 var(--glass-rim);
      text-align: center;
    }
    .studio-vitrina-val { font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; color: var(--foreground); line-height: 1.2; }
    .studio-vitrina-lbl { font-size: 0.66rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted-foreground); margin-top: 0.1rem; }
    .studio-tier-pill {
      display: inline-flex;
      align-items: center;
      padding: 0.1rem 0.48rem;
      border-radius: 9999px;
      font-size: 0.64rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      background: var(--secondary);
      color: var(--muted-foreground);
      border: 1px solid var(--glass-stroke);
    }
    .studio-badge-card[data-tier="bronze"].is-unlocked {
      background-image:
        radial-gradient(circle at 8% 8%, color-mix(in srgb, #b87333 24%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 94%, color-mix(in srgb, var(--accent-gold) 18%, transparent) 0%, transparent 58%);
      border-color: color-mix(in srgb, #b87333 58%, var(--glass-stroke));
    }
    .studio-badge-card[data-tier="silver"].is-unlocked {
      background-image:
        radial-gradient(circle at 8% 8%, color-mix(in srgb, #8b9bb4 28%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 94%, color-mix(in srgb, var(--chart-1) 16%, transparent) 0%, transparent 58%);
      border-color: color-mix(in srgb, #8b9bb4 62%, var(--glass-stroke));
    }
    .studio-badge-card[data-tier="gold"].is-unlocked {
      background-image:
        radial-gradient(circle at 8% 8%, color-mix(in srgb, var(--accent-gold) 28%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 94%, color-mix(in srgb, var(--tertiary) 16%, transparent) 0%, transparent 58%);
      border-color: color-mix(in srgb, var(--accent-gold) 68%, var(--glass-stroke));
    }
    .studio-badge-card[data-tier="platinum"].is-unlocked {
      background-image:
        radial-gradient(circle at 8% 8%, color-mix(in srgb, var(--chart-5) 28%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 94%, color-mix(in srgb, var(--primary) 22%, transparent) 0%, transparent 58%);
      border-color: color-mix(in srgb, var(--chart-5) 68%, var(--glass-stroke));
    }
    .studio-badge-track {
      width: 100%;
      height: 4px;
      border-radius: 9999px;
      background: var(--secondary-high);
      overflow: hidden;
      margin-top: 0.25rem;
    }
    .studio-badge-fill {
      height: 100%;
      border-radius: 9999px;
      background: linear-gradient(90deg, var(--primary) 0%, var(--accent-gold) 100%);
      transition: width 0.3s var(--ease-spring);
    }

    /* Centered porcelain pills */
    .studio-pill-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    .studio-porcelain-pill {
      min-height: 2.35rem;
      padding: 0.42rem 0.98rem;
      border-radius: 9999px;
      background: var(--glass-pill);
      -webkit-backdrop-filter: blur(12px) saturate(155%);
      backdrop-filter: blur(12px) saturate(155%);
      border: 1px solid var(--glass-stroke);
      color: var(--foreground);
      font-size: 0.8rem;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      cursor: pointer;
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 1.5px 0 var(--m3-tactile-rim), var(--m3-elev-1);
      transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .studio-porcelain-pill:hover:not(:disabled) {
      transform: translateY(-1px);
      border-color: color-mix(in srgb, var(--primary) 55%, var(--glass-stroke));
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 2.5px 0 var(--m3-tactile-rim), 0 6px 16px color-mix(in srgb, var(--primary) 16%, transparent);
    }
    .studio-porcelain-pill:active:not(:disabled) { transform: translateY(1px); box-shadow: 0 1px 0 var(--m3-tactile-rim); }
    .studio-porcelain-pill:disabled { opacity: 0.45; cursor: default; }
    .studio-porcelain-pill.is-active {
      background-color: color-mix(in srgb, var(--primary) 90%, transparent);
      background-image:
        radial-gradient(circle at 22% 0%, rgba(255, 255, 255, 0.26) 0%, transparent 56%),
        linear-gradient(135deg, var(--primary) 0%, color-mix(in srgb, var(--primary) 78%, var(--chart-1)) 100%);
      color: var(--primary-foreground);
      border-color: color-mix(in srgb, var(--primary) 72%, var(--glass-rim));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 5px 14px color-mix(in srgb, var(--primary) 24%, transparent);
    }
    .studio-porcelain-sm { min-height: 1.95rem; padding: 0.3rem 0.78rem; font-size: 0.74rem; }

    /* Circular porcelain audio button */
    .studio-audio-btn {
      width: 2.1rem;
      height: 2.1rem;
      flex: 0 0 2.1rem;
      border-radius: 9999px;
      background: var(--glass-pill);
      -webkit-backdrop-filter: blur(12px) saturate(155%);
      backdrop-filter: blur(12px) saturate(155%);
      border: 1px solid var(--glass-stroke);
      color: var(--foreground);
      font-size: 0.84rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      cursor: pointer;
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 1.5px 0 var(--m3-tactile-rim), var(--m3-elev-1);
      transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
    }
    .studio-audio-btn:hover { transform: translateY(-1px); border-color: var(--primary); box-shadow: inset 0 1px 0 var(--glass-rim), 0 6px 14px color-mix(in srgb, var(--primary) 18%, transparent); }
    .studio-audio-btn:active { transform: translateY(1px); }

    /* Reference / flashcard & color-coded case cards */
    .studio-ref-card {
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 6% 0%, color-mix(in srgb, var(--primary) 9%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 96% 100%, color-mix(in srgb, var(--accent-gold) 9%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(14px) saturate(150%);
      backdrop-filter: blur(14px) saturate(150%);
      border: 1px solid var(--glass-stroke);
      border-radius: 1.15rem;
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
    }
    .studio-kasus-card {
      background-color: var(--glass-bg);
      -webkit-backdrop-filter: blur(16px) saturate(165%);
      backdrop-filter: blur(16px) saturate(165%);
      border: 1px solid var(--glass-stroke);
      border-radius: 1.2rem;
      box-shadow: inset 0 1px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-1);
    }
    .studio-kasus-card[data-case="0"] {
      background-image:
        radial-gradient(circle at 8% 12%, color-mix(in srgb, var(--chart-1) 20%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--chart-3) 14%, transparent) 0%, transparent 56%);
      border-color: color-mix(in srgb, var(--chart-1) 28%, var(--glass-stroke));
    }
    .studio-kasus-card[data-case="1"] {
      background-image:
        radial-gradient(circle at 8% 12%, color-mix(in srgb, var(--chart-2) 20%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--tertiary) 14%, transparent) 0%, transparent 56%);
      border-color: color-mix(in srgb, var(--chart-2) 28%, var(--glass-stroke));
    }
    .studio-kasus-card[data-case="2"] {
      background-image:
        radial-gradient(circle at 8% 12%, color-mix(in srgb, var(--chart-3) 20%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--chart-1) 14%, transparent) 0%, transparent 56%);
      border-color: color-mix(in srgb, var(--chart-3) 28%, var(--glass-stroke));
    }
    .studio-kasus-card[data-case="3"] {
      background-image:
        radial-gradient(circle at 8% 12%, color-mix(in srgb, var(--chart-4) 22%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--chart-5) 14%, transparent) 0%, transparent 56%);
      border-color: color-mix(in srgb, var(--chart-4) 28%, var(--glass-stroke));
    }
    .studio-badge-card {
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 12% 0%, color-mix(in srgb, var(--chart-5) 10%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 92% 100%, color-mix(in srgb, var(--accent-gold) 10%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(14px) saturate(155%);
      backdrop-filter: blur(14px) saturate(155%);
      border: 1.5px solid var(--glass-stroke);
      border-radius: 1.25rem;
      box-shadow: inset 0 1px 0 var(--glass-rim), var(--m3-elev-1);
    }
    .studio-badge-card.is-unlocked {
      background-color: color-mix(in srgb, var(--success-container) 74%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 8% 6%, color-mix(in srgb, var(--success) 20%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 92% 94%, color-mix(in srgb, var(--accent-gold) 18%, transparent) 0%, transparent 56%);
      border-color: color-mix(in srgb, var(--success) 68%, var(--glass-stroke));
    }

    /* Callouts & drill options */
    .studio-opt-btn {
      width: 100%;
      padding: 0.78rem 1rem;
      border-radius: 1rem;
      border: 1.5px solid var(--glass-stroke);
      background: var(--glass-pill);
      color: var(--foreground);
      font-size: 0.9rem;
      font-weight: 700;
      text-align: left;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      cursor: pointer;
    }
    .studio-opt-btn:disabled { cursor: default; }
    .studio-callout-otto {
      background-color: color-mix(in srgb, var(--accent-gold-bg) 78%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 6% 12%, color-mix(in srgb, var(--accent-gold) 22%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 94% 88%, color-mix(in srgb, var(--tertiary) 14%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      backdrop-filter: blur(14px) saturate(160%);
      border: 1.5px solid color-mix(in srgb, var(--accent-gold) 58%, var(--glass-stroke));
      border-radius: 1.25rem;
      box-shadow: inset 0 1px 0 var(--glass-rim);
    }
    .studio-callout-success {
      background-color: color-mix(in srgb, var(--success-container) 78%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 6% 12%, color-mix(in srgb, var(--success) 20%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 94% 88%, color-mix(in srgb, var(--chart-1) 12%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      backdrop-filter: blur(14px) saturate(160%);
      border: 1.5px solid color-mix(in srgb, var(--success) 58%, var(--glass-stroke));
      border-radius: 1.25rem;
      box-shadow: inset 0 1px 0 var(--glass-rim);
    }
    .studio-callout-info {
      background-color: color-mix(in srgb, var(--primary-container) 78%, var(--glass-bg));
      background-image:
        radial-gradient(circle at 6% 12%, color-mix(in srgb, var(--primary) 18%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 94% 88%, color-mix(in srgb, var(--chart-5) 14%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      backdrop-filter: blur(14px) saturate(160%);
      border: 1.5px solid color-mix(in srgb, var(--primary) 52%, var(--glass-stroke));
      border-radius: 1.25rem;
      color: var(--on-primary-container);
      box-shadow: inset 0 1px 0 var(--glass-rim);
    }
    .studio-perle-card {
      position: relative;
      overflow: hidden;
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 8% 0%, color-mix(in srgb, var(--accent-gold) 22%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 94% 100%, color-mix(in srgb, var(--chart-5) 16%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      backdrop-filter: blur(24px) saturate(180%);
      border: 1.5px solid color-mix(in srgb, var(--accent-gold) 62%, var(--glass-stroke));
      border-radius: 1.35rem;
      box-shadow: inset 0 1.5px 0 var(--glass-rim), var(--m3-elev-3);
    }
    .studio-otto-meme-card {
      position: relative;
      overflow: hidden;
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 10% 6%, color-mix(in srgb, var(--primary) 24%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 92% 14%, color-mix(in srgb, var(--tertiary) 22%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 54% 102%, color-mix(in srgb, var(--accent-gold) 20%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(26px) saturate(185%);
      backdrop-filter: blur(26px) saturate(185%);
      border: 1.5px solid color-mix(in srgb, var(--primary) 42%, var(--glass-stroke));
      border-radius: 1.45rem;
      box-shadow: inset 0 1.5px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-3);
    }
    .studio-pill-accent {
      background: var(--tertiary);
      color: #ffffff;
    }
    html[data-theme="dark"] .studio-pill-accent { color: #1b0905; }
    .studio-rank-track {
      width: 100%;
      height: 0.65rem;
      border-radius: 9999px;
      background: var(--secondary-high);
      overflow: hidden;
    }

    /* === KARTEN (ANKI SRS · LIQUID GLASS 3D FLIP) === */
    .studio-anki-subnav { display: flex; justify-content: center; }
    .studio-anki-stats {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.5rem;
    }
    @media (min-width: 640px) {
      .studio-anki-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    .studio-anki-scene { perspective: 1200px; width: 100%; }
    .studio-anki-card {
      position: relative;
      width: 100%;
      min-height: 19.5rem;
      transform-style: preserve-3d;
      -webkit-transform-style: preserve-3d;
      transition: transform 0.56s var(--ease-spring);
      cursor: pointer;
    }
    .studio-anki-card.is-flipped { transform: rotateY(180deg); }
    .studio-anki-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-radius: 1.65rem;
      padding: 1.45rem 1.5rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 0.9rem;
      overflow: hidden;
      border: 1px solid var(--glass-stroke);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      backdrop-filter: blur(24px) saturate(180%);
      box-shadow: inset 0 1.5px 0 var(--glass-rim), inset 0 -1px 0 var(--glass-rim-soft), var(--m3-elev-2);
    }
    .studio-anki-front {
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 8% 10%, color-mix(in srgb, var(--chart-5) 20%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 92% 16%, color-mix(in srgb, var(--primary) 18%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 50% 100%, color-mix(in srgb, var(--accent-gold) 14%, transparent) 0%, transparent 58%);
    }
    .studio-anki-back {
      transform: rotateY(180deg);
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 10% 8%, color-mix(in srgb, var(--success) 22%, transparent) 0%, transparent 56%),
        radial-gradient(circle at 92% 90%, color-mix(in srgb, var(--accent-gold) 20%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 88% 10%, color-mix(in srgb, var(--chart-1) 14%, transparent) 0%, transparent 54%);
    }
    .studio-anki-ratings {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.55rem;
    }
    @media (min-width: 640px) {
      .studio-anki-ratings { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    .studio-rate-btn {
      padding: 0.72rem 0.65rem;
      border-radius: 1.05rem;
      border: 1.5px solid var(--glass-stroke);
      background: var(--glass-pill);
      -webkit-backdrop-filter: blur(14px) saturate(160%);
      backdrop-filter: blur(14px) saturate(160%);
      color: var(--foreground);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.16rem;
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 2px 0 var(--m3-tactile-rim), var(--m3-elev-1);
      transition: transform 0.14s var(--ease-spring), box-shadow 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
    }
    .studio-rate-btn:hover { transform: translateY(-2px); box-shadow: inset 0 1px 0 var(--glass-rim), 0 4px 0 var(--m3-tactile-rim), var(--m3-elev-2); }
    .studio-rate-btn:active { transform: translateY(1px); box-shadow: 0 1px 0 var(--m3-tactile-rim); }
    .studio-rate-btn[data-grade="again"] { background: color-mix(in srgb, var(--error-container) 78%, var(--glass-pill)); border-color: color-mix(in srgb, var(--error) 46%, var(--glass-stroke)); }
    .studio-rate-btn[data-grade="again"] .studio-rate-title { color: var(--error); }
    .studio-rate-btn[data-grade="hard"] { background: color-mix(in srgb, var(--accent-gold-bg) 78%, var(--glass-pill)); border-color: color-mix(in srgb, var(--accent-gold) 46%, var(--glass-stroke)); }
    .studio-rate-btn[data-grade="hard"] .studio-rate-title { color: var(--accent-gold); }
    .studio-rate-btn[data-grade="good"] { background: color-mix(in srgb, var(--success-container) 78%, var(--glass-pill)); border-color: color-mix(in srgb, var(--success) 48%, var(--glass-stroke)); }
    .studio-rate-btn[data-grade="good"] .studio-rate-title { color: var(--success); }
    .studio-rate-btn[data-grade="easy"] { background: color-mix(in srgb, var(--indigo-tint) 82%, var(--glass-pill)); border-color: color-mix(in srgb, var(--chart-5) 48%, var(--glass-stroke)); }
    .studio-rate-btn[data-grade="easy"] .studio-rate-title { color: var(--indigo-ink); }
    .studio-rate-title { font-size: 0.84rem; font-weight: 800; }
    .studio-rate-int { font-size: 0.7rem; font-weight: 600; color: var(--muted-foreground); font-variant-numeric: tabular-nums; }
    .studio-input,
    .studio-select {
      width: 100%;
      font: inherit;
      font-size: 0.84rem;
      color: var(--foreground);
      background: var(--glass-pill);
      border: 1px solid var(--glass-stroke);
      border-radius: 0.95rem;
      padding: 0.62rem 0.85rem;
      box-shadow: inset 0 1px 0 var(--glass-rim);
      outline: none;
      transition: border-color 0.14s ease, box-shadow 0.14s ease;
    }
    .studio-input:focus,
    .studio-select:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 20%, transparent);
    }
    .studio-save-btn {
      width: 2.1rem;
      height: 2.1rem;
      flex: 0 0 2.1rem;
      border-radius: 9999px;
      background: var(--glass-pill);
      -webkit-backdrop-filter: blur(12px) saturate(155%);
      backdrop-filter: blur(12px) saturate(155%);
      border: 1px solid var(--glass-stroke);
      color: var(--foreground);
      font-size: 0.8rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      cursor: pointer;
      box-shadow: inset 0 1px 0 var(--glass-rim), 0 1.5px 0 var(--m3-tactile-rim), var(--m3-elev-1);
      transition: transform 0.14s ease, border-color 0.14s ease, background-color 0.14s ease, color 0.14s ease;
    }
    .studio-save-btn:hover { transform: translateY(-1px); border-color: var(--chart-5); }
    .studio-save-btn.is-saved {
      background: var(--success-container);
      border-color: color-mix(in srgb, var(--success) 58%, transparent);
      color: var(--success);
    }
    .studio-porcelain-pill.is-saved {
      background: var(--success-container);
      border-color: color-mix(in srgb, var(--success) 58%, transparent);
      color: var(--success);
    }
    .studio-sel-wrap { pointer-events: none; }
    .studio-sel-chip {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.56rem 1.05rem;
      border-radius: 9999px;
      background-color: var(--glass-bg);
      background-image:
        radial-gradient(circle at 12% 0%, color-mix(in srgb, var(--chart-5) 26%, transparent) 0%, transparent 58%),
        radial-gradient(circle at 92% 100%, color-mix(in srgb, var(--primary) 22%, transparent) 0%, transparent 58%);
      -webkit-backdrop-filter: blur(24px) saturate(185%);
      backdrop-filter: blur(24px) saturate(185%);
      border: 1.5px solid color-mix(in srgb, var(--chart-5) 58%, var(--glass-stroke));
      color: var(--foreground);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      box-shadow: inset 0 1px 0 var(--glass-rim), var(--m3-elev-3);
      transition: transform 0.14s var(--ease-spring);
    }
    .studio-sel-chip:hover { transform: translateY(-2px); }
    .studio-anki-source {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.16rem 0.55rem;
      border-radius: 9999px;
      font-size: 0.67rem;
      font-weight: 700;
      background: var(--glass-pill);
      border: 1px solid var(--glass-stroke);
      color: var(--muted-foreground);
    }
    .studio-anki-list-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.65rem;
    }
    .studio-anki-empty-icon { display: inline-flex; justify-content: center; }
    .studio-anki-label { display: block; font-size: 0.72rem; font-weight: 700; color: var(--muted-foreground); margin-bottom: 0.28rem; }
    @media (prefers-reduced-motion: reduce) {
      .studio-anki-card { transition: none !important; }
    }`;

const sharedAnimCss = `    .tab-strip::-webkit-scrollbar { height: 4px; }
    .tab-strip::-webkit-scrollbar-thumb { background: var(--border); border-radius: 9999px; }
    @keyframes popIn { 0% { transform: scale(0.96); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
    @keyframes springPop { 0% { transform: scale(0.88); opacity: 0; } 70% { transform: scale(1.04); } 100% { transform: scale(1); opacity: 1; } }
    @keyframes ottoBob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.5px); } }
    @keyframes ottoBlink { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }
    @keyframes atelierDrift { 0% { transform: translate3d(-1.5%, -1%, 0) scale(1); } 100% { transform: translate3d(1.5%, 1.2%, 0) scale(1.04); } }
    @keyframes blankBreathe { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--primary) 16%, transparent); } 50% { box-shadow: 0 0 0 5px color-mix(in srgb, var(--primary) 8%, transparent); } }
    @keyframes successPulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--success) 32%, transparent); } 100% { box-shadow: 0 0 0 14px transparent; } }
    @keyframes softShake { 0%, 100% { transform: translateX(0); } 22% { transform: translateX(-4px); } 52% { transform: translateX(4px); } 78% { transform: translateX(-2px); } }
    .anim-pop { animation: popIn 0.22s var(--ease-spring); }
    .otto-bob { animation: ottoBob 3s ease-in-out infinite; cursor: pointer; }
    .otto-eye { transform-box: fill-box; transform-origin: center; animation: ottoBlink 4.6s infinite; }
    @media (prefers-reduced-motion: reduce) {
      body::before, .otto-bob, .otto-eye, .studio-blank-pill, .anim-pop, .studio-drill-solved, .studio-shake, .studio-filled-pill { animation: none !important; }
    }`;

// 2. Portable Zero-CDN Static CSS HTML (GitHub Pages)
const portableEngine = engine
  .replace('__AUDIO_BASE__', 'audio/')
  .replace('__AUDIO_KEYS_JSON__', audioKeysJson);
const portableScript = [dataModules, dataAdvanced, dataFundamente, portableEngine].join('\n\n');

const UTILS = {
  'hidden': '.hidden { display: none !important; }',
  'block': '.block { display: block; }',
  'inline-flex': '.inline-flex { display: inline-flex; }',
  'flex': '.flex { display: flex; }',
  'grid': '.grid { display: grid; }',
  'flex-col': '.flex-col { flex-direction: column; }',
  'flex-wrap': '.flex-wrap { flex-wrap: wrap; }',
  'items-center': '.items-center { align-items: center; }',
  'items-start': '.items-start { align-items: flex-start; }',
  'justify-between': '.justify-between { justify-content: space-between; }',
  'justify-center': '.justify-center { justify-content: center; }',
  'flex-1': '.flex-1 { flex: 1 1 0%; }',
  'shrink-0': '.shrink-0 { flex-shrink: 0; }',
  'min-w-0': '.min-w-0 { min-width: 0; }',
  'min-h-16': '.min-h-16 { min-height: 4rem; }',
  'w-full': '.w-full { width: 100%; }',
  'w-2': '.w-2 { width: 0.5rem; }',
  'w-px': '.w-px { width: 1px; }',
  'h-2': '.h-2 { height: 0.5rem; }',
  'h-2.5': '.h-2\\.5 { height: 0.625rem; }',
  'h-6': '.h-6 { height: 1.5rem; }',
  'h-full': '.h-full { height: 100%; }',
  'max-w-5xl': '.max-w-5xl { max-width: 64rem; }',
  'max-w-sm': '.max-w-sm { max-width: 24rem; }',
  'mx-auto': '.mx-auto { margin-left: auto; margin-right: auto; }',
  'm-0': '.m-0 { margin: 0; }',
  'mt-1': '.mt-1 { margin-top: 0.25rem; }',
  'mr-1': '.mr-1 { margin-right: 0.25rem; }',
  'mr-1.5': '.mr-1\\.5 { margin-right: 0.375rem; }',
  'p-0': '.p-0 { padding: 0; }',
  'p-1.5': '.p-1\\.5 { padding: 0.375rem; }',
  'p-2.5': '.p-2\\.5 { padding: 0.625rem; }',
  'p-3': '.p-3 { padding: 0.75rem; }',
  'p-3.5': '.p-3\\.5 { padding: 0.875rem; }',
  'p-4': '.p-4 { padding: 1rem; }',
  'p-5': '.p-5 { padding: 1.25rem; }',
  'px-1.5': '.px-1\\.5 { padding-left: 0.375rem; padding-right: 0.375rem; }',
  'px-2': '.px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }',
  'px-2.5': '.px-2\\.5 { padding-left: 0.625rem; padding-right: 0.625rem; }',
  'px-3': '.px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }',
  'px-3.5': '.px-3\\.5 { padding-left: 0.875rem; padding-right: 0.875rem; }',
  'px-4': '.px-4 { padding-left: 1rem; padding-right: 1rem; }',
  'px-5': '.px-5 { padding-left: 1.25rem; padding-right: 1.25rem; }',
  'py-0.5': '.py-0\\.5 { padding-top: 0.125rem; padding-bottom: 0.125rem; }',
  'py-1': '.py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }',
  'py-1.5': '.py-1\\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }',
  'py-2': '.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }',
  'py-2.5': '.py-2\\.5 { padding-top: 0.625rem; padding-bottom: 0.625rem; }',
  'py-3': '.py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }',
  'py-4': '.py-4 { padding-top: 1rem; padding-bottom: 1rem; }',
  'pt-1': '.pt-1 { padding-top: 0.25rem; }',
  'pt-2': '.pt-2 { padding-top: 0.5rem; }',
  'pb-0.5': '.pb-0\\.5 { padding-bottom: 0.125rem; }',
  'gap-1': '.gap-1 { gap: 0.25rem; }',
  'gap-1.5': '.gap-1\\.5 { gap: 0.375rem; }',
  'gap-2': '.gap-2 { gap: 0.5rem; }',
  'gap-2.5': '.gap-2\\.5 { gap: 0.625rem; }',
  'gap-3': '.gap-3 { gap: 0.75rem; }',
  'gap-4': '.gap-4 { gap: 1rem; }',
  'space-y-0.5': '.space-y-0\\.5 > * + * { margin-top: 0.125rem; }',
  'space-y-1': '.space-y-1 > * + * { margin-top: 0.25rem; }',
  'space-y-1.5': '.space-y-1\\.5 > * + * { margin-top: 0.375rem; }',
  'space-y-2': '.space-y-2 > * + * { margin-top: 0.5rem; }',
  'space-y-2.5': '.space-y-2\\.5 > * + * { margin-top: 0.625rem; }',
  'space-y-3': '.space-y-3 > * + * { margin-top: 0.75rem; }',
  'space-y-4': '.space-y-4 > * + * { margin-top: 1rem; }',
  'grid-cols-1': '.grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }',
  'text-xs': '.text-xs { font-size: 0.75rem; line-height: 1rem; }',
  'text-sm': '.text-sm { font-size: 0.875rem; line-height: 1.25rem; }',
  'text-base': '.text-base { font-size: 1rem; line-height: 1.5rem; }',
  'text-lg': '.text-lg { font-size: 1.125rem; line-height: 1.75rem; }',
  'text-left': '.text-left { text-align: left; }',
  'text-center': '.text-center { text-align: center; }',
  'font-medium': '.font-medium { font-weight: 500; }',
  'font-semibold': '.font-semibold { font-weight: 600; }',
  'font-bold': '.font-bold { font-weight: 700; }',
  'tracking-tight': '.tracking-tight { letter-spacing: -0.025em; }',
  'tracking-wider': '.tracking-wider { letter-spacing: 0.05em; }',
  'uppercase': '.uppercase { text-transform: uppercase; }',
  'leading-snug': '.leading-snug { line-height: 1.375; }',
  'leading-relaxed': '.leading-relaxed { line-height: 1.625; }',
  'tabular-nums': '.tabular-nums { font-variant-numeric: tabular-nums; }',
  'antialiased': '.antialiased { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }',
  'whitespace-nowrap': '.whitespace-nowrap { white-space: nowrap; }',
  'overflow-hidden': '.overflow-hidden { overflow: hidden; }',
  'overflow-x-auto': '.overflow-x-auto { overflow-x: auto; }',
  'rounded-md': '.rounded-md { border-radius: 0.375rem; }',
  'rounded-lg': '.rounded-lg { border-radius: 0.5rem; }',
  'rounded-xl': '.rounded-xl { border-radius: 0.75rem; }',
  'rounded-2xl': '.rounded-2xl { border-radius: 1rem; }',
  'rounded-full': '.rounded-full { border-radius: 9999px; }',
  'border': '.border { border-width: 1px; border-style: solid; }',
  'border-2': '.border-2 { border-width: 2px; border-style: solid; }',
  'border-t': '.border-t { border-top-width: 1px; border-top-style: solid; }',
  'border-dashed': '.border-dashed { border-style: dashed; }',
  'border-transparent': '.border-transparent { border-color: transparent; }',
  'border-[var(--border)]': '.border-\\[var\\(--border\\)\\] { border-color: var(--border); }',
  'border-[var(--primary)]': '.border-\\[var\\(--primary\\)\\] { border-color: var(--primary); }',
  'bg-transparent': '.bg-transparent { background-color: transparent; }',
  'bg-[var(--background)]': '.bg-\\[var\\(--background\\)\\] { background-color: var(--background); }',
  'bg-[var(--card)]': '.bg-\\[var\\(--card\\)\\] { background-color: var(--card); }',
  'bg-[var(--secondary)]': '.bg-\\[var\\(--secondary\\)\\] { background-color: var(--secondary); }',
  'bg-[var(--primary)]': '.bg-\\[var\\(--primary\\)\\] { background-color: var(--primary); }',
  'bg-[var(--border)]': '.bg-\\[var\\(--border\\)\\] { background-color: var(--border); }',
  'text-[var(--foreground)]': '.text-\\[var\\(--foreground\\)\\] { color: var(--foreground); }',
  'text-[var(--muted-foreground)]': '.text-\\[var\\(--muted-foreground\\)\\] { color: var(--muted-foreground); }',
  'text-[var(--primary)]': '.text-\\[var\\(--primary\\)\\] { color: var(--primary); }',
  'text-[var(--primary-foreground)]': '.text-\\[var\\(--primary-foreground\\)\\] { color: var(--primary-foreground); }',
  'shadow-sm': '.shadow-sm { box-shadow: var(--m3-elev-1); }',
  'shadow-lg': '.shadow-lg { box-shadow: var(--m3-elev-3); }',
  'opacity-40': '.opacity-40 { opacity: 0.4; }',
  'opacity-70': '.opacity-70 { opacity: 0.7; }',
  'cursor-pointer': '.cursor-pointer { cursor: pointer; }',
  'disabled:opacity-40': '.disabled\\:opacity-40:disabled { opacity: 0.4; }',
  'disabled:cursor-default': '.disabled\\:cursor-default:disabled { cursor: default; }',
  'transition': '.transition { transition: all 0.16s ease; }',
  'fixed': '.fixed { position: fixed; }',
  'bottom-4': '.bottom-4 { bottom: 1rem; }',
  'right-4': '.right-4 { right: 1rem; }',
  'left-4': '.left-4 { left: 1rem; }',
  'z-50': '.z-50 { z-index: 50; }',
  'sm:px-6': '@media (min-width: 640px) { .sm\\:px-6 { padding-left: 1.5rem; padding-right: 1.5rem; } }',
  'sm:py-6': '@media (min-width: 640px) { .sm\\:py-6 { padding-top: 1.5rem; padding-bottom: 1.5rem; } }',
  'sm:p-5': '@media (min-width: 640px) { .sm\\:p-5 { padding: 1.25rem; } }',
  'sm:p-6': '@media (min-width: 640px) { .sm\\:p-6 { padding: 1.5rem; } }',
  'sm:text-sm': '@media (min-width: 640px) { .sm\\:text-sm { font-size: 0.875rem; line-height: 1.25rem; } }',
  'sm:text-base': '@media (min-width: 640px) { .sm\\:text-base { font-size: 1rem; line-height: 1.5rem; } }',
  'sm:text-xl': '@media (min-width: 640px) { .sm\\:text-xl { font-size: 1.25rem; line-height: 1.75rem; } }',
  'sm:text-2xl': '@media (min-width: 640px) { .sm\\:text-2xl { font-size: 1.5rem; line-height: 2rem; } }',
  'sm:grid-cols-2': '@media (min-width: 640px) { .sm\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
  'sm:left-auto': '@media (min-width: 640px) { .sm\\:left-auto { left: auto; } }',
  'sm:right-auto': '@media (min-width: 640px) { .sm\\:right-auto { right: auto; } }',
  'md:grid-cols-2': '@media (min-width: 768px) { .md\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
  'md:grid-cols-3': '@media (min-width: 768px) { .md\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }',
  'lg:grid-cols-3': '@media (min-width: 1024px) { .lg\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }'
};

// Strict static + dynamic CSS class audit over both body HTML and JS templates
const customCss = atelierCss + '\n' + sharedAnimCss;
const definedCustomClasses = new Set();
for (const cm of customCss.matchAll(/\.([a-zA-Z][a-zA-Z0-9_-]*)/g)) {
  definedCustomClasses.add(cm[1]);
}

function extractClassesFromAttr(attrValue) {
  const found = [];
  const dynamicChunks = [];
  const stripped = attrValue.replace(/\$\{([^}]*)\}/g, (_, expr) => {
    dynamicChunks.push(expr);
    return ' ';
  });
  for (const cls of stripped.split(/\s+/).filter(Boolean)) {
    found.push(cls);
  }
  for (const expr of dynamicChunks) {
    // Only extract class string literals from ternary result branches (after ? or :),
    // skipping comparison operands like `state.ankiTab === 'study'`.
    const sanitized = expr.replace(/(?:===|!==|==|!=)\s*['"][^'"]*['"]/g, '');
    for (const sm of sanitized.matchAll(/['"]([^'"]*)['"]/g)) {
      for (const cls of sm[1].split(/\s+/).filter(Boolean)) {
        found.push(cls);
      }
    }
  }
  return found;
}

const scanSource = bodyHtml + '\n' + portableScript;
const missing = new Set();
const usedCss = [];
const seenClasses = new Set();
for (const m of scanSource.matchAll(/class="([^"]+)"/g)) {
  for (const cls of extractClassesFromAttr(m[1])) {
    if (seenClasses.has(cls)) continue;
    seenClasses.add(cls);
    if (UTILS[cls]) {
      usedCss.push('    ' + UTILS[cls]);
    } else if (!definedCustomClasses.has(cls)) {
      missing.add(cls);
    }
  }
}
if (missing.size > 0) {
  throw new Error('Unmapped CSS classes in Deutsch-Studio Pro: ' + [...missing].join(', '));
}

const portableHtml = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#f9f8f6" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Klang" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="apple-touch-icon" href="icons/apple-touch-icon.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png" />
  <title>Klang · B2 → C2</title>
  <style>
${baseThemeCss}
${usedCss.join('\n')}
${atelierCss}
${sharedAnimCss}
  </style>
</head>
${bodyHtml}
  <script>
${portableScript}
  </script>
</body>
</html>`;

fs.writeFileSync(PORTABLE, portableHtml);
console.log(`Built ${PORTABLE} with ${usedCss.length} utility CSS rules + ${definedCustomClasses.size} Atelier classes and ${manifest.length} audio keys.`);
