// =========================================================================
// DEUTSCH-STUDIO PRO (B2 -> C2) — OTTO 🦉 COACH & INTERACTIVE ENGINE
// =========================================================================

const STORAGE_KEY = 'deutsch_studio_pro_b2c2_v1';
const AUDIO_BASE = '__AUDIO_BASE__';
const AUDIO_KEYS = new Set(__AUDIO_KEYS_JSON__);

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

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDePrompt(text, { resolved = false, answer = '' } = {}) {
  const safe = escapeHtml(text);
  if (!resolved) {
    return safe.includes('___')
      ? safe.replace(/___/g, '<span class="studio-blank-pill" aria-label="espacio">···</span>')
      : safe;
  }
  const ans = String(answer || '').trim();
  if (ans.length < 2) return safe;
  const safeAns = escapeHtml(ans);
  const escRe = safeAns.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^a-zA-ZäöüßÄÖÜ0-9])(${escRe})(?=$|[^a-zA-ZäöüßÄÖÜ0-9])`, 'i');
  return safe.replace(re, '$1<span class="studio-filled-pill">$2</span>');
}

function formatProsodyText(text) {
  return escapeHtml(text).replace(/(\s*[|\/]\s*)/g, '<span class="studio-prosody-sep">$1</span>');
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// -------------------------------------------------------------------------
// RANKS & BADGES (B2 -> C2 PROGRESSION)
// -------------------------------------------------------------------------
const RANKS = [
  { id: 'b2-solid', minXp: 0, icon: '🧭', title: 'B2 · Solide Basis' },
  { id: 'b2-plus', minXp: 250, icon: '⚡', title: 'B2+ · Feinschliff' },
  { id: 'c1-start', minXp: 650, icon: '🎯', title: 'C1 · Präzision' },
  { id: 'c1-pro', minXp: 1250, icon: '🏛️', title: 'C1+ · Stilgefühl' },
  { id: 'c2-near', minXp: 2100, icon: '🦉', title: 'C2 · Sprachprofi' },
  { id: 'c2-master', minXp: 3400, icon: '👑', title: 'C2 · Meisterklasse' }
];

function getRankInfo(xp) {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) idx = i;
  }
  const current = RANKS[idx];
  const next = RANKS[idx + 1] || null;
  const pct = next ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)) : 100;
  return { current, next, pct };
}

function createFreshMastery() {
  const out = {};
  MODULES.forEach(m => {
    out[m.id] = {};
    m.skills.forEach(s => { out[m.id][s.id] = { right: 0, total: 0 }; });
  });
  if (typeof FUNDAMENTE_META !== 'undefined') {
    out[FUNDAMENTE_META.id] = {};
    FUNDAMENTE_META.skills.forEach(s => { out[FUNDAMENTE_META.id][s.id] = { right: 0, total: 0 }; });
  }
  return out;
}

function createFreshStats() {
  return {
    totalCorrect: 0,
    totalAnswered: 0,
    maxStreak: 0,
    ottoRescues: 0,
    tagesMixSolved: 0,
    mirrorSolved: 0,
    mixerSolved: 0,
    shadowDoneIds: [],
    monologCount: 0,
    daysPracticed: [],
    unlockedBadges: {}
  };
}

function modRight(modId) {
  const tm = (state.masteryByMod && state.masteryByMod[modId]) || {};
  return Object.values(tm).reduce((acc, s) => acc + (s.right || 0), 0);
}

const BADGES = [
  { id: 'first-step', icon: '🌱', title: 'Erster Impuls', tier: 'bronze', desc: 'Resolvé tu primer ejercicio C1/C2.', goal: 1, getProgress: st => st.totalCorrect },
  { id: 'daily-15', icon: '☕', title: 'Tägliche Routine', tier: 'bronze', desc: 'Completá 15 aciertos en total.', goal: 15, getProgress: st => st.totalCorrect },
  { id: 'streak-5', icon: '🔥', title: 'Im Flow (5er-Serie)', tier: 'silver', desc: 'Encadená 5 aciertos seguidos sin fallar.', goal: 5, getProgress: st => st.maxStreak },
  { id: 'streak-12', icon: '⚡', title: 'Unaufhaltsam (12er-Serie)', tier: 'gold', desc: 'Encadená 12 aciertos seguidos.', goal: 12, getProgress: st => st.maxStreak },
  { id: 'otto-team', icon: '🦉', title: 'Team Otto', tier: 'silver', desc: 'Autocorregite 5 veces con pista de Otto.', goal: 5, getProgress: st => st.ottoRescues },
  { id: 'partikel-ear', icon: '🎭', title: 'Feines Gehör', tier: 'gold', desc: 'Sumá 15 aciertos en Modalpartikeln & Nuancen.', goal: 15, getProgress: () => modRight('partikeln') },
  { id: 'fvg-pro', icon: '🏛️', title: 'Stil-Architekt', tier: 'gold', desc: 'Sumá 15 aciertos en Funktionsverbgefüge.', goal: 15, getProgress: () => modRight('fvg') },
  { id: 'konn-flow', icon: '🔗', title: 'Brückenbauer', tier: 'gold', desc: 'Sumá 12 aciertos en Konnektoren & Satzbau.', goal: 12, getProgress: () => modRight('konnektoren') },
  { id: 'syntax-pro', icon: '📐', title: 'Kompressions-Profi', tier: 'gold', desc: 'Sumá 12 aciertos en Nominalstil, Partizipien & Konjunktiv.', goal: 12, getProgress: () => modRight('c1_syntax') },
  { id: 'rektion-ace', icon: '🎯', title: 'Rektions-Scharfschütze', tier: 'gold', desc: 'Sumá 15 aciertos en Rektion & da-/wo-.', goal: 15, getProgress: () => modRight('rektion') },
  { id: 'mirror-10', icon: '🪞', title: 'Register-Wechsler', tier: 'silver', desc: 'Transformá 10 frases B2 → C1 en el Espejo.', goal: 10, getProgress: st => st.mirrorSolved },
  { id: 'mixer-8', icon: '🧩', title: 'Satzklammer-Meister', tier: 'silver', desc: 'Armá 8 oraciones C1 en el Satz-Mixer.', goal: 8, getProgress: st => st.mixerSolved },
  { id: 'shadow-5', icon: '🎧', title: 'Echo-Meister', tier: 'silver', desc: 'Dominá 5 pistas del Shadowing-Studio.', goal: 5, getProgress: st => (st.shadowDoneIds || []).length },
  { id: 'shadow-all', icon: '🎙️', title: 'Prosodie-Virtuose', tier: 'platinum', desc: 'Dominá las 18 pistas del Shadowing-Studio.', goal: 18, getProgress: st => (st.shadowDoneIds || []).length },
  { id: 'mono-3', icon: '🎤', title: 'Redner-Warmup', tier: 'silver', desc: 'Completá 3 monólogos de 90 segundos.', goal: 3, getProgress: st => st.monologCount },
  { id: 'mono-10', icon: '🗣️', title: 'Freisprecher C2', tier: 'gold', desc: 'Completá 10 monólogos con restricciones C1.', goal: 10, getProgress: st => st.monologCount },
  { id: 'interleave-25', icon: '⚡', title: 'Tages-Mix Champion', tier: 'gold', desc: 'Resolvé 25 ejercicios en modo Tages-Mix (Interleaving).', goal: 25, getProgress: st => st.tagesMixSolved },
  { id: 'pronomen-pro', icon: '👤', title: 'Pronomen-Meister', tier: 'gold', desc: 'Sumá 12 aciertos en Pronombres (Nom/Akk/Dat/Refl).', goal: 12, getProgress: () => (state.masteryByMod.fundamente && state.masteryByMod.fundamente['fund-pronomen'] ? state.masteryByMod.fundamente['fund-pronomen'].right : 0) },
  { id: 'kasus-meister', icon: '⚔️', title: 'Kasus-Champion', tier: 'gold', desc: 'Sumá 15 aciertos en Dativ vs. Akkusativ & Wechselpräpositionen.', goal: 15, getProgress: () => (state.masteryByMod.fundamente && state.masteryByMod.fundamente['fund-kasus'] ? state.masteryByMod.fundamente['fund-kasus'].right : 0) },
  { id: 'all-6', icon: '👑', title: 'Vollblut-Germanist', tier: 'platinum', desc: 'Lográ aciertos en los 6 módulos.', goal: 6, getProgress: () => MODULES.filter(m => modRight(m.id) > 0).length }
];

// -------------------------------------------------------------------------
// STATE
// -------------------------------------------------------------------------
const state = {
  activeModuleId: 'partikeln',
  lastModuleId: 'partikeln',
  activeTab: 'kompass',
  isTagesMix: false,
  isFundamente: false,
  showVitrina: false,
  lastMegaMixBucket: '',
  xp: 0,
  streak: 0,
  dailyDate: todayKey(),
  dailyCount: 0,
  turboMode: false,
  ttsRate: 1.0,
  sfxEnabled: true,
  theme: 'light',
  confirmReset: false,
  masteryByMod: createFreshMastery(),
  stats: createFreshStats(),
  // Shared infinite drill state
  seenKeys: new Set(),
  lastTagesMixMod: '',
  activeDrill: null,
  drillReviewQueue: [],
  drillIsReview: false,
  drillSelected: null,
  drillWrong: [],
  drillFirstFail: false,
  drillResolved: false,
  drillOttoHint: null,
  drillShowNote: false,
  drillCount: 1,
  // Mirror state
  activeMirror: null,
  mirrorWrong: [],
  mirrorFirstFail: false,
  mirrorResolved: false,
  mirrorOttoHint: null,
  mirrorCount: 1,
  // Mixer state
  activeMixer: null,
  mixAvailable: [],
  mixPlaced: [],
  mixStatus: null,
  mixFirstFail: false,
  mixOttoHint: null,
  mixCount: 1,
  // Shadowing state
  shadowIdx: 0,
  shadowLoop: false,
  shadowRecording: false,
  shadowRecordUrl: '',
  shadowMicError: '',
  // Monolog state
  monologMission: null,
  monologChecked: {},
  monologSeconds: 90,
  monologRunning: false,
  monologInterval: null,
  monologRecording: false,
  monologRecordUrl: '',
  monologMicError: '',
  // Question timer (Turbo mode)
  qTimerSeconds: 15,
  qTimerPaused: false,
  qTimerInterval: null,
  // Sprachperlen corner popup
  seenPerlen: [],
  perleMutedDate: '',
  activePerle: null,
  perleAllSeen: false,
  perleSessionAnswers: 0,
  lastPerleAt: 0,
  // Recent badge toast
  recentBadges: [],
  // Ephemeral sidebar UI state (not persisted)
  chaptersExpanded: false,
  // Otto meme & Umgangssprache card (ephemeral)
  activeOttoMeme: null,
  ottoMemeBag: [],
  ottoMemeShown: 0
};

function currentModule() {
  return MODULES.find(m => m.id === state.activeModuleId) || MODULES[0];
}

// -------------------------------------------------------------------------
// PERSISTENCE
// -------------------------------------------------------------------------
function saveState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      activeModuleId: state.activeModuleId,
      lastModuleId: state.lastModuleId,
      xp: state.xp,
      streak: state.streak,
      dailyDate: state.dailyDate,
      dailyCount: state.dailyCount,
      turboMode: state.turboMode,
      ttsRate: state.ttsRate,
      sfxEnabled: state.sfxEnabled,
      theme: state.theme,
      masteryByMod: state.masteryByMod,
      stats: state.stats,
      seenPerlen: state.seenPerlen,
      perleMutedDate: state.perleMutedDate
    }));
  } catch (e) {}
}

function loadState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.activeModuleId && MODULES.some(m => m.id === d.activeModuleId)) state.activeModuleId = d.activeModuleId;
    if (d.lastModuleId && MODULES.some(m => m.id === d.lastModuleId)) state.lastModuleId = d.lastModuleId;
    if (typeof d.xp === 'number') state.xp = d.xp;
    if (typeof d.streak === 'number') state.streak = d.streak;
    const today = todayKey();
    if (d.dailyDate === today && typeof d.dailyCount === 'number') {
      state.dailyDate = today;
      state.dailyCount = d.dailyCount;
    }
    if (typeof d.turboMode === 'boolean') state.turboMode = d.turboMode;
    if (typeof d.ttsRate === 'number') state.ttsRate = d.ttsRate;
    if (typeof d.sfxEnabled === 'boolean') state.sfxEnabled = d.sfxEnabled;
    if (d.theme === 'dark' || d.theme === 'light') state.theme = d.theme;
    if (d.masteryByMod && typeof d.masteryByMod === 'object') {
      MODULES.forEach(m => {
        if (d.masteryByMod[m.id]) {
          m.skills.forEach(s => {
            const x = d.masteryByMod[m.id][s.id];
            if (x && typeof x.right === 'number' && typeof x.total === 'number') {
              state.masteryByMod[m.id][s.id] = { right: x.right, total: x.total };
            }
          });
        }
      });
      if (typeof FUNDAMENTE_META !== 'undefined' && d.masteryByMod[FUNDAMENTE_META.id]) {
        if (!state.masteryByMod[FUNDAMENTE_META.id]) state.masteryByMod[FUNDAMENTE_META.id] = {};
        FUNDAMENTE_META.skills.forEach(s => {
          const x = d.masteryByMod[FUNDAMENTE_META.id][s.id];
          state.masteryByMod[FUNDAMENTE_META.id][s.id] = (x && typeof x.right === 'number' && typeof x.total === 'number')
            ? { right: x.right, total: x.total }
            : { right: 0, total: 0 };
        });
      }
    }
    if (d.stats && typeof d.stats === 'object') {
      state.stats = { ...createFreshStats(), ...d.stats };
    }
    if (Array.isArray(d.seenPerlen)) {
      const valid = new Set(SPRACHPERLEN.map(p => p.id));
      state.seenPerlen = [...new Set(d.seenPerlen.filter(id => valid.has(id)))];
    }
    if (typeof d.perleMutedDate === 'string') state.perleMutedDate = d.perleMutedDate;
  } catch (e) {}
}

function resetAllHistory() {
  clearAllTimers();
  state.xp = 0;
  state.streak = 0;
  state.dailyDate = todayKey();
  state.dailyCount = 0;
  state.confirmReset = false;
  state.masteryByMod = createFreshMastery();
  state.stats = createFreshStats();
  state.seenKeys = new Set();
  state.drillReviewQueue = [];
  state.seenPerlen = [];
  state.perleMutedDate = '';
  state.activePerle = null;
  state.perleAllSeen = false;
  saveState();
  renderSprachperlePopup();
  renderHeaderStats();
  renderView();
  showToast('✓ Historial reiniciado desde cero.');
}

// -------------------------------------------------------------------------
// OTTO 🦉 SVG MASCOT + WEB AUDIO SFX + DUAL-VOICE NEURAL AUDIO
// -------------------------------------------------------------------------
function renderOttoSvg(mood = 'idle', size = 50) {
  const s = Number(size) || 50;
  const uid = (renderOttoSvg._uid = (renderOttoSvg._uid || 0) + 1);
  const goldGrad = `brezel-gold-${uid}`;
  const deepGrad = `brezel-deep-${uid}`;
  const saltGlow = mood === 'celebrate' || mood === 'proud' ? '#ffffff' : '#f4efe7';
  const tilt = mood === 'thinking' ? ' rotate(-4 30 30)' : '';
  return `
    <svg class="otto-bob" width="${s}" height="${s}" viewBox="0 0 60 60" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${goldGrad}" x1="18%" y1="8%" x2="82%" y2="94%">
          <stop offset="0%" stop-color="#fff0bd"/>
          <stop offset="45%" stop-color="#f4c15d"/>
          <stop offset="100%" stop-color="#b86b0d"/>
        </linearGradient>
        <linearGradient id="${deepGrad}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#d48c20"/>
          <stop offset="100%" stop-color="#7c3e06"/>
        </linearGradient>
      </defs>
      <g transform="${tilt.trim()}">
        <path d="M46.8 27.6 C46.0 16.5 34.8 14.8 29.8 25.4 C26.6 31.8 21.0 34.2 14.4 33.4" stroke="url(#${deepGrad})" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M13.2 27.6 C14.0 16.5 25.2 14.8 30.2 25.4 C33.4 31.8 39.0 34.2 45.6 33.4" stroke="url(#${goldGrad})" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M13.2 27.6 C12.0 39.4 22.0 44.6 30.0 44.6 C38.0 44.6 48.0 39.4 46.8 27.6" stroke="url(#${goldGrad})" stroke-width="6.2" stroke-linecap="round"/>
        <path d="M13.2 27.6 C14.0 16.5 25.2 14.8 30.2 25.4 C33.4 31.8 39.0 34.2 45.6 33.4" stroke="rgba(255,255,255,0.34)" stroke-width="1.0" stroke-linecap="round"/>
        <path d="M16.2 33.4 C17.6 40.2 23.6 43.2 30.0 43.2 C36.4 43.2 42.4 40.2 43.8 33.4" stroke="rgba(255,255,255,0.32)" stroke-width="1.0" stroke-linecap="round"/>
        <rect x="21.4" y="42.4" width="2.1" height="2.1" rx="0.4" transform="rotate(24 22.4 43.4)" fill="${saltGlow}"/>
        <rect x="29.0" y="43.8" width="2.1" height="2.1" rx="0.4" transform="rotate(42 30.0 44.8)" fill="${saltGlow}"/>
        <rect x="36.6" y="42.2" width="2.1" height="2.1" rx="0.4" transform="rotate(18 37.6 43.2)" fill="${saltGlow}"/>
      </g>
    </svg>
  `;
}

let audioCtx = null;
function getAudioCtx() {
  try {
    if (!audioCtx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function playChime(ok) {
  if (!state.sfxEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = ok ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(ok ? 523.25 : 260, now);
    osc.frequency.exponentialRampToValueAtTime(ok ? 783.99 : 210, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch (e) {}
}

function playOttoHoot() {
  if (!state.sfxEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [392, 329.6].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.16;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, t + 0.13);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  } catch (e) {}
}

let activeAudioObj = null;
function stopDeAudio() {
  try {
    if (activeAudioObj) {
      activeAudioObj.pause();
      activeAudioObj = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch (e) {}
}

function speakDe(rawText, { rate = null, loop = false } = {}) {
  const clean = normalizeSpeechText(rawText);
  if (!clean) return;
  stopDeAudio();
  const playRate = Number(rate || state.ttsRate || 1.0);
  const key = hashPhrase(clean);

  if (AUDIO_KEYS.has(key) && typeof Audio === 'function') {
    try {
      const a = new Audio(`${AUDIO_BASE}${key}.mp3`);
      a.playbackRate = playRate;
      a.loop = Boolean(loop);
      activeAudioObj = a;
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => fallbackSpeechDe(clean, playRate));
      }
      return;
    } catch (e) {}
  }
  fallbackSpeechDe(clean, playRate);
}

function fallbackSpeechDe(text, rate = 1.0) {
  try {
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.rate = rate;
    const voices = window.speechSynthesis.getVoices() || [];
    const deVoice = voices.find(v => /de[-_]DE/i.test(v.lang)) || voices.find(v => /^de/i.test(v.lang));
    if (deVoice) u.voice = deVoice;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

const OTTO_TIPS = [
  'B2→C1 secreto: dejá de traducir y pensá en bloques enteros (Funktionsverbgefüge).',
  'En alemán hablado, una Modalpartikel en el lugar justo vale más que tres adjetivos raros.',
  '¿Shadowing de 5 minutos? Tu boca automatiza la Satzklammer antes que tu cabeza.',
  'El Interleaving (Tages-Mix) cansa más al cerebro, ¡y por eso retiene el doble!',
  'En tu monólogo de 90s: ¡no pares por un artículo! Seguí y después revisá la grabación.',
  'Recordá: „anscheinend“ = al parecer; „scheinbar“ = solo aparenta, es falso.'
];

function pickNextOttoMeme() {
  if (typeof OTTO_MEMES === 'undefined' || !OTTO_MEMES.length) return null;
  if (!state.ottoMemeBag.length) {
    const fresh = shuffleArr(OTTO_MEMES);
    if (state.activeOttoMeme && fresh.length > 1 && fresh[fresh.length - 1].id === state.activeOttoMeme.id) {
      const tmp = fresh[0];
      fresh[0] = fresh[fresh.length - 1];
      fresh[fresh.length - 1] = tmp;
    }
    state.ottoMemeBag = fresh;
  }
  const picked = state.ottoMemeBag.pop();
  state.activeOttoMeme = picked;
  state.ottoMemeShown = (state.ottoMemeShown % OTTO_MEMES.length) + 1;
  return picked;
}

function renderOttoMemePopup() {
  const host = document.getElementById('otto-meme-host');
  if (!host) return;
  const meme = state.activeOttoMeme;
  if (!meme) {
    host.classList.add('hidden');
    host.innerHTML = '';
    return;
  }
  host.classList.remove('hidden');
  host.innerHTML = `
    <div class="studio-otto-meme-card p-4 space-y-2.5 anim-pop">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">🦉 Otto · ${escapeHtml(meme.cat)} (${state.ottoMemeShown}/${OTTO_MEMES.length})</span>
        <button type="button" id="btn-otto-meme-close" class="studio-audio-btn" aria-label="Cerrar meme de Otto">✕</button>
      </div>
      <div class="flex items-start gap-2.5">
        <div class="shrink-0">${renderOttoSvg('celebrate', 44)}</div>
        <div class="studio-spotlight p-3 flex-1 min-w-0 space-y-1">
          <div class="studio-de-head text-sm sm:text-base leading-snug">„${escapeHtml(meme.de)}“</div>
          <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(meme.es)}</div>
        </div>
      </div>
      <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(meme.vibe)}</p>
      <div class="flex items-center justify-between gap-2 pt-1">
        <button type="button" id="btn-otto-meme-speak" class="studio-porcelain-pill studio-porcelain-sm">🔊 Escuchar</button>
        <button type="button" id="btn-otto-meme-next" class="px-3.5 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer border border-transparent">🎲 Otro</button>
      </div>
    </div>
  `;
  const c = document.getElementById('btn-otto-meme-close');
  if (c) c.addEventListener('click', () => { state.activeOttoMeme = null; stopDeAudio(); renderOttoMemePopup(); });
  const sp = document.getElementById('btn-otto-meme-speak');
  if (sp) sp.addEventListener('click', () => speakDe(meme.de));
  const nx = document.getElementById('btn-otto-meme-next');
  if (nx) nx.addEventListener('click', () => triggerOttoMeme());
}

function triggerOttoMeme() {
  const meme = pickNextOttoMeme();
  if (!meme) return;
  renderOttoMemePopup();
  speakDe(meme.de);
}

function showToast(msg) {
  const el = document.getElementById('header-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.classList.add('hidden');
  }, 4200);
}

// -------------------------------------------------------------------------
// LOCAL MICROPHONE SELF-RECORDER (SHADOWING & 90s-MONOLOG)
// -------------------------------------------------------------------------
let mediaRec = null;
let mediaChunks = [];

function toggleVoiceRecord(mode, onUpdate) {
  const isRecKey = mode === 'shadow' ? 'shadowRecording' : 'monologRecording';
  const urlKey = mode === 'shadow' ? 'shadowRecordUrl' : 'monologRecordUrl';
  const errKey = mode === 'shadow' ? 'shadowMicError' : 'monologMicError';

  if (state[isRecKey] && mediaRec) {
    try { mediaRec.stop(); } catch (e) {}
    return;
  }

  state[errKey] = '';
  if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
    state[errKey] = 'Tu navegador no habilita grabación local de micrófono (practicá igual en voz alta).';
    if (onUpdate) onUpdate();
    return;
  }

  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      mediaChunks = [];
      mediaRec = new MediaRecorder(stream);
      state[isRecKey] = true;
      mediaRec.ondataavailable = e => { if (e.data && e.data.size > 0) mediaChunks.push(e.data); };
      mediaRec.onstop = () => {
        state[isRecKey] = false;
        stream.getTracks().forEach(t => t.stop());
        try {
          if (state[urlKey] && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(state[urlKey]);
          const blob = new Blob(mediaChunks, { type: 'audio/webm' });
          state[urlKey] = URL.createObjectURL(blob);
        } catch (e) {}
        if (onUpdate) onUpdate();
      };
      mediaRec.start();
      if (onUpdate) onUpdate();
    })
    .catch(() => {
      state[isRecKey] = false;
      state[errKey] = 'Permiso de micrófono denegado. Podés seguir haciendo el ejercicio en voz alta.';
      if (onUpdate) onUpdate();
    });
}

// -------------------------------------------------------------------------
// TIMERS & RECORD ATTEMPT / BADGES / SPRACHPERLEN
// -------------------------------------------------------------------------
function clearQuestionTimer() {
  if (state.qTimerInterval) {
    clearInterval(state.qTimerInterval);
    state.qTimerInterval = null;
  }
  state.qTimerPaused = false;
}

function clearMonologTimer() {
  if (state.monologInterval) {
    clearInterval(state.monologInterval);
    state.monologInterval = null;
  }
  state.monologRunning = false;
}

function clearAllTimers() {
  clearQuestionTimer();
  clearMonologTimer();
}

function startQuestionTimer(onTimeout) {
  clearQuestionTimer();
  if (!state.turboMode) return;
  state.qTimerSeconds = 15;
  state.qTimerPaused = false;
  state.qTimerInterval = setInterval(() => {
    if (state.qTimerPaused) return;
    state.qTimerSeconds -= 1;
    const badge = document.getElementById('turbo-badge');
    if (badge) badge.textContent = `⏱️ ${state.qTimerSeconds}s`;
    if (state.qTimerSeconds <= 0) {
      clearQuestionTimer();
      if (onTimeout) onTimeout();
    }
  }, 1000);
}

function recordAttempt({ moduleId, skillId, isCorrect, isRescue = false, isTagesMix = false, isMirror = false, isMixer = false, xpOverride = null }) {
  const today = todayKey();
  if (state.dailyDate !== today) {
    state.dailyDate = today;
    state.dailyCount = 0;
  }
  state.dailyCount += 1;
  state.stats.totalAnswered = (state.stats.totalAnswered || 0) + 1;
  if (!state.stats.daysPracticed.includes(today)) state.stats.daysPracticed.push(today);

  if (moduleId && skillId && state.masteryByMod[moduleId] && state.masteryByMod[moduleId][skillId]) {
    state.masteryByMod[moduleId][skillId].total += 1;
    if (isCorrect) state.masteryByMod[moduleId][skillId].right += 1;
  }

  if (isCorrect) {
    state.stats.totalCorrect += 1;
    state.streak = (state.streak || 0) + 1;
    if (state.streak > state.stats.maxStreak) state.stats.maxStreak = state.streak;
    if (isRescue) state.stats.ottoRescues += 1;
    if (isTagesMix) state.stats.tagesMixSolved += 1;
    if (isMirror) state.stats.mirrorSolved += 1;
    if (isMixer) state.stats.mixerSolved += 1;
    const mult = state.streak >= 5 ? 1.5 : 1;
    const gain = xpOverride !== null ? xpOverride : Math.round((isRescue ? 10 : 15) * mult);
    state.xp += gain;
  } else {
    state.streak = 0;
  }

  checkAndUnlockBadges();
  maybeTriggerSprachperle();
  saveState();
}

function checkAndUnlockBadges() {
  const unlocked = state.stats.unlockedBadges || {};
  const newly = [];
  BADGES.forEach(b => {
    if (!unlocked[b.id] && b.getProgress(state.stats) >= b.goal) {
      unlocked[b.id] = todayKey();
      newly.push(b);
    }
  });
  state.stats.unlockedBadges = unlocked;
  if (newly.length > 0) {
    showToast(`🏅 ¡Nueva medalla desbloqueada: ${newly[0].icon} ${newly[0].title}!`);
  }
}

function maybeTriggerSprachperle() {
  state.perleSessionAnswers += 1;
  if (state.perleSessionAnswers < 5) return;
  if (state.perleMutedDate === todayKey()) return;
  if (state.activePerle || state.perleAllSeen) return;
  if (state.lastPerleAt > 0 && Date.now() - state.lastPerleAt < 60000) return;

  const unseen = SPRACHPERLEN.filter(p => !state.seenPerlen.includes(p.id));
  if (unseen.length === 0) return;
  const pick = unseen[Math.floor(Math.random() * unseen.length)];
  state.seenPerlen.push(pick.id);
  state.activePerle = pick;
  state.perleSessionAnswers = 0;
  state.lastPerleAt = Date.now();
  renderSprachperlePopup();
}

function openManualSprachperle() {
  if (state.activePerle || state.perleAllSeen) {
    state.activePerle = null;
    state.perleAllSeen = false;
    renderSprachperlePopup();
    return;
  }
  const unseen = SPRACHPERLEN.filter(p => !state.seenPerlen.includes(p.id));
  if (unseen.length === 0) {
    state.perleAllSeen = true;
  } else {
    const pick = unseen[Math.floor(Math.random() * unseen.length)];
    state.seenPerlen.push(pick.id);
    state.activePerle = pick;
    state.lastPerleAt = Date.now();
    saveState();
  }
  renderSprachperlePopup();
}

function renderSprachperlePopup() {
  const host = document.getElementById('perle-popup-host');
  if (!host) return;
  if (!state.activePerle && !state.perleAllSeen) {
    host.classList.add('hidden');
    host.innerHTML = '';
    return;
  }
  host.classList.remove('hidden');
  if (state.perleAllSeen) {
    host.innerHTML = `
      <div class="studio-perle-card p-4 space-y-2.5 anim-pop">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold uppercase tracking-wider" style="color: var(--accent-gold);">💎 30/30 Sprachperlen</span>
          <button type="button" id="btn-perle-close" class="studio-audio-btn" aria-label="Cerrar">✕</button>
        </div>
        <p class="text-xs text-[var(--muted-foreground)]">¡Ya descubriste las 30 perlas C1/C2! Podés reiniciar la colección cuando quieras.</p>
        <button type="button" id="btn-perle-reset" class="px-3.5 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer border border-transparent">Reiniciar Sprachperlen</button>
      </div>
    `;
    const c = document.getElementById('btn-perle-close');
    if (c) c.addEventListener('click', () => { state.perleAllSeen = false; renderSprachperlePopup(); });
    const r = document.getElementById('btn-perle-reset');
    if (r) r.addEventListener('click', () => { state.seenPerlen = []; state.perleAllSeen = false; saveState(); openManualSprachperle(); });
    return;
  }
  const p = state.activePerle;
  host.innerHTML = `
    <div class="studio-perle-card p-4 space-y-2.5 anim-pop">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-bold uppercase tracking-wider" style="color: var(--accent-gold);">💎 Sprachperle · ${escapeHtml(p.cat)} (${state.seenPerlen.length}/${SPRACHPERLEN.length})</span>
        <button type="button" id="btn-perle-close" class="studio-audio-btn" aria-label="Cerrar">✕</button>
      </div>
      <div class="text-sm font-bold">${escapeHtml(p.title)}</div>
      <div class="studio-spotlight p-3 space-y-1">
        <div class="text-xs sm:text-sm font-bold">${escapeHtml(p.dePhrase)}</div>
        <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(p.esMeaning)}</div>
      </div>
      <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(p.tip)}</p>
      <div class="flex items-center justify-between gap-2 pt-1">
        <button type="button" id="btn-perle-speak" class="studio-porcelain-pill studio-porcelain-sm">🔊 Escuchar</button>
        <button type="button" id="btn-perle-mute" class="text-xs text-[var(--muted-foreground)] cursor-pointer bg-transparent border border-transparent">Pausar hoy</button>
      </div>
    </div>
  `;
  const c = document.getElementById('btn-perle-close');
  if (c) c.addEventListener('click', () => { state.activePerle = null; renderSprachperlePopup(); });
  const sp = document.getElementById('btn-perle-speak');
  if (sp) sp.addEventListener('click', () => speakDe(p.dePhrase));
  const mu = document.getElementById('btn-perle-mute');
  if (mu) mu.addEventListener('click', () => { state.perleMutedDate = todayKey(); state.activePerle = null; saveState(); renderSprachperlePopup(); });
}

// -------------------------------------------------------------------------
// DRILL DISPATCHER (INFINITE GENERATORS)
// -------------------------------------------------------------------------
function drawDrillForTab(tabId) {
  if (state.isTagesMix || tabId === 'tagesmix') {
    const c = nextTagesMixCard(state.seenKeys, state.lastTagesMixMod);
    state.lastTagesMixMod = c.fromModule || '';
    return c;
  }
  if (tabId === 'fund_pronomen') return nextFundPronomenDrill(state.seenKeys);
  if (tabId === 'fund_kasus') return nextFundKasusDrill(state.seenKeys);
  if (tabId === 'fund_adjektiv') return nextFundAdjektivDrill(state.seenKeys);
  if (tabId === 'fund_zeiten') return nextFundZeitenDrill(state.seenKeys);
  if (tabId === 'fund_megamix') {
    const c = nextMegaMixCard(state.seenKeys, state.lastMegaMixBucket);
    state.lastMegaMixBucket = c.megaBucket || '';
    return c;
  }
  if (tabId === 'part_drill') return nextPartikelDrill(state.seenKeys);
  if (tabId === 'part_ton') return nextTonDuell(state.seenKeys);
  if (tabId === 'fvg_drill') return nextFvgDrill(state.seenKeys);
  if (tabId === 'konn_drill') return nextKonnektorDrill(state.seenKeys);
  if (tabId === 'syn_drill') return nextSyntaxDrill(state.seenKeys);
  if (tabId === 'rek_drill') return nextRektionDrill(state.seenKeys);
  if (tabId === 'rek_dawo') return nextDaWoDrill(state.seenKeys);
  if (tabId === 'idiom_drill') return nextRedewendungDrill(state.seenKeys);
  return nextPartikelDrill(state.seenKeys);
}

function resetDrillCard() {
  state.drillSelected = null;
  state.drillWrong = [];
  state.drillFirstFail = false;
  state.drillResolved = false;
  state.drillOttoHint = null;
  state.drillShowNote = false;
}

function ensureDrillLoaded(tabId) {
  if (!state.activeDrill) {
    state.activeDrill = drawDrillForTab(tabId);
    state.drillIsReview = false;
    resetDrillCard();
  }
}

function handleDrillChoice(idx, tabId, container) {
  if (state.drillResolved) return null;
  const item = state.activeDrill;
  if (!item || idx < 0 || idx >= item.options.length || state.drillWrong.includes(idx)) return null;

  clearQuestionTimer();
  const isRight = idx === item.correct;
  if (!isRight) {
    state.drillWrong = [...state.drillWrong, idx];
    const first = !state.drillFirstFail;
    state.drillFirstFail = true;
    state.drillOttoHint = item.ottoHint;
    if (first) {
      if (!state.drillReviewQueue.some(q => q.item.id === item.id)) {
        state.drillReviewQueue.push({ item, due: 2 });
      }
      recordAttempt({ moduleId: item.moduleId, skillId: item.skillId, isCorrect: false, isTagesMix: state.isTagesMix });
    }
    playChime(false);
    renderHeaderStats();
    if (container) renderInfiniteDrill(container, tabId);
    return null;
  }

  state.drillResolved = true;
  state.drillSelected = idx;
  state.drillOttoHint = null;
  state.drillShowNote = true;
  recordAttempt({ moduleId: item.moduleId, skillId: item.skillId, isCorrect: true, isRescue: state.drillFirstFail, isTagesMix: state.isTagesMix });
  playChime(true);
  renderHeaderStats();
  if (container) renderInfiniteDrill(container, tabId);
  return item.speakDe;
}

function nextDrillCard(tabId, container) {
  state.drillReviewQueue = state.drillReviewQueue.map(q => ({ item: q.item, due: q.due - 1 }));
  const rIdx = state.drillReviewQueue.findIndex(q => q.due <= 0);
  if (rIdx !== -1) {
    const ready = state.drillReviewQueue.splice(rIdx, 1)[0];
    state.activeDrill = ready.item;
    state.drillIsReview = true;
  } else {
    state.activeDrill = drawDrillForTab(tabId);
    state.drillIsReview = false;
  }
  state.drillCount += 1;
  resetDrillCard();
  if (container) renderInfiniteDrill(container, tabId);
  startQuestionTimer(() => {
    if (!state.drillResolved) {
      state.drillOttoHint = '⏱️ ¡Tiempo! Respirá y pensá en la pista: ' + (state.activeDrill ? state.activeDrill.ottoHint : '');
      renderInfiniteDrill(container, tabId);
    }
  });
}

// -------------------------------------------------------------------------
// HEADER, SWITCHER, TABS & ROUTER
// -------------------------------------------------------------------------
function applyTheme() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  if (state.theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  else document.documentElement.removeAttribute('data-theme');
  if (typeof document.querySelector === 'function') {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && typeof metaTheme.setAttribute === 'function') {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#11100f' : '#f9f8f6');
    }
  }
}

function renderHeaderStats() {
  const rank = getRankInfo(state.xp);
  const masthead = document.getElementById('studio-masthead');
  const stageTitleEl = document.getElementById('stage-title');
  const badgeEl = document.getElementById('topic-header-badge');
  const subEl = document.getElementById('topic-header-subtitle');

  if (state.showVitrina) {
    if (masthead) masthead.dataset.tone = 'gold';
    if (badgeEl) badgeEl.textContent = 'Tu Progreso · B2 → C2';
    if (stageTitleEl) stageTitleEl.textContent = 'Vitrina de Medallas y Rangos';
    if (subEl) subEl.textContent = `${rank.current.icon} ${rank.current.title} · ${state.xp} XP acumulados (${rank.next ? `faltan ${rank.next.minXp - state.xp} XP para ${rank.next.title}` : 'rango máximo alcanzado'}).`;
  } else if (state.isTagesMix) {
    if (masthead) masthead.dataset.tone = 'indigo';
    if (badgeEl) badgeEl.textContent = TAGESMIX_META.badge;
    if (stageTitleEl) stageTitleEl.textContent = TAGESMIX_META.title;
    if (subEl) subEl.textContent = TAGESMIX_META.subtitle;
  } else if (state.isFundamente) {
    if (masthead) masthead.dataset.tone = 'indigo';
    if (badgeEl) badgeEl.textContent = FUNDAMENTE_META.badge;
    if (stageTitleEl) stageTitleEl.textContent = FUNDAMENTE_META.title;
    if (subEl) subEl.textContent = FUNDAMENTE_META.subtitle;
  } else {
    const mod = currentModule();
    const modIndex = Math.max(0, MODULES.findIndex(m => m.id === mod.id));
    const modNum = String(modIndex + 1).padStart(2, '0');
    if (masthead) masthead.dataset.tone = mod.id === 'sprechen' ? 'coral' : 'pine';
    if (badgeEl) badgeEl.textContent = `Capítulo ${modNum} · ${mod.badge}`;
    if (stageTitleEl) stageTitleEl.textContent = mod.title.replace(/^\d+\.\s*/, '');
    if (subEl) subEl.textContent = mod.subtitle;
  }

  const ottoHost = document.getElementById('header-otto-svg');
  const mood = state.drillOttoHint || state.mirrorOttoHint || state.mixOttoHint ? 'thinking' : (state.streak >= 5 ? 'celebrate' : 'idle');
  if (ottoHost) ottoHost.innerHTML = renderOttoSvg(mood, 44);

  const xpEl = document.getElementById('stat-xp');
  const stEl = document.getElementById('stat-streak');
  const dyEl = document.getElementById('stat-daily');
  const dyGoalEl = document.getElementById('stat-daily-goal');
  const dyFillEl = document.getElementById('stat-daily-fill');
  const dyRingEl = document.getElementById('stat-daily-ring');
  const dailyPct = Math.min(100, Math.round((state.dailyCount / 10) * 100));
  if (xpEl) xpEl.textContent = state.xp;
  if (stEl) stEl.textContent = `${state.streak} 🔥`;
  if (dyEl) dyEl.textContent = state.dailyCount;
  if (dyGoalEl) dyGoalEl.textContent = `${state.dailyCount}/10`;
  if (dyFillEl && dyFillEl.style) dyFillEl.style.width = `${dailyPct}%`;
  if (dyRingEl && dyRingEl.style) {
    dyRingEl.style.strokeDashoffset = (106.81 * (1 - dailyPct / 100)).toFixed(2);
    dyRingEl.style.stroke = dailyPct >= 100 ? 'var(--success)' : 'var(--primary)';
  }

  if (masthead) {
    const isFullMast = state.showVitrina || state.activeTab === 'kompass' || state.activeTab === 'fund_kompass';
    masthead.dataset.mode = isFullMast ? 'full' : 'focus';
  }

  const rankEl = document.getElementById('header-rank-pill');
  if (rankEl) rankEl.textContent = `${rank.current.icon} ${rank.current.title}`;

  const mixCountEl = document.getElementById('tagesmix-header-count');
  if (mixCountEl) mixCountEl.textContent = String(state.stats.tagesMixSolved || 0);

  const fundCountEl = document.getElementById('fundamente-header-count');
  if (fundCountEl) fundCountEl.textContent = String(modRight('fundamente'));

  const bCount = Object.keys(state.stats.unlockedBadges || {}).length;
  const bEl = document.getElementById('badge-header-count');
  if (bEl) bEl.textContent = `${bCount}/${BADGES.length}`;

  const pEl = document.getElementById('perle-header-count');
  if (pEl) pEl.textContent = `${state.seenPerlen.length}/${SPRACHPERLEN.length}`;

  const mixBtn = document.getElementById('btn-tagesmix-open');
  if (mixBtn) mixBtn.classList.toggle('is-active', Boolean(state.isTagesMix && !state.showVitrina));

  const fundBtn = document.getElementById('btn-fundamente-open');
  if (fundBtn) fundBtn.classList.toggle('is-active', Boolean(state.isFundamente && !state.showVitrina));

  const vitBtn = document.getElementById('btn-badges-open');
  if (vitBtn) vitBtn.classList.toggle('is-active', Boolean(state.showVitrina));

  const modeBtn = document.getElementById('btn-mode-toggle');
  if (modeBtn) modeBtn.textContent = state.turboMode ? '⚡ 15s' : '🎓 Sin reloj';

  const spBtn = document.getElementById('btn-speed-toggle');
  if (spBtn) spBtn.textContent = `🎙️ ${state.ttsRate.toFixed(2).replace(/\.00$/, '.0')}x`;

  const sfxBtn = document.getElementById('btn-sfx-toggle');
  if (sfxBtn) sfxBtn.textContent = state.sfxEnabled ? '🔔' : '🔕';

  const thBtn = document.getElementById('btn-theme-toggle');
  if (thBtn) thBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';

  const conf = document.getElementById('reset-confirm-bar');
  if (conf) conf.classList.toggle('hidden', !state.confirmReset);

  // Module switcher (strictly the 6 numbered modules — NEVER Tages-Mix or Fundamente!)
  const switcher = document.getElementById('topic-switcher');
  if (switcher) {
    switcher.classList.toggle('is-expanded', Boolean(state.chaptersExpanded));
    switcher.innerHTML = MODULES.map((m, idx) => {
      const act = !state.isTagesMix && !state.isFundamente && !state.showVitrina && m.id === state.activeModuleId;
      const done = modRight(m.id);
      const num = String(idx + 1).padStart(2, '0');
      const cleanTitle = m.title.replace(/^\d+\.\s*/, '');
      return `
        <button type="button" data-mod-id="${m.id}"
          class="studio-chapter-btn ${act ? 'is-active' : ''}">
          <span class="studio-chapter-num">${num}</span>
          <span class="studio-chapter-title">${m.icon} ${escapeHtml(cleanTitle)}</span>
          <span class="studio-chapter-count">${done} ✓</span>
        </button>
      `;
    }).join('');
    switcher.querySelectorAll('[data-mod-id]').forEach(btn => {
      btn.addEventListener('click', () => switchModule(btn.dataset.modId));
    });
  }

  const expandBtn = document.getElementById('btn-chapters-expand');
  if (expandBtn) expandBtn.textContent = state.chaptersExpanded ? 'Compactar ▴' : 'Ver todos ▾';

  // Mastery micro-meters (hidden on standalone Vitrina / Tages-Mix panels)
  const masteryWrap = document.getElementById('mastery-wrap');
  const strip = document.getElementById('mastery-strip');
  const hideMeters = Boolean(state.showVitrina || state.isTagesMix);
  if (masteryWrap) masteryWrap.classList.toggle('hidden', hideMeters);
  if (strip) {
    if (hideMeters) {
      strip.innerHTML = '';
    } else {
      const cm = state.isFundamente ? FUNDAMENTE_META : currentModule();
      const tm = state.masteryByMod[cm.id] || {};
      strip.innerHTML = cm.skills.map(s => {
        const x = tm[s.id] || { right: 0, total: 0 };
        const pctNum = x.total > 0 ? Math.round((x.right / x.total) * 100) : 0;
        const pctTxt = x.total > 0 ? `${pctNum}%` : '—';
        return `
          <div class="studio-meter">
            <div class="studio-meter-top">
              <span class="studio-meter-name">
                <span class="studio-meter-dot" style="background: var(${s.colorVar})"></span>
                <span>${escapeHtml(s.label)}</span>
              </span>
              <span class="studio-meter-val tabular-nums">${x.right}/${x.total} (${pctTxt})</span>
            </div>
            <div class="studio-meter-track">
              <div class="studio-meter-fill" style="width: ${pctNum}%; background: var(${s.colorVar});"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }
}

