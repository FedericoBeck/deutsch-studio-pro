#!/usr/bin/env node
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = '/Users/federico/.gemini/antigravity/scratch/deutsch-studio-pro';
const ARTIFACT = '/Users/federico/.gemini/antigravity/brain/b5a3a755-4564-403b-a9ad-78d86f98f750/deutsch-studio-pro.html';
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
  '\nvar __EXP = { PARTIKEL_REF, PARTIKEL_SCENARIOS, PARTIKEL_TON_DUELL, FVG_BANK, KONNEKTOR_DRILLS, KONNEKTOR_MIXER, SYNTAX_DRILLS, SYNTAX_MIRROR, REKTION_BANK, SHADOWING_TRACKS, REDEWENDUNGEN_BANK, SPRACHPERLEN, DATIV_AKK_VERBS_REF, FUND_PRONOMEN_DRILLS, FUND_KASUS_DRILLS, FUND_ADJEKTIV_DRILLS, FUND_ZEITEN_DRILLS };',
  ctx
);

const D = ctx.__EXP;
const map = new Map();
const add = raw => {
  const clean = normalizeSpeechText(String(raw || '').replace(/___/g, ''));
  if (!clean || clean.length < 2) return;
  const k = hashPhrase(clean);
  if (!map.has(k)) map.set(k, clean);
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
for (const da of D.DATIV_AKK_VERBS_REF) { add(da.akkEx); add(da.datEx); }
for (const arr of [D.FUND_PRONOMEN_DRILLS, D.FUND_KASUS_DRILLS, D.FUND_ADJEKTIV_DRILLS, D.FUND_ZEITEN_DRILLS]) {
  for (const x of arr) add(x.tpl.replace('___', x.ans));
}

const manifest = [...map.entries()].map(([key, text]) => ({ key, text }));
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`Extracted ${manifest.length} unique German B2-C2 phrases -> scripts/phrases_manifest.json`);

const audioKeysJson = JSON.stringify(manifest.map(x => x.key));