function renderTabs() {
  const wrap = document.getElementById('studio-tabs-wrap');
  const nav = document.getElementById('nav-tabs');
  if (!nav) return;
  const hideTabs = Boolean(state.isTagesMix || state.showVitrina);
  if (wrap) wrap.classList.toggle('hidden', hideTabs);
  if (hideTabs) {
    nav.innerHTML = '';
    return;
  }
  const mod = state.isFundamente ? FUNDAMENTE_META : currentModule();
  if (!mod.tabs.some(t => t.id === state.activeTab)) state.activeTab = mod.tabs[0].id;
  nav.innerHTML = mod.tabs.map(t => {
    const act = t.id === state.activeTab;
    return `<button type="button" data-tab="${t.id}" class="studio-tab-btn ${act ? 'is-active' : ''}">${t.label}</button>`;
  }).join('');
  nav.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

function switchModule(modId) {
  clearAllTimers();
  stopDeAudio();
  state.showVitrina = false;
  state.isTagesMix = false;
  state.isFundamente = false;
  state.activeModuleId = modId;
  state.lastModuleId = modId;
  const mod = currentModule();
  state.activeTab = mod.tabs[0].id;
  state.activeDrill = null;
  state.activeMirror = null;
  state.activeMixer = null;
  resetDrillCard();
  saveState();
  renderHeaderStats();
  renderTabs();
  renderView();
}

function openTagesMix() {
  clearAllTimers();
  stopDeAudio();
  state.showVitrina = false;
  state.isFundamente = false;
  if (state.isTagesMix) {
    switchModule(state.lastModuleId || 'partikeln');
    return;
  }
  state.isTagesMix = true;
  state.activeTab = 'tagesmix';
  state.activeDrill = null;
  state.drillReviewQueue = [];
  ensureDrillLoaded('tagesmix');
  renderHeaderStats();
  renderTabs();
  renderView();
}

function openFundamente() {
  clearAllTimers();
  stopDeAudio();
  state.showVitrina = false;
  state.isTagesMix = false;
  if (state.isFundamente) {
    switchModule(state.lastModuleId || 'partikeln');
    return;
  }
  state.isFundamente = true;
  state.activeTab = 'fund_kompass';
  state.activeDrill = null;
  state.drillReviewQueue = [];
  resetDrillCard();
  renderHeaderStats();
  renderTabs();
  renderView();
}

function switchTab(tabId) {
  clearAllTimers();
  stopDeAudio();
  state.showVitrina = false;
  state.isTagesMix = false;
  const isFundTab = FUNDAMENTE_META.tabs.some(t => t.id === tabId);
  state.isFundamente = isFundTab;
  state.activeTab = tabId;
  state.activeDrill = null;
  state.activeMirror = null;
  state.activeMixer = null;
  resetDrillCard();
  renderHeaderStats();
  renderTabs();
  renderView();
}

function renderView() {
  const c = document.getElementById('view-container');
  if (!c) return;
  if (state.showVitrina) { renderVitrina(c); return; }
  if (state.isTagesMix) { renderInfiniteDrill(c, 'tagesmix'); return; }
  if (state.activeTab === 'fund_kompass') { renderFundamenteKompass(c); return; }
  if (state.activeTab === 'kompass') renderKompass(c);
  else if (state.activeTab === 'fvg_mirror' || state.activeTab === 'syn_mirror') renderMirror(c, state.activeTab);
  else if (state.activeTab === 'konn_mixer') renderMixer(c);
  else if (state.activeTab === 'shadowing') renderShadowing(c);
  else if (state.activeTab === 'monolog') renderMonolog(c);
  else renderInfiniteDrill(c, state.activeTab);
}

// -------------------------------------------------------------------------
// VIEW 1B: FUNDAMENTE KOMPASS (A1 -> C2 MASTER TABLES)
// -------------------------------------------------------------------------
function renderFundamenteKompass(container) {
  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border-2 rounded-2xl p-4 sm:p-5 space-y-4" style="border-color: var(--tertiary);">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold uppercase tracking-wider" style="color: var(--tertiary);">🧱 Repaso Integral · A1 → C2</div>
            <h2 class="text-lg sm:text-xl font-bold">Tablas Maestras: Casos, Pronombres & Verbos trampa</h2>
            <p class="text-xs text-[var(--muted-foreground)]">Consultalas rápido antes de entrar a cualquier tanda infinita.</p>
          </div>
          <button type="button" id="btn-fund-back" class="studio-porcelain-pill studio-porcelain-sm">← Volver a B2→C2</button>
        </div>

        <div class="studio-spotlight p-4">
          <div class="studio-pill-row">
            ${FUNDAMENTE_META.tabs.filter(t => t.id !== 'fund_kompass').map(t => `
              <button type="button" data-fund-go="${t.id}" class="studio-porcelain-pill">
                ${t.label} →
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 class="text-sm sm:text-base font-bold">1. Los 4 Casos · Regla mnemotécnica RESE · NESE · MRMN · SRSR</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${KASUS_TABLE.map((k, idx) => `
            <div class="studio-kasus-card p-3.5 space-y-1.5" data-case="${idx % 4}">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold">${escapeHtml(k.kasus)}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-[var(--card)] border border-[var(--border)] text-xs font-bold" style="color: var(--chart-${(idx % 4) + 1});">${k.code}</span>
              </div>
              <div class="text-xs text-[var(--muted-foreground)]">
                💙 <strong>${k.m}</strong> · ❤️ <strong>${k.f}</strong> · 💚 <strong>${k.n}</strong> · 💛 <strong>${k.pl}</strong>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 class="text-sm sm:text-base font-bold">2. Pronombres personales y reflexivos (Nom / Akk / Dat / Refl.)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          ${PRONOMEN_TABLE.map(p => `
            <div class="studio-ref-card p-3 space-y-0.5">
              <div class="text-xs font-bold text-[var(--primary)]">${escapeHtml(p.nom)}</div>
              <div class="text-xs">Akk: <strong>${escapeHtml(p.akk)}</strong> · Dat: <strong>${escapeHtml(p.dat)}</strong></div>
              <div class="text-xs text-[var(--muted-foreground)]">Refl: ${escapeHtml(p.refl)} · ${escapeHtml(p.note)}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <h3 class="text-sm sm:text-base font-bold">3. Pares trampa: ¿Akkusativ o Dativ?</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${DATIV_AKK_VERBS_REF.map(row => `
            <div class="studio-ref-card p-3 space-y-1.5">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span><strong>${escapeHtml(row.akk)}:</strong> ${escapeHtml(row.akkEx)}</span>
                ${guideBtn(row.akkEx)}
              </div>
              <div class="flex items-center justify-between gap-2 text-xs">
                <span><strong>${escapeHtml(row.dat)}:</strong> ${escapeHtml(row.datEx)}</span>
                ${guideBtn(row.datEx)}
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
  const bk = document.getElementById('btn-fund-back');
  if (bk) bk.addEventListener('click', () => switchModule(state.lastModuleId || 'partikeln'));
  container.querySelectorAll('[data-fund-go]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.fundGo));
  });
  container.querySelectorAll('[data-speak]').forEach(btn => {
    btn.addEventListener('click', () => speakDe(btn.dataset.speak));
  });
}

// -------------------------------------------------------------------------
// VIEW 1: KOMPASS (HIGH-SIGNAL B2 -> C2 CHEATSHEET)
// -------------------------------------------------------------------------
function guideBtn(text) {
  return `<button type="button" data-speak="${escapeHtml(text)}" class="studio-audio-btn" title="Escuchar pronunciación" aria-label="Escuchar pronunciación">🔊</button>`;
}

function renderKompass(container) {
  const m = state.activeModuleId;
  let bodyHtml = '';
  if (m === 'partikeln') {
    bodyHtml = `
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        ${PARTIKEL_REF.map(p => `
          <div class="studio-ref-card p-3.5 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="studio-de-head text-base text-[var(--primary)]">${escapeHtml(p.p)}</span>
              ${guideBtn(p.ex)}
            </div>
            <div class="text-xs font-semibold">${escapeHtml(p.tone)}</div>
            <div class="text-xs text-[var(--muted-foreground)]">EN: ${escapeHtml(p.en)}</div>
            <div class="studio-ref-divider"></div>
            <div class="text-xs font-bold">${escapeHtml(p.ex)}</div>
            <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(p.es)}</div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (m === 'fvg') {
    bodyHtml = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        ${FVG_BANK.map(f => `
          <div class="studio-ref-card p-3.5 flex items-start justify-between gap-2">
            <div class="space-y-1 min-w-0">
              <div class="studio-de-head text-sm">${escapeHtml(f.noun)} ${escapeHtml(f.verb)} <span class="text-[var(--primary)]">${escapeHtml(f.prep)}</span> <span class="text-xs font-medium text-[var(--muted-foreground)]">(${escapeHtml(f.caseTag)})</span></div>
              <div class="text-xs text-[var(--muted-foreground)]">B2: ${escapeHtml(f.simple)} · ES: ${escapeHtml(f.es)}</div>
              <div class="studio-ref-divider"></div>
              <div class="text-xs">${escapeHtml(f.fullEx)}</div>
            </div>
            ${guideBtn(f.fullEx)}
          </div>
        `).join('')}
      </div>
    `;
  } else if (m === 'konnektoren') {
    bodyHtml = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        ${KONNEKTOR_DRILLS.slice(0, 12).map(k => `
          <div class="studio-ref-card p-3.5 flex items-start justify-between gap-2">
            <div class="space-y-1 min-w-0">
              <div class="text-xs font-bold text-[var(--primary)]">${escapeHtml(k.tag)} · ${escapeHtml(k.ans)}</div>
              <div class="text-xs font-bold">${escapeHtml(k.full)}</div>
              <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(k.trick)}</div>
            </div>
            ${guideBtn(k.full)}
          </div>
        `).join('')}
      </div>
    `;
  } else if (m === 'c1_syntax') {
    bodyHtml = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        ${SYNTAX_MIRROR.map(s => `
          <div class="studio-ref-card p-3.5 space-y-1.5">
            <div class="text-xs text-[var(--muted-foreground)]">B2: ${escapeHtml(s.src)}</div>
            <div class="flex items-start justify-between gap-2">
              <div class="text-xs sm:text-sm font-bold text-[var(--primary)]">C1: ${escapeHtml(s.c1)}</div>
              ${guideBtn(s.c1)}
            </div>
            <div class="text-xs text-[var(--muted-foreground)]">💡 ${escapeHtml(s.hint)}</div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (m === 'rektion') {
    bodyHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        ${REKTION_BANK.map(r => `
          <div class="studio-ref-card p-3 space-y-0.5">
            <div class="text-xs sm:text-sm font-bold">${escapeHtml(r.inf)} <span class="text-[var(--primary)]">${escapeHtml(r.prep)}</span> + ${r.cas === 'A' ? 'Akk.' : 'Dat.'}</div>
            <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(r.es)}</div>
            <div class="text-xs font-semibold">${escapeHtml(r.wo)}? → ${escapeHtml(r.da)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  const mod = currentModule();
  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">🧭 Kompass · Resumen accionable</div>
            <h2 class="text-lg sm:text-xl font-bold">${mod.icon} ${escapeHtml(mod.title)}</h2>
          </div>
          <button type="button" id="btn-kompass-go" class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">
            Empezar práctica (∞) →
          </button>
        </div>
        ${bodyHtml}
      </section>
    </div>
  `;
  container.querySelectorAll('[data-speak]').forEach(btn => {
    btn.addEventListener('click', () => speakDe(btn.dataset.speak));
  });
  const goBtn = document.getElementById('btn-kompass-go');
  if (goBtn) goBtn.addEventListener('click', () => switchTab(mod.tabs[1].id));
}

// -------------------------------------------------------------------------
// VIEW 2: UNIFIED INFINITE DRILL ENGINE (+ TAGES-MIX INTERLEAVING)
// -------------------------------------------------------------------------
function renderInfiniteDrill(container, tabId) {
  ensureDrillLoaded(tabId);
  const item = state.activeDrill;
  if (!item) return;
  const resolved = state.drillResolved;
  const modMeta = item.moduleId === 'fundamente' ? FUNDAMENTE_META : (MODULES.find(m => m.id === item.moduleId) || MODULES[0]);
  const isMega = tabId === 'fund_megamix';

  const winText = resolved && item.options[item.correct] ? item.options[item.correct] : '';
  const heroDeHtml = formatDePrompt(resolved ? item.speakDe : item.promptDe, { resolved, answer: winText });

  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border-2 rounded-2xl p-5 sm:p-6 space-y-4 ${resolved ? 'studio-drill-solved' : ''}" style="border-color: ${resolved ? 'var(--success)' : (state.drillOttoHint ? 'var(--accent-gold)' : 'var(--glass-stroke)')};">
        <div class="studio-drill-meta">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm font-bold">${state.isTagesMix ? '⚡ Tages-Mix (∞)' : (isMega ? '🌍 Mega-Mix A1 → C2 (∞)' : `${modMeta.icon} ${escapeHtml(modMeta.shortTitle)} (∞)`)}</span>
            ${item.cefr ? `<span class="px-2 py-0.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold">${escapeHtml(item.cefr)}</span>` : ''}
            ${(state.isTagesMix || isMega) ? `<span class="px-2.5 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-semibold">${modMeta.icon} ${escapeHtml(modMeta.shortTitle)}</span>` : ''}
            <span class="px-2.5 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold text-[var(--primary)]">${escapeHtml(item.tag)}</span>
            ${state.drillIsReview ? `<span class="studio-pill-accent px-2.5 py-0.5 rounded-full text-xs font-bold">🔁 Revancha espaciada</span>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs">
            ${state.turboMode && !resolved ? `<span id="turbo-badge" class="px-2.5 py-1 rounded-full border font-bold tabular-nums" style="border-color: var(--warning); background: var(--accent-gold-bg); color: var(--warning);">⏱️ ${state.qTimerSeconds}s</span>` : ''}
            <span class="px-2.5 py-1 rounded-full bg-[var(--secondary)] border border-[var(--border)] font-bold tabular-nums">Reto #${state.drillCount}</span>
            ${state.drillReviewQueue.length > 0 ? `<span class="px-2.5 py-1 rounded-full bg-[var(--secondary)] border border-[var(--border)] font-bold tabular-nums">🔁 ${state.drillReviewQueue.length}</span>` : ''}
            <button type="button" id="btn-drill-note-toggle" class="studio-porcelain-pill studio-porcelain-sm">
              ${state.drillShowNote ? '🙈 Nota' : '💡 Nota C1'}
            </button>
            ${(state.isTagesMix || state.isFundamente) ? `<button type="button" id="btn-mix-exit" class="studio-porcelain-pill studio-porcelain-sm">← Volver</button>` : ''}
          </div>
        </div>

        <div class="text-xs sm:text-sm text-[var(--muted-foreground)] text-center">${escapeHtml(item.context)}</div>

        <div class="studio-spotlight p-5 sm:p-6 space-y-2.5 text-center">
          <div class="studio-de-hero">${heroDeHtml}</div>
          <div class="text-xs sm:text-sm text-[var(--muted-foreground)]">💬 ${escapeHtml(item.promptEs)}</div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${item.options.map((opt, idx) => {
            const isW = state.drillWrong.includes(idx);
            const isR = resolved && idx === item.correct;
            return `
              <button type="button" data-drill-opt="${idx}" ${(resolved || isW) ? 'disabled' : ''}
                class="studio-opt-btn transition ${isW ? 'opacity-40' : ''}"
                style="border-color: ${isR ? 'var(--success)' : (isW ? 'var(--error)' : 'var(--glass-stroke)')}; background: ${isR ? 'var(--success-container)' : (isW ? 'var(--error-container)' : 'var(--glass-pill)')};">
                <span class="inline-flex items-center min-w-0"><kbd class="studio-kbd ${isR ? 'is-right' : (isW ? 'is-wrong' : '')}">${idx + 1}</kbd><span>${escapeHtml(opt)}</span></span>
                ${isR ? '<span style="color: var(--success);">✓</span>' : (isW ? '<span style="color: var(--error);">✕</span>' : '')}
              </button>
            `;
          }).join('')}
        </div>

        ${!resolved ? `<div class="studio-shortcut-hint">Atajos de teclado: <strong>1–4</strong> responder · <strong>Enter</strong> siguiente</div>` : ''}

        ${state.drillOttoHint && !resolved ? `
          <div class="studio-callout-otto p-4 flex items-start gap-3 anim-pop studio-shake">
            <div class="shrink-0">${renderOttoSvg('thinking', 50)}</div>
            <div class="space-y-1">
              <div class="text-xs font-bold uppercase tracking-wider" style="color: var(--accent-gold);">🦉 Pista de Otto · Segundo intento</div>
              <p class="text-xs sm:text-sm leading-relaxed">${escapeHtml(state.drillOttoHint)}</p>
              <div class="text-xs text-[var(--muted-foreground)]">Esta tarjeta volverá en 2 turnos para consolidar el patrón.</div>
            </div>
          </div>
        ` : ''}

        ${(state.drillShowNote || resolved) ? `
          <div class="${resolved ? 'studio-callout-success' : 'studio-callout-info'} p-4 space-y-1 anim-pop">
            <div class="text-xs font-bold uppercase tracking-wider" style="color: ${resolved ? 'var(--success)' : 'var(--primary)'};">
              ${resolved ? (state.drillFirstFail ? '🦉 ¡Rescatada con Otto! · ' : '✅ ¡Impecable! · ') : ''}🧠 ${escapeHtml(item.trickTitle)}
            </div>
            <p class="text-xs sm:text-sm leading-relaxed">${escapeHtml(item.trickText)}</p>
          </div>
        ` : ''}

        ${resolved ? `
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" id="btn-drill-speak" class="studio-porcelain-pill">🔊 Escuchar (${state.ttsRate}x)</button>
            <button type="button" id="btn-drill-next" class="px-4 py-2.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">Siguiente reto →</button>
          </div>
        ` : ''}
      </section>
    </div>
  `;

  container.querySelectorAll('[data-drill-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sp = handleDrillChoice(Number(btn.dataset.drillOpt), tabId, container);
      if (sp) speakDe(sp);
    });
  });
  const noteBtn = document.getElementById('btn-drill-note-toggle');
  if (noteBtn) noteBtn.addEventListener('click', () => { state.drillShowNote = !state.drillShowNote; renderInfiniteDrill(container, tabId); });
  const spBtn = document.getElementById('btn-drill-speak');
  if (spBtn) spBtn.addEventListener('click', () => speakDe(item.speakDe));
  const nxBtn = document.getElementById('btn-drill-next');
  if (nxBtn) nxBtn.addEventListener('click', () => nextDrillCard(tabId, container));
  const exBtn = document.getElementById('btn-mix-exit');
  if (exBtn) exBtn.addEventListener('click', () => switchModule(state.lastModuleId || 'partikeln'));
}

// -------------------------------------------------------------------------
// VIEW 3: MIRROR B2 -> C1 (REGISTER & COMPRESSION TRANSFORMATION)
// -------------------------------------------------------------------------
function renderMirror(container, tabId) {
  if (!state.activeMirror) {
    state.activeMirror = tabId === 'fvg_mirror' ? nextFvgMirror(state.seenKeys) : nextSyntaxMirror(state.seenKeys);
    state.mirrorWrong = [];
    state.mirrorFirstFail = false;
    state.mirrorResolved = false;
    state.mirrorOttoHint = null;
  }
  const m = state.activeMirror;
  const resolved = state.mirrorResolved;

  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border-2 rounded-2xl p-5 sm:p-6 space-y-4 ${resolved ? 'studio-drill-solved' : ''}" style="border-color: ${resolved ? 'var(--success)' : 'var(--glass-stroke)'};">
        <div class="studio-drill-meta">
          <span class="px-2.5 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold text-[var(--primary)]">${escapeHtml(m.tag)}</span>
          <span class="text-xs font-bold text-[var(--muted-foreground)] tabular-nums">Transformación #${state.mirrorCount}</span>
        </div>

        <div class="studio-spotlight p-5 sm:p-6 space-y-1.5 text-center">
          <div class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Nivel B2 (original)</div>
          <div class="studio-de-hero">${escapeHtml(m.sourceDe)}</div>
          <div class="text-xs text-[var(--muted-foreground)]">🎯 ${escapeHtml(m.targetHint)}</div>
        </div>

        <div class="space-y-2">
          ${m.options.map((opt, idx) => {
            const isW = state.mirrorWrong.includes(idx);
            const isR = resolved && idx === m.correct;
            return `
              <button type="button" data-mir-opt="${idx}" ${(resolved || isW) ? 'disabled' : ''}
                class="studio-opt-btn transition ${isW ? 'opacity-40' : ''}"
                style="border-color: ${isR ? 'var(--success)' : (isW ? 'var(--error)' : 'var(--glass-stroke)')}; background: ${isR ? 'var(--success-container)' : (isW ? 'var(--error-container)' : 'var(--glass-pill)')};">
                <span class="inline-flex items-center min-w-0"><kbd class="studio-kbd ${isR ? 'is-right' : (isW ? 'is-wrong' : '')}">${idx + 1}</kbd><span>${escapeHtml(opt)}</span></span>
                ${isR ? '<span style="color: var(--success);">✓</span>' : (isW ? '<span style="color: var(--error);">✕</span>' : '')}
              </button>
            `;
          }).join('')}
        </div>

        ${state.mirrorOttoHint && !resolved ? `
          <div class="studio-callout-otto p-3.5 flex items-start gap-3 studio-shake">
            <div class="shrink-0">${renderOttoSvg('thinking', 46)}</div>
            <p class="text-xs sm:text-sm leading-relaxed"><strong>Otto:</strong> ${escapeHtml(state.mirrorOttoHint)}</p>
          </div>
        ` : ''}

        ${resolved ? `
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" id="btn-mir-speak" class="studio-porcelain-pill">🔊 Escuchar C1</button>
            <button type="button" id="btn-mir-next" class="px-4 py-2.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">Siguiente transformación →</button>
          </div>
        ` : ''}
      </section>
    </div>
  `;

  container.querySelectorAll('[data-mir-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.mirOpt);
      if (idx !== m.correct) {
        state.mirrorWrong.push(idx);
        const first = !state.mirrorFirstFail;
        state.mirrorFirstFail = true;
        state.mirrorOttoHint = m.ottoHint;
        if (first) recordAttempt({ moduleId: m.moduleId, skillId: m.skillId, isCorrect: false });
        playChime(false);
        renderHeaderStats();
        renderMirror(container, tabId);
      } else {
        state.mirrorResolved = true;
        state.mirrorOttoHint = null;
        recordAttempt({ moduleId: m.moduleId, skillId: m.skillId, isCorrect: true, isRescue: state.mirrorFirstFail, isMirror: true });
        playChime(true);
        speakDe(m.speakDe);
        renderHeaderStats();
        renderMirror(container, tabId);
      }
    });
  });
  const sp = document.getElementById('btn-mir-speak');
  if (sp) sp.addEventListener('click', () => speakDe(m.speakDe));
  const nx = document.getElementById('btn-mir-next');
  if (nx) nx.addEventListener('click', () => {
    state.activeMirror = null;
    state.mirrorCount += 1;
    renderMirror(container, tabId);
  });
}

// -------------------------------------------------------------------------
// VIEW 4: C1 SATZ-MIXER
// -------------------------------------------------------------------------
function initMixerCard() {
  const m = nextKonnektorMixer(state.seenKeys);
  state.activeMixer = m;
  state.mixAvailable = shuffleArr(m.tokens.map((t, i) => ({ id: i, text: t })));
  state.mixPlaced = [];
  state.mixStatus = null;
  state.mixFirstFail = false;
  state.mixOttoHint = null;
}

function renderMixer(container) {
  if (!state.activeMixer) initMixerCard();
  const m = state.activeMixer;
  const done = state.mixStatus === 'correct';

  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border-2 rounded-2xl p-5 sm:p-6 space-y-4 ${done ? 'studio-drill-solved' : ''}" style="border-color: ${done ? 'var(--success)' : (state.mixStatus === 'wrong' ? 'var(--error)' : 'var(--glass-stroke)')};">
        <div class="studio-drill-meta">
          <span class="text-sm font-bold">🧩 Satz-Mixer C1 · Orden y Satzklammer</span>
          <span class="text-xs font-bold text-[var(--muted-foreground)] tabular-nums">${state.mixPlaced.length}/${m.tokens.length} fichas · Frase #${state.mixCount}</span>
        </div>
        <div class="text-xs sm:text-sm text-[var(--muted-foreground)] text-center">${escapeHtml(m.hint)} · <em>${escapeHtml(m.es)}</em></div>

        <div class="studio-spotlight p-4 min-h-16 studio-pill-row">
          ${state.mixPlaced.length === 0 ? `<span class="text-xs text-[var(--muted-foreground)]">Tocá las fichas abajo en orden...</span>` : state.mixPlaced.map((tok, i) => `
            <button type="button" data-unplace="${i}" ${done ? 'disabled' : ''} class="studio-porcelain-pill is-active">${escapeHtml(tok.text)}</button>
          `).join('')}
        </div>

        <div class="studio-pill-row">
          ${state.mixAvailable.map((tok, i) => `
            <button type="button" data-place="${i}" ${done ? 'disabled' : ''} class="studio-porcelain-pill">${escapeHtml(tok.text)}</button>
          `).join('')}
        </div>

        ${state.mixOttoHint && !done ? `
          <div class="studio-callout-otto p-3.5 flex items-start gap-2.5 text-xs">
            <div class="shrink-0">${renderOttoSvg('thinking', 40)}</div>
            <p>${escapeHtml(state.mixOttoHint)}</p>
          </div>
        ` : ''}

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <div class="flex items-center gap-2">
            <button type="button" id="btn-mix-clear" ${done ? 'disabled' : ''} class="studio-porcelain-pill studio-porcelain-sm">Limpiar</button>
            <button type="button" id="btn-mix-check" ${(done || state.mixAvailable.length > 0) ? 'disabled' : ''} class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-40">Comprobar ✓</button>
          </div>
          ${done ? `
            <div class="flex items-center gap-2">
              <button type="button" id="btn-mix-speak" class="studio-porcelain-pill studio-porcelain-sm">🔊 Escuchar</button>
              <button type="button" id="btn-mix-next" class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer">Siguiente →</button>
            </div>
          ` : ''}
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-place]').forEach(b => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.place);
      const tok = state.mixAvailable.splice(i, 1)[0];
      state.mixPlaced.push(tok);
      state.mixStatus = null;
      renderMixer(container);
    });
  });
  container.querySelectorAll('[data-unplace]').forEach(b => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.unplace);
      const tok = state.mixPlaced.splice(i, 1)[0];
      state.mixAvailable.push(tok);
      state.mixStatus = null;
      renderMixer(container);
    });
  });
  const clr = document.getElementById('btn-mix-clear');
  if (clr) clr.addEventListener('click', () => {
    state.mixAvailable = shuffleArr(m.tokens.map((t, i) => ({ id: i, text: t })));
    state.mixPlaced = [];
    state.mixStatus = null;
    renderMixer(container);
  });
  const chk = document.getElementById('btn-mix-check');
  if (chk) chk.addEventListener('click', () => {
    const attempt = state.mixPlaced.map(x => x.text).join(' ');
    if (m.solutions.includes(attempt)) {
      state.mixStatus = 'correct';
      state.mixOttoHint = null;
      recordAttempt({ moduleId: 'konnektoren', skillId: 'konn-c1', isCorrect: true, isRescue: state.mixFirstFail, isMixer: true });
      playChime(true);
      speakDe(m.speakDe);
    } else {
      state.mixStatus = 'wrong';
      if (!state.mixFirstFail) {
        state.mixFirstFail = true;
        recordAttempt({ moduleId: 'konnektoren', skillId: 'konn-c1', isCorrect: false });
      }
      state.mixOttoHint = `Cuidá la posición del verbo (al final en subordinadas, Pos. 2 tras adverbio/preposición). Primera palabra: «${m.solutions[0].split(' ')[0]}».`;
      playChime(false);
    }
    renderHeaderStats();
    renderMixer(container);
  });
  const sp = document.getElementById('btn-mix-speak');
  if (sp) sp.addEventListener('click', () => speakDe(m.speakDe));
  const nx = document.getElementById('btn-mix-next');
  if (nx) nx.addEventListener('click', () => { state.mixCount += 1; initMixerCard(); renderMixer(container); });
}

// -------------------------------------------------------------------------
// VIEW 5: SHADOWING-STUDIO (DUAL NEURAL VOICES + MIC SELF-PLAYBACK)
// -------------------------------------------------------------------------
function renderShadowing(container) {
  const tr = SHADOWING_TRACKS[state.shadowIdx % SHADOWING_TRACKS.length];
  const doneIds = state.stats.shadowDoneIds || [];
  const isDone = doneIds.includes(tr.id);

  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">🎧 Shadowing-Studio · Ritmo y prosodia nativa</div>
            <h2 class="text-lg sm:text-xl font-bold">${tr.title} <span class="text-xs px-2 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)]">${tr.level} · ${tr.category}</span></h2>
          </div>
          <span class="text-xs font-bold tabular-nums">${doneIds.length}/${SHADOWING_TRACKS.length} dominadas</span>
        </div>

        <div class="studio-track-strip" role="navigation" aria-label="Selector rápido de pistas">
          ${SHADOWING_TRACKS.map((t, idx) => {
            const cur = idx === (state.shadowIdx % SHADOWING_TRACKS.length);
            const dn = doneIds.includes(t.id);
            return `<button type="button" data-sh-jump="${idx}" class="studio-track-dot ${cur ? 'is-current' : (dn ? 'is-done' : '')}" title="${escapeHtml(t.title)}">${String(idx + 1).padStart(2, '0')}</button>`;
          }).join('')}
        </div>

        <div class="studio-spotlight p-5 sm:p-6 space-y-2.5 text-center">
          <div class="studio-de-hero">${formatProsodyText(tr.prosodyText)}</div>
          <div class="text-xs sm:text-sm text-[var(--muted-foreground)]">💬 ${escapeHtml(tr.esHint)}</div>
          <div class="text-xs font-semibold text-[var(--primary)]">🎯 Foco: ${escapeHtml(tr.focusNote)}</div>
        </div>

        <div class="studio-pill-row">
          <button type="button" id="btn-sh-play" class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">🔊 Reproducir modelo</button>
          <button type="button" id="btn-sh-slow" class="studio-porcelain-pill">🐢 0.85x</button>
          <button type="button" id="btn-sh-fast" class="studio-porcelain-pill">⚡ 1.15x</button>
          <button type="button" id="btn-sh-rec" class="studio-porcelain-pill" style="border-color: ${state.shadowRecording ? 'var(--error)' : 'var(--border)'}; background: ${state.shadowRecording ? 'var(--error-container)' : 'var(--card)'};">
            ${state.shadowRecording ? '⏹️ Detener grabación' : '🎙️ Grabar y comparar'}
          </button>
          <button type="button" id="btn-sh-done" class="studio-porcelain-pill" style="border-color: ${isDone ? 'var(--success)' : 'var(--border)'}; background: ${isDone ? 'var(--success-container)' : 'var(--card)'};">
            ${isDone ? '✅ Dominada' : '○ Marcar dominada (+20 XP)'}
          </button>
        </div>

        ${state.shadowMicError ? `<div class="text-xs font-semibold text-center" style="color: var(--error);">⚠️ ${escapeHtml(state.shadowMicError)}</div>` : ''}
        ${state.shadowRecordUrl ? `
          <div class="studio-ref-card p-3 space-y-1">
            <div class="text-xs font-bold">Tu última grabación (comparala con el modelo):</div>
            <audio controls src="${state.shadowRecordUrl}" class="w-full"></audio>
          </div>
        ` : ''}

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <button type="button" id="btn-sh-prev" class="studio-porcelain-pill studio-porcelain-sm">← Anterior</button>
          <span class="text-xs text-[var(--muted-foreground)] tabular-nums">Pista ${state.shadowIdx + 1}/${SHADOWING_TRACKS.length}</span>
          <button type="button" id="btn-sh-next" class="px-3.5 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold cursor-pointer">Siguiente →</button>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-sh-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopDeAudio();
      state.shadowIdx = Number(btn.dataset.shJump);
      renderShadowing(container);
    });
  });
  document.getElementById('btn-sh-play').addEventListener('click', () => speakDe(tr.cleanText));
  document.getElementById('btn-sh-slow').addEventListener('click', () => speakDe(tr.cleanText, { rate: 0.85 }));
  document.getElementById('btn-sh-fast').addEventListener('click', () => speakDe(tr.cleanText, { rate: 1.15 }));
  document.getElementById('btn-sh-rec').addEventListener('click', () => toggleVoiceRecord('shadow', () => renderShadowing(container)));
  document.getElementById('btn-sh-done').addEventListener('click', () => {
    if (!state.stats.shadowDoneIds.includes(tr.id)) {
      state.stats.shadowDoneIds.push(tr.id);
      recordAttempt({ moduleId: 'sprechen', skillId: 'spr-shadow', isCorrect: true, xpOverride: 20 });
      playChime(true);
      renderHeaderStats();
    }
    renderShadowing(container);
  });
  document.getElementById('btn-sh-prev').addEventListener('click', () => {
    stopDeAudio();
    state.shadowIdx = (state.shadowIdx - 1 + SHADOWING_TRACKS.length) % SHADOWING_TRACKS.length;
    renderShadowing(container);
  });
  document.getElementById('btn-sh-next').addEventListener('click', () => {
    stopDeAudio();
    state.shadowIdx = (state.shadowIdx + 1) % SHADOWING_TRACKS.length;
    renderShadowing(container);
  });
}