const bodyHtml = `<body class="bg-[var(--background)] text-[var(--foreground)] antialiased m-0 p-0">
  <div id="app" class="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
    <header class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 space-y-3 shadow-sm">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="flex items-start gap-3 min-w-0">
          <button id="btn-otto-mascot" type="button"
            class="shrink-0 p-1.5 rounded-2xl bg-[var(--secondary)] border border-[var(--border)] cursor-pointer flex flex-col items-center"
            title="Tocá a Otto para un consejo de alemán C1/C2">
            <span id="header-otto-svg"></span>
            <span class="text-xs font-bold leading-snug">Otto 🦉</span>
          </button>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)]">
                🇩🇪 B2 → C2 · Deutsch-Studio Pro
              </span>
              <span id="header-rank-pill" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)]">
                🧭 B2 · Solide Basis
              </span>
              <span id="topic-header-badge" class="text-xs text-[var(--muted-foreground)] font-medium"></span>
            </div>
            <h1 class="text-lg sm:text-2xl font-bold tracking-tight mt-1">
              Deutsch-Studio Pro: Nunca dejar de mejorar
            </h1>
            <p id="topic-header-subtitle" class="text-xs sm:text-sm text-[var(--muted-foreground)]"></p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-[var(--secondary)] border border-[var(--border)]">
            <div class="text-center">
              <div class="text-xs text-[var(--muted-foreground)]">XP</div>
              <div id="stat-xp" class="text-sm font-bold tabular-nums">0</div>
            </div>
            <div class="w-px h-6 bg-[var(--border)]"></div>
            <div class="text-center">
              <div class="text-xs text-[var(--muted-foreground)]">Racha</div>
              <div id="stat-streak" class="text-sm font-bold tabular-nums">0 🔥</div>
            </div>
            <div class="w-px h-6 bg-[var(--border)]"></div>
            <div class="text-center">
              <div class="text-xs text-[var(--muted-foreground)]">Hoy</div>
              <div id="stat-daily" class="text-sm font-bold tabular-nums">0</div>
            </div>
          </div>

          <button id="btn-tagesmix-open" type="button"
            class="px-3 py-2 rounded-xl text-xs font-bold border-2 bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer inline-flex items-center gap-1.5"
            style="border-color: var(--primary);"
            title="Interleaving cognitivo: mezcla los 6 módulos automáticamente">
            ⚡ Tages-Mix (∞)
          </button>
          <button id="btn-fundamente-open" type="button"
            class="px-3 py-2 rounded-xl text-xs font-bold border-2 bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer inline-flex items-center gap-1.5"
            style="border-color: var(--chart-2);"
            title="Repaso integral de todos los niveles A1→C2: Dativ, Akkusativ, Pronombres, Adjektive, Zeiten y Mega-Mix">
            🧱 A1→C2 (∞)
          </button>
          <button id="btn-badges-open" type="button"
            class="px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer">
            🏅 <span id="badge-header-count">0/20</span>
          </button>
          <button id="btn-perle-fact" type="button"
            class="px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer"
            title="Descubrir una perla de alemán C1/C2">
            💎 <span id="perle-header-count">0/30</span>
          </button>
          <button id="btn-mode-toggle" type="button"
            class="px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer">
            🎓 Sin reloj
          </button>
          <button id="btn-speed-toggle" type="button"
            class="px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer">
            🎙️ DE 1.0x
          </button>
          <button id="btn-sfx-toggle" type="button"
            class="px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer">
            🔔 SFX ON
          </button>
          <button id="btn-theme-toggle" type="button"
            class="px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer">
            🌙 Oscuro
          </button>
          <button id="btn-install-app" type="button"
            class="px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer"
            title="Instalar Deutsch-Studio Pro como app en tu celular">
            📲 App
          </button>
          <button id="btn-reset-toggle" type="button"
            class="px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] cursor-pointer">
            🗑️ Reset
          </button>
        </div>
      </div>

      <div class="pt-2 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
        <span class="text-xs font-semibold text-[var(--muted-foreground)] mr-1">Módulo:</span>
        <div id="topic-switcher" class="flex flex-wrap items-center gap-2 flex-1 min-w-0"></div>
      </div>

      <div id="reset-confirm-bar" class="hidden p-3 rounded-xl border-2 bg-[var(--secondary)] flex flex-wrap items-center justify-between gap-2 anim-pop" style="border-color: var(--error);">
        <span class="text-xs sm:text-sm font-semibold">⚠️ ¿Borrar todo tu historial, XP, racha y progreso B2→C2?</span>
        <div class="flex items-center gap-2">
          <button id="btn-reset-cancel" type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--card)] border border-[var(--border)] cursor-pointer">Cancelar</button>
          <button id="btn-reset-confirm" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold text-[var(--primary-foreground)] cursor-pointer" style="background: var(--error);">Sí, resetear</button>
        </div>
      </div>

      <div id="install-guide-bar" class="hidden p-3 rounded-xl border bg-[var(--secondary)] flex flex-wrap items-center justify-between gap-2 anim-pop" style="border-color: var(--primary);">
        <div class="text-xs leading-relaxed">
          <strong>📲 Instalar en tu celular (pantalla completa + offline):</strong><br/>
          🍎 <strong>iPhone (Safari):</strong> tocá <strong>Compartir ⬆️</strong> → <strong>Agregar a pantalla de inicio</strong>.<br/>
          🤖 <strong>Android (Chrome):</strong> tocá el menú <strong>⋮</strong> → <strong>Instalar app</strong> (o <strong>Agregar a pantalla principal</strong>).
        </div>
        <button id="btn-install-guide-close" type="button" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--card)] border border-[var(--border)] cursor-pointer">✕</button>
      </div>

      <div id="header-toast" class="hidden px-3 py-2 rounded-xl border text-xs font-semibold anim-pop" style="border-color: var(--success); background: var(--secondary);"></div>

      <div class="pt-2 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium text-[var(--muted-foreground)] mr-1">Dominio:</span>
        <div id="mastery-strip" class="flex flex-wrap items-center gap-2 flex-1 min-w-0"></div>
      </div>

      <nav id="nav-tabs" class="tab-strip flex items-center gap-2 overflow-x-auto whitespace-nowrap pt-1 pb-0.5" aria-label="Modos de práctica"></nav>
    </header>

    <main id="view-container" class="min-w-0"></main>

    <aside id="perle-popup-host" aria-live="polite" class="hidden fixed bottom-4 right-4 left-4 sm:left-auto z-50 max-w-sm"></aside>
  </div>`;