// -------------------------------------------------------------------------
// VIEW 6: 90s-MONOLOG (PUSHED OUTPUT WITH 3 RANDOM C1 CONSTRAINTS)
// -------------------------------------------------------------------------
function renderMonolog(container) {
  if (!state.monologMission) {
    state.monologMission = nextMonologMission(state.seenKeys);
    state.monologChecked = {};
    state.monologSeconds = 90;
  }
  const mm = state.monologMission;
  const allChecked = mm.constraints.every(c => state.monologChecked[c.id]);
  const monoDash = (201.06 * (1 - Math.max(0, Math.min(90, state.monologSeconds)) / 90)).toFixed(2);
  const monoColor = state.monologSeconds <= 15 ? 'var(--tertiary)' : (state.monologSeconds <= 30 ? 'var(--accent-gold)' : 'var(--primary)');

  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border-2 rounded-2xl p-5 sm:p-6 space-y-4" style="border-color: var(--primary);">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">🎤 90s-Monolog · Pushed Output (190.000+ retos)</div>
            <h2 class="text-lg sm:text-xl font-bold">Hablá 90 segundos cumpliendo las 3 restricciones C1</h2>
          </div>
          <div class="studio-timer-ring-wrap" aria-label="Tiempo restante">
            <svg class="studio-timer-ring-svg" viewBox="0 0 76 76" aria-hidden="true">
              <circle class="studio-timer-ring-bg" cx="38" cy="38" r="32" />
              <circle id="monolog-ring-arc" class="studio-timer-ring-arc" cx="38" cy="38" r="32" style="stroke-dashoffset: ${monoDash}; stroke: ${monoColor};" />
            </svg>
            <span id="monolog-timer" class="studio-timer-ring-label tabular-nums">${state.monologSeconds}s</span>
          </div>
        </div>

        <div class="studio-spotlight p-5 sm:p-6 text-center">
          <div class="studio-de-hero">${escapeHtml(mm.prompt)}</div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          ${mm.constraints.map(c => {
            const checked = Boolean(state.monologChecked[c.id]);
            return `
              <button type="button" data-mc="${c.id}"
                class="studio-ref-card text-left p-3.5 border-2 space-y-1 cursor-pointer transition"
                style="border-color: ${checked ? 'var(--success)' : 'var(--border)'}; background: ${checked ? 'var(--success-container)' : 'var(--card)'};">
                <div class="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider" style="color: ${checked ? 'var(--success)' : 'var(--primary)'};">
                  <span>${escapeHtml(c.type)}</span>
                  <span>${checked ? '✓' : '○'}</span>
                </div>
                <div class="text-sm font-bold">${escapeHtml(c.text)}</div>
                <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(c.tip)}</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="studio-pill-row">
          <button type="button" id="btn-mo-timer" class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">
            ${state.monologRunning ? '⏸️ Pausar reloj' : '▶️ Arrancar 90s'}
          </button>
          <button type="button" id="btn-mo-rec" class="studio-porcelain-pill" style="border-color: ${state.monologRecording ? 'var(--error)' : 'var(--border)'}; background: ${state.monologRecording ? 'var(--error-container)' : 'var(--card)'};">
            ${state.monologRecording ? '⏹️ Detener grabación' : '🎙️ Grabar mi monólogo'}
          </button>
          <button type="button" id="btn-mo-complete" class="studio-porcelain-pill" style="border-color: ${allChecked ? 'var(--success)' : 'var(--border)'}; background: ${allChecked ? 'var(--success-container)' : 'var(--card)'};">
            ✅ Completado (+30 XP)
          </button>
          <button type="button" id="btn-mo-new" class="studio-porcelain-pill">
            🎲 Nuevo reto oral
          </button>
        </div>

        ${state.monologMicError ? `<div class="text-xs font-semibold text-center" style="color: var(--error);">⚠️ ${escapeHtml(state.monologMicError)}</div>` : ''}
        ${state.monologRecordUrl ? `
          <div class="studio-ref-card p-3 space-y-1">
            <div class="text-xs font-bold">Escuchate para detectar qué podés comprimir a C1:</div>
            <audio controls src="${state.monologRecordUrl}" class="w-full"></audio>
          </div>
        ` : ''}
      </section>
    </div>
  `;

  container.querySelectorAll('[data-mc]').forEach(b => {
    b.addEventListener('click', () => {
      state.monologChecked[b.dataset.mc] = !state.monologChecked[b.dataset.mc];
      renderMonolog(container);
    });
  });
  document.getElementById('btn-mo-timer').addEventListener('click', () => {
    if (state.monologRunning) {
      clearMonologTimer();
    } else {
      state.monologRunning = true;
      state.monologInterval = setInterval(() => {
        state.monologSeconds -= 1;
        const el = document.getElementById('monolog-timer');
        if (el) el.textContent = `${state.monologSeconds}s`;
        const arc = document.getElementById('monolog-ring-arc');
        if (arc && arc.style) {
          arc.style.strokeDashoffset = (201.06 * (1 - Math.max(0, Math.min(90, state.monologSeconds)) / 90)).toFixed(2);
          arc.style.stroke = state.monologSeconds <= 15 ? 'var(--tertiary)' : (state.monologSeconds <= 30 ? 'var(--accent-gold)' : 'var(--primary)');
        }
        if (state.monologSeconds <= 0) {
          clearMonologTimer();
          playChime(true);
          showToast('⏱️ ¡90 segundos cumplidos! Escuchate y marcá Completado.');
          renderMonolog(container);
        }
      }, 1000);
    }
    renderMonolog(container);
  });
  document.getElementById('btn-mo-rec').addEventListener('click', () => toggleVoiceRecord('monolog', () => renderMonolog(container)));
  document.getElementById('btn-mo-complete').addEventListener('click', () => {
    clearMonologTimer();
    state.stats.monologCount = (state.stats.monologCount || 0) + 1;
    recordAttempt({ moduleId: 'sprechen', skillId: 'spr-monolog', isCorrect: true, xpOverride: 30 });
    playChime(true);
    showToast('🎤 ¡Gran trabajo oral! +30 XP');
    renderHeaderStats();
    state.monologMission = nextMonologMission(state.seenKeys);
    state.monologChecked = {};
    state.monologSeconds = 90;
    renderMonolog(container);
  });
  document.getElementById('btn-mo-new').addEventListener('click', () => {
    clearMonologTimer();
    state.monologMission = nextMonologMission(state.seenKeys);
    state.monologChecked = {};
    state.monologSeconds = 90;
    renderMonolog(container);
  });
}

// -------------------------------------------------------------------------
// VIEW 7: VITRINA (RANKS, BADGES & MODULE MASTERY)
// -------------------------------------------------------------------------
function renderVitrina(container) {
  const rank = getRankInfo(state.xp);
  const unlocked = state.stats.unlockedBadges || {};
  const tierLabels = { bronze: 'Bronce', silver: 'Plata', gold: 'Oro', platinum: 'Platino' };

  container.innerHTML = `
    <div class="space-y-4 anim-pop">
      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            ${renderOttoSvg('proud', 56)}
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">Tu Progreso · B2 → C2</div>
              <h2 class="text-lg sm:text-xl font-bold">${rank.current.icon} ${escapeHtml(rank.current.title)} (${state.xp} XP)</h2>
              <div class="text-xs text-[var(--muted-foreground)]">${rank.next ? `Faltan ${rank.next.minXp - state.xp} XP para ${rank.next.title}` : '¡Rango máximo alcanzado!'}</div>
            </div>
          </div>
          <button type="button" id="btn-vit-close" class="studio-porcelain-pill studio-porcelain-sm">← Volver</button>
        </div>
        <div class="studio-rank-track">
          <div class="h-full rounded-full" style="width: ${rank.pct}%; background: linear-gradient(90deg, var(--primary) 0%, var(--chart-1) 52%, var(--accent-gold) 100%);"></div>
        </div>
        <div class="studio-vitrina-stats">
          <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${state.stats.totalCorrect || 0}</div><div class="studio-vitrina-lbl">Aciertos</div></div>
          <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${state.stats.maxStreak || 0}</div><div class="studio-vitrina-lbl">Racha máx.</div></div>
          <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${state.stats.ottoRescues || 0}</div><div class="studio-vitrina-lbl">Rescates Otto</div></div>
          <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${(state.stats.daysPracticed || []).length}</div><div class="studio-vitrina-lbl">Días activos</div></div>
          <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${(state.stats.shadowDoneIds || []).length}/${SHADOWING_TRACKS.length}</div><div class="studio-vitrina-lbl">Shadowing</div></div>
          <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${state.stats.monologCount || 0}</div><div class="studio-vitrina-lbl">Monólogos</div></div>
        </div>
      </section>

      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        ${BADGES.map(b => {
          const got = Boolean(unlocked[b.id]);
          const prog = Math.min(b.goal, b.getProgress(state.stats));
          const pct = Math.min(100, Math.round((prog / Math.max(1, b.goal)) * 100));
          return `
            <div class="studio-badge-card p-3.5 space-y-1.5 ${got ? 'is-unlocked' : 'opacity-70'}" data-tier="${b.tier || 'bronze'}">
              <div class="flex items-center justify-between gap-2">
                <span class="text-lg">${b.icon}</span>
                <div class="flex items-center gap-1.5">
                  <span class="studio-tier-pill">${tierLabels[b.tier] || 'Bronce'}</span>
                  <span class="text-xs font-bold tabular-nums">${got ? '✓' : `${prog}/${b.goal}`}</span>
                </div>
              </div>
              <div class="text-sm font-bold">${escapeHtml(b.title)}</div>
              <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(b.desc)}</div>
              <div class="studio-badge-track"><div class="studio-badge-fill" style="width: ${pct}%;"></div></div>
            </div>
          `;
        }).join('')}
      </section>
    </div>
  `;
  document.getElementById('btn-vit-close').addEventListener('click', () => {
    state.showVitrina = false;
    renderHeaderStats();
    renderTabs();
    renderView();
  });
}

// -------------------------------------------------------------------------
// GLOBAL LISTENERS & BOOT
// -------------------------------------------------------------------------
function bindGlobalControls() {
  const on = (id, ev, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(ev, fn);
  };
  on('btn-otto-mascot', 'click', triggerOttoMeme);
  on('btn-chapters-expand', 'click', () => {
    state.chaptersExpanded = !state.chaptersExpanded;
    renderHeaderStats();
  });
  on('btn-tagesmix-open', 'click', openTagesMix);
  on('btn-fundamente-open', 'click', openFundamente);
  on('btn-badges-open', 'click', () => {
    clearAllTimers();
    state.showVitrina = !state.showVitrina;
    renderHeaderStats();
    renderTabs();
    renderView();
  });
  on('btn-mode-toggle', 'click', () => {
    state.turboMode = !state.turboMode;
    clearQuestionTimer();
    saveState();
    renderHeaderStats();
    renderView();
  });
  on('btn-speed-toggle', 'click', () => {
    const rates = [0.85, 1.0, 1.15];
    const i = rates.indexOf(state.ttsRate);
    state.ttsRate = rates[(i + 1) % rates.length];
    saveState();
    renderHeaderStats();
  });
  on('btn-sfx-toggle', 'click', () => {
    state.sfxEnabled = !state.sfxEnabled;
    saveState();
    renderHeaderStats();
  });
  on('btn-theme-toggle', 'click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
    renderHeaderStats();
  });
  on('btn-perle-fact', 'click', openManualSprachperle);
  on('btn-install-app', 'click', () => {
    if (deferredInstallPrompt && typeof deferredInstallPrompt.prompt === 'function') {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice
        .then(() => { deferredInstallPrompt = null; })
        .catch(() => { deferredInstallPrompt = null; });
    } else {
      const guide = document.getElementById('install-guide-bar');
      if (guide) guide.classList.toggle('hidden');
    }
  });
  on('btn-install-guide-close', 'click', () => {
    const guide = document.getElementById('install-guide-bar');
    if (guide) guide.classList.add('hidden');
  });
  on('btn-reset-toggle', 'click', () => { state.confirmReset = !state.confirmReset; renderHeaderStats(); });
  on('btn-reset-cancel', 'click', () => { state.confirmReset = false; renderHeaderStats(); });
  on('btn-reset-confirm', 'click', resetAllHistory);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && (state.activePerle || state.perleAllSeen || state.activeOttoMeme)) {
      if (state.activeOttoMeme) { state.activeOttoMeme = null; stopDeAudio(); renderOttoMemePopup(); }
      if (state.activePerle || state.perleAllSeen) { state.activePerle = null; state.perleAllSeen = false; renderSprachperlePopup(); }
      return;
    }
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const b = document.querySelector(`[data-drill-opt="${idx}"]`) || document.querySelector(`[data-mir-opt="${idx}"]`);
      if (b && !b.disabled) b.click();
    } else if (e.key === 'Enter') {
      const n = document.getElementById('btn-drill-next') || document.getElementById('btn-mir-next') || document.getElementById('btn-mix-next');
      if (n) n.click();
    }
  });
}

let deferredInstallPrompt = null;
function initPwa() {
  try {
    const isStandalone = (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches)
      || (typeof navigator !== 'undefined' && navigator.standalone === true);
    const installBtn = document.getElementById('btn-install-app');
    if (installBtn && isStandalone) installBtn.classList.add('hidden');

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('beforeinstallprompt', e => {
        e.preventDefault();
        deferredInstallPrompt = e;
        if (installBtn && !isStandalone) installBtn.classList.remove('hidden');
      });
      window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        if (installBtn) installBtn.classList.add('hidden');
        const guide = document.getElementById('install-guide-bar');
        if (guide) guide.classList.add('hidden');
        showToast('📲 ¡Klang instalada en tu pantalla de inicio!');
      });
    }

    if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function'
        && typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol || '')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  } catch (e) {}
}

loadState();
applyTheme();
bindGlobalControls();
initPwa();
renderHeaderStats();
renderTabs();
renderView();
renderSprachperlePopup();
renderOttoMemePopup();