const sharedAnimCss = `    .tab-strip::-webkit-scrollbar { height: 4px; }
    .tab-strip::-webkit-scrollbar-thumb { background: var(--border); border-radius: 9999px; }
    @keyframes popIn { 0% { transform: scale(0.96); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
    @keyframes ottoBob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.5px); } }
    @keyframes ottoBlink { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }
    .anim-pop { animation: popIn 0.2s ease-out; }
    .otto-bob { animation: ottoBob 3s ease-in-out infinite; cursor: pointer; }
    .otto-eye { transform-box: fill-box; transform-origin: center; animation: ottoBlink 4.6s infinite; }`;

// 2. Artifact HTML (Antigravity Tailwind preview — NO :root / bg-white / text-gray-* / dark:)
const artifactEngine = engine
  .replace('__AUDIO_BASE__', 'https://federicobeck.github.io/deutsch-studio-pro/audio/')
  .replace('__AUDIO_KEYS_JSON__', audioKeysJson);
const artifactScript = [dataModules, dataAdvanced, dataFundamente, artifactEngine].join('\n\n');
const artifactHtml = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Deutsch-Studio Pro · B2 → C2</title>
  <script src="https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js"></script>
  <style>
${sharedAnimCss}
  </style>
</head>
${bodyHtml}
  <script>
${artifactScript}
  </script>
</body>
</html>`;
fs.writeFileSync(ARTIFACT, artifactHtml);

// 3. Portable Zero-CDN Static CSS HTML (GitHub Pages)
const portableEngine = engine
  .replace('__AUDIO_BASE__', 'audio/')
  .replace('__AUDIO_KEYS_JSON__', audioKeysJson);
const portableScript = [dataModules, dataAdvanced, dataFundamente, portableEngine].join('\n\n');

const baseThemeCss = `    :root {
      --background: #f6f5f0;
      --foreground: #1b222c;
      --card: #ffffff;
      --secondary: #edf0f5;
      --border: #d5dce6;
      --muted-foreground: #586575;
      --primary: #1d4e89;
      --primary-foreground: #ffffff;
      --success: #1b8a5a;
      --warning: #c27803;
      --error: #c0392b;
      --chart-1: #1d4e89;
      --chart-2: #0f766e;
      --chart-3: #b45309;
    }
    html[data-theme="dark"] {
      --background: #12161c;
      --foreground: #e9edf3;
      --card: #1a2029;
      --secondary: #232b36;
      --border: #333f4f;
      --muted-foreground: #9ba8b8;
      --primary: #6fa3ef;
      --primary-foreground: #0e1726;
      --success: #34d399;
      --warning: #fbbf24;
      --error: #f87171;
      --chart-1: #6fa3ef;
      --chart-2: #2dd4bf;
      --chart-3: #f59e0b;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html, body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: var(--background); color: var(--foreground); margin: 0; padding: 0; padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom); }
    button { font: inherit; color: inherit; }`;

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
  'shadow-sm': '.shadow-sm { box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); }',
  'shadow-lg': '.shadow-lg { box-shadow: 0 14px 30px rgba(0, 0, 0, 0.14); }',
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
  'md:grid-cols-2': '@media (min-width: 768px) { .md\\:grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
  'md:grid-cols-3': '@media (min-width: 768px) { .md\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }',
  'lg:grid-cols-3': '@media (min-width: 1024px) { .lg\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); } }'
};

// Strict static CSS class audit over both body HTML and JS templates
const ignored = new Set(['anim-pop', 'tab-strip', 'otto-bob', 'otto-eye']);
const scanSource = bodyHtml + '\n' + portableScript;
const missing = new Set();
const usedCss = [];
const seenClasses = new Set();
for (const m of scanSource.matchAll(/class="([^"]+)"/g)) {
  const raw = m[1].replace(/\$\{[^}]+\}/g, ' ');
  for (const cls of raw.split(/\s+/).filter(Boolean)) {
    if (ignored.has(cls) || cls.includes('${') || cls.includes('?') || cls.includes('==') || cls.includes('!==')) continue;
    if (seenClasses.has(cls)) continue;
    seenClasses.add(cls);
    if (UTILS[cls]) {
      usedCss.push('    ' + UTILS[cls]);
    } else {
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
  <meta name="theme-color" content="#1d4e89" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Deutsch Pro" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="apple-touch-icon" href="icons/apple-touch-icon.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png" />
  <title>Deutsch-Studio Pro · B2 → C2</title>
  <style>
${baseThemeCss}
${usedCss.join('\n')}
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
console.log(`Built artifact (${ARTIFACT}) & portable (${PORTABLE}) with ${usedCss.length} static CSS rules.`);
