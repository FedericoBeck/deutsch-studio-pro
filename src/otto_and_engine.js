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
  ottoMemeShown: 0,
  // Anki SRS ("Karten") state
  isAnki: false,
  ankiTab: 'study',
  ankiCards: [],
  ankiWeakIds: [],
  ankiReverse: false,
  ankiSeeded: false,
  ankiAutoDailyDate: '',
  ankiAutoAddedToday: 0,
  ankiRotatedKeys: [],
  ankiFlipped: false,
  ankiFilterCat: 'all',
  ankiSearch: '',
  ankiDraft: { de: '', es: '', ex: '', tag: 'C1 · Vocabulario' },
  ankiSessionDone: 0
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
      perleMutedDate: state.perleMutedDate,
      ankiCards: state.ankiCards,
      ankiWeakIds: state.ankiWeakIds,
      ankiReverse: state.ankiReverse,
      ankiSeeded: state.ankiSeeded,
      ankiAutoDailyDate: state.ankiAutoDailyDate,
      ankiAutoAddedToday: state.ankiAutoAddedToday,
      ankiRotatedKeys: Array.isArray(state.ankiRotatedKeys) ? state.ankiRotatedKeys.slice(-80) : []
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
    if (Array.isArray(d.ankiCards)) {
      state.ankiCards = d.ankiCards.filter(c => c && typeof c.front === 'string' && typeof c.back === 'string');
    }
    if (Array.isArray(d.ankiWeakIds)) {
      state.ankiWeakIds = d.ankiWeakIds.filter(x => typeof x === 'string').slice(0, 12);
    }
    if (typeof d.ankiReverse === 'boolean') state.ankiReverse = d.ankiReverse;
    if (typeof d.ankiSeeded === 'boolean') state.ankiSeeded = d.ankiSeeded;
    if (typeof d.ankiAutoDailyDate === 'string') state.ankiAutoDailyDate = d.ankiAutoDailyDate;
    if (typeof d.ankiAutoAddedToday === 'number' && d.ankiAutoAddedToday >= 0) state.ankiAutoAddedToday = d.ankiAutoAddedToday;
    if (Array.isArray(d.ankiRotatedKeys)) {
      state.ankiRotatedKeys = d.ankiRotatedKeys.filter(x => typeof x === 'string').slice(-80);
    }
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
  state.ankiCards = [];
  state.ankiWeakIds = [];
  state.ankiSeeded = false;
  state.ankiAutoDailyDate = '';
  state.ankiAutoAddedToday = 0;
  state.ankiRotatedKeys = [];
  state.ankiFlipped = false;
  state.ankiSessionDone = 0;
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
        <div class="flex items-center gap-1.5">
          <button type="button" id="btn-otto-meme-speak" class="studio-porcelain-pill studio-porcelain-sm">🔊 Escuchar</button>
          ${ankiSavePill({ front: meme.de, back: meme.es, example: meme.vibe, tag: 'Umgangssprache', speak: meme.de, source: 'captured' })}
        </div>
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
  bindAnkiSaveButtons(host);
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
    if (moduleId) {
      state.ankiWeakIds = [moduleId, ...(state.ankiWeakIds || []).filter(id => id !== moduleId)].slice(0, 12);
    }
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
        <div class="flex items-center gap-1.5">
          <button type="button" id="btn-perle-speak" class="studio-porcelain-pill studio-porcelain-sm">🔊 Escuchar</button>
          ${ankiSavePill({ front: p.dePhrase, back: `${p.esMeaning} (${p.title})`, example: p.tip, tag: 'Sprachperlen', speak: p.dePhrase, source: 'captured' })}
        </div>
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
  bindAnkiSaveButtons(host);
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
      if (item.speakDe) {
        saveCardToAnki({
          front: item.speakDe,
          back: item.promptEs || 'Revisá el matiz correcto en alemán.',
          example: item.ottoHint || '',
          tag: item.tag || 'C1',
          speak: item.speakDe,
          source: 'mistake',
          silent: true
        });
      }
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
  } else if (state.isAnki) {
    if (masthead) masthead.dataset.tone = 'indigo';
    if (badgeEl) badgeEl.textContent = 'Anki SRS · SM-2 Inteligente · Automático + Propio';
    if (stageTitleEl) stageTitleEl.textContent = 'Karten-Deck';
    if (subEl) subEl.textContent = 'Repaso espaciado inteligente: mezcla cartas generadas según tus puntos débiles con cada palabra que guardes dentro de Klang.';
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
    const isFullMast = state.showVitrina || (!state.isAnki && (state.activeTab === 'kompass' || state.activeTab === 'fund_kompass'));
    masthead.dataset.mode = isFullMast ? 'full' : 'focus';
  }

  const rankEl = document.getElementById('header-rank-pill');
  if (rankEl) rankEl.textContent = `${rank.current.icon} ${rank.current.title}`;

  const mixCountEl = document.getElementById('tagesmix-header-count');
  if (mixCountEl) mixCountEl.textContent = String(state.stats.tagesMixSolved || 0);

  const fundCountEl = document.getElementById('fundamente-header-count');
  if (fundCountEl) fundCountEl.textContent = String(modRight('fundamente'));

  const ankiDueCount = getDueAnkiCards().length;
  const ankiCountEl = document.getElementById('anki-header-count');
  if (ankiCountEl) ankiCountEl.textContent = ankiDueCount > 0 ? `${ankiDueCount} hoy` : String(state.ankiCards.length);

  const bCount = Object.keys(state.stats.unlockedBadges || {}).length;
  const bEl = document.getElementById('badge-header-count');
  if (bEl) bEl.textContent = `${bCount}/${BADGES.length}`;

  const pEl = document.getElementById('perle-header-count');
  if (pEl) pEl.textContent = `${state.seenPerlen.length}/${SPRACHPERLEN.length}`;

  const mixBtn = document.getElementById('btn-tagesmix-open');
  if (mixBtn) mixBtn.classList.toggle('is-active', Boolean(state.isTagesMix && !state.showVitrina && !state.isAnki));

  const fundBtn = document.getElementById('btn-fundamente-open');
  if (fundBtn) fundBtn.classList.toggle('is-active', Boolean(state.isFundamente && !state.showVitrina && !state.isAnki));

  const ankiBtn = document.getElementById('btn-anki-open');
  if (ankiBtn) ankiBtn.classList.toggle('is-active', Boolean(state.isAnki && !state.showVitrina));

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
      const act = !state.isTagesMix && !state.isFundamente && !state.isAnki && !state.showVitrina && m.id === state.activeModuleId;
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
  const hideMeters = Boolean(state.showVitrina || state.isTagesMix || state.isAnki);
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
  const hideTabs = Boolean(state.isTagesMix || state.showVitrina || state.isAnki);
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
  state.isAnki = false;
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
  state.isAnki = false;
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
  state.isAnki = false;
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

function openAnki(tab = null) {
  clearAllTimers();
  stopDeAudio();
  state.showVitrina = false;
  state.isTagesMix = false;
  state.isFundamente = false;
  if (!tab && state.isAnki) {
    switchModule(state.lastModuleId || 'partikeln');
    return;
  }
  state.isAnki = true;
  state.ankiTab = tab || 'study';
  state.ankiFlipped = false;
  ensureInitialAnkiDeck();
  renderHeaderStats();
  renderTabs();
  renderView();
}

function switchTab(tabId) {
  clearAllTimers();
  stopDeAudio();
  state.showVitrina = false;
  state.isTagesMix = false;
  state.isAnki = false;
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
  if (state.isAnki) { renderAnki(c); return; }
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
                <div class="flex items-center gap-1 shrink-0">
                  ${ankiSavePill({ front: row.akkEx, back: `${row.akk} (Akkusativ)`, example: 'Contraste Dativ vs. Akkusativ', tag: 'A1→C2', speak: row.akkEx, source: 'captured' }, { iconOnly: true })}
                  ${guideBtn(row.akkEx)}
                </div>
              </div>
              <div class="flex items-center justify-between gap-2 text-xs">
                <span><strong>${escapeHtml(row.dat)}:</strong> ${escapeHtml(row.datEx)}</span>
                <div class="flex items-center gap-1 shrink-0">
                  ${ankiSavePill({ front: row.datEx, back: `${row.dat} (Dativ)`, example: 'Contraste Dativ vs. Akkusativ', tag: 'A1→C2', speak: row.datEx, source: 'captured' }, { iconOnly: true })}
                  ${guideBtn(row.datEx)}
                </div>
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
  bindAnkiSaveButtons(container);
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
              <div class="flex items-center gap-1 shrink-0">
                ${ankiSavePill({ front: p.ex, back: `${p.p}: ${p.tone} — ${p.es}`, example: `EN: ${p.en}`, tag: 'Partikeln', speak: p.ex, source: 'captured' }, { iconOnly: true })}
                ${guideBtn(p.ex)}
              </div>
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
            <div class="flex items-center gap-1 shrink-0">
              ${ankiSavePill({ front: `${f.noun} ${f.verb} ${f.prep}`.trim(), back: `${f.es} (B2: ${f.simple})`, example: f.fullEx, tag: 'FVG', speak: f.fullEx, source: 'captured' }, { iconOnly: true })}
              ${guideBtn(f.fullEx)}
            </div>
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
            <div class="flex items-center gap-1 shrink-0">
              ${ankiSavePill({ front: k.full, back: `${k.ans} — ${k.es}`, example: k.trick, tag: 'Konnektoren', speak: k.full, source: 'captured' }, { iconOnly: true })}
              ${guideBtn(k.full)}
            </div>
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
              <div class="flex items-center gap-1 shrink-0">
                ${ankiSavePill({ front: s.c1, back: `B2: ${s.src}`, example: s.hint, tag: 'C1 Syntax', speak: s.c1, source: 'captured' }, { iconOnly: true })}
                ${guideBtn(s.c1)}
              </div>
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
          <div class="studio-ref-card p-3 flex items-start justify-between gap-2">
            <div class="space-y-0.5 min-w-0">
              <div class="text-xs sm:text-sm font-bold">${escapeHtml(r.inf)} <span class="text-[var(--primary)]">${escapeHtml(r.prep)}</span> + ${r.cas === 'A' ? 'Akk.' : 'Dat.'}</div>
              <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(r.es)}</div>
              <div class="text-xs font-semibold">${escapeHtml(r.wo)}? → ${escapeHtml(r.da)}</div>
            </div>
            ${ankiSavePill({ front: `${r.inf} ${r.prep} + ${r.cas === 'A' ? 'Akk.' : 'Dat.'}`, back: r.es, example: `${r.wo}? → ${r.da}`, tag: 'Rektion', speak: `Genau ${r.da}!`, source: 'captured' }, { iconOnly: true })}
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
  bindAnkiSaveButtons(container);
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
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="btn-drill-speak" class="studio-porcelain-pill">🔊 Escuchar (${state.ttsRate}x)</button>
              ${ankiSavePill({ front: item.speakDe, back: item.promptEs, example: item.trickText, tag: modMeta.shortTitle || 'B2→C2', speak: item.speakDe, source: 'captured' })}
            </div>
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
  bindAnkiSaveButtons(container);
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
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="btn-mir-speak" class="studio-porcelain-pill">🔊 Escuchar C1</button>
              ${ankiSavePill({ front: m.speakDe, back: `B2: ${m.sourceDe}`, example: m.targetHint, tag: 'C1 Syntax', speak: m.speakDe, source: 'captured' })}
            </div>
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
        if (first) {
          recordAttempt({ moduleId: m.moduleId, skillId: m.skillId, isCorrect: false });
          if (m.speakDe) {
            saveCardToAnki({
              front: m.speakDe,
              back: `B2: ${m.sourceDe}`,
              example: m.targetHint || '',
              tag: m.tag || 'C1 Syntax',
              speak: m.speakDe,
              source: 'mistake',
              silent: true
            });
          }
        }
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
  bindAnkiSaveButtons(container);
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
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="btn-mix-speak" class="studio-porcelain-pill studio-porcelain-sm">🔊 Escuchar</button>
              ${ankiSavePill({ front: m.speakDe, back: m.es, example: m.hint, tag: 'Konnektoren', speak: m.speakDe, source: 'captured' })}
              <button type="button" id="btn-mix-next" class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold cursor-pointer">Siguiente →</button>
            </div>
          ` : ''}
        </div>
      </section>
    </div>
  `;

  bindAnkiSaveButtons(container);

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
          ${ankiSavePill({ front: tr.cleanText, back: tr.esHint, example: tr.focusNote, tag: 'Shadowing', speak: tr.cleanText, source: 'captured' })}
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
  bindAnkiSaveButtons(container);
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
// VIEW 8: KARTEN (ANKI SM-2 SRS + SMART AUTO-GENERATOR + 1-CLICK CAPTURE)
// -------------------------------------------------------------------------
function ankiNormKey(text) {
  return normalizeSpeechText(String(text || '')).toLowerCase();
}

function isInAnki(text) {
  const k = ankiNormKey(text);
  if (!k) return false;
  return (state.ankiCards || []).some(c => ankiNormKey(c.front) === k);
}

function ankiSavePill(payload, { iconOnly = false } = {}) {
  const saved = isInAnki(payload.front);
  const attrs = `data-anki-front="${escapeHtml(payload.front)}" data-anki-back="${escapeHtml(payload.back || '')}" data-anki-ex="${escapeHtml(payload.example || '')}" data-anki-tag="${escapeHtml(payload.tag || 'Vocabulario')}" data-anki-speak="${escapeHtml(payload.speak || payload.front)}" data-anki-src="${escapeHtml(payload.source || 'captured')}"`;
  if (iconOnly) {
    return `<button type="button" ${attrs} class="studio-save-btn ${saved ? 'is-saved' : ''}" title="${saved ? 'Ya está en tu mazo Karten' : 'Guardar en Karten (Anki SRS)'}" aria-label="${saved ? 'Guardada en Karten' : 'Guardar en Karten'}">${saved ? '✓' : '🃏'}</button>`;
  }
  return `<button type="button" ${attrs} class="studio-porcelain-pill studio-porcelain-sm ${saved ? 'is-saved' : ''}" title="${saved ? 'Ya está en tu mazo Karten' : 'Guardar en Karten (Anki SRS)'}">${saved ? '✓ En Karten' : '🃏 Guardar'}</button>`;
}

function bindAnkiSaveButtons(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  root.querySelectorAll('[data-anki-front]').forEach(btn => {
    btn.addEventListener('click', e => {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      const added = saveCardToAnki({
        front: btn.dataset.ankiFront,
        back: btn.dataset.ankiBack,
        example: btn.dataset.ankiEx,
        tag: btn.dataset.ankiTag,
        speak: btn.dataset.ankiSpeak,
        source: btn.dataset.ankiSrc || 'captured'
      });
      if (added) {
        btn.classList.add('is-saved');
        if (btn.classList.contains('studio-save-btn')) btn.textContent = '✓';
        else btn.textContent = '✓ En Karten';
      }
    });
  });
}

function buildAutoAnkiPool() {
  const pool = [];
  const push = (front, back, example, cat, moduleId, speak = null) => {
    if (!front || !back) return;
    pool.push({ front, back, example: example || '', tag: cat, moduleId: moduleId || '', speak: speak || front, source: 'auto' });
  };
  PARTIKEL_REF.forEach(p => push(p.ex, `${p.p}: ${p.tone} — ${p.es}`, `EN: ${p.en}`, 'Partikeln', 'partikeln', p.ex));
  FVG_BANK.forEach(f => push(`${f.noun} ${f.verb} ${f.prep}`.trim(), `${f.es} (B2: ${f.simple})`, f.fullEx, 'FVG', 'fvg', f.fullEx));
  KONNEKTOR_DRILLS.forEach(k => push(k.full, `${k.ans} — ${k.es}`, k.trick, 'Konnektoren', 'konnektoren', k.full));
  SYNTAX_MIRROR.forEach(s => push(s.c1, `B2: ${s.src}`, s.hint, 'C1 Syntax', 'c1_syntax', s.c1));
  REKTION_BANK.forEach(r => push(`${r.inf} ${r.prep} + ${r.cas === 'A' ? 'Akk.' : 'Dat.'}`, r.es, `${r.wo}? → ${r.da}`, 'Rektion', 'rektion', `Genau ${r.da}!`));
  REDEWENDUNGEN_BANK.forEach(rw => push(rw.idiom, rw.es, rw.ex, 'Redewendungen', 'sprechen', rw.ex));
  SPRACHPERLEN.forEach(sp => push(sp.dePhrase, `${sp.esMeaning} (${sp.title})`, sp.tip, 'Sprachperlen', 'partikeln', sp.dePhrase));
  if (typeof OTTO_MEMES !== 'undefined') {
    OTTO_MEMES.forEach(om => push(om.de, om.es, om.vibe, 'Umgangssprache', 'sprechen', om.de));
  }
  DATIV_AKK_VERBS_REF.forEach(row => {
    push(row.akkEx, `${row.akk} (Akkusativ)`, 'Par trampa Dativ vs. Akkusativ', 'A1→C2', 'fundamente', row.akkEx);
    push(row.datEx, `${row.dat} (Dativ)`, 'Par trampa Dativ vs. Akkusativ', 'A1→C2', 'fundamente', row.datEx);
  });
  return pool;
}

function getModuleErrorWeight(moduleId) {
  let weight = 1;
  if ((state.ankiWeakIds || []).includes(moduleId)) weight += 2.5;
  const tm = (state.masteryByMod && state.masteryByMod[moduleId]) || {};
  let right = 0, total = 0;
  Object.values(tm).forEach(s => { right += s.right || 0; total += s.total || 0; });
  if (total > 0) weight += (1 - right / total) * 2.2;
  return weight;
}

function pushRotatedKey(front) {
  const k = ankiNormKey(front);
  if (!k) return;
  const list = Array.isArray(state.ankiRotatedKeys) ? state.ankiRotatedKeys.filter(x => x !== k) : [];
  list.push(k);
  state.ankiRotatedKeys = list.slice(-80);
}

function pickSmartAutoSuggestions(count = 6, filterCat = 'all') {
  const notInAnki = buildAutoAnkiPool().filter(item => {
    if (isInAnki(item.front)) return false;
    if (filterCat !== 'all' && item.tag !== filterCat) return false;
    return true;
  });
  if (!notInAnki.length) return [];

  let rotSet = new Set(Array.isArray(state.ankiRotatedKeys) ? state.ankiRotatedKeys : []);
  const unrotatedCount = notInAnki.filter(item => !rotSet.has(ankiNormKey(item.front))).length;
  if (unrotatedCount === 0 && rotSet.size > 0 && filterCat === 'all') {
    state.ankiRotatedKeys = [];
    rotSet = new Set();
  }

  const scored = notInAnki.map(item => ({
    item,
    score: (rotSet.has(ankiNormKey(item.front)) ? -10 : 0) + getModuleErrorWeight(item.moduleId) + Math.random() * 1.4
  })).sort((a, b) => b.score - a.score);

  const chosen = [];
  const usedCats = new Set();
  for (const s of scored) {
    if (chosen.length >= count) break;
    if (filterCat === 'all' && !usedCats.has(s.item.tag)) {
      chosen.push(s.item);
      usedCats.add(s.item.tag);
    }
  }
  for (const s of scored) {
    if (chosen.length >= count) break;
    if (!chosen.includes(s.item)) chosen.push(s.item);
  }
  return chosen;
}

function saveCardToAnki({ front, back, example = '', tag = 'Vocabulario', speak = '', source = 'user', silent = false }) {
  const cleanFront = String(front || '').trim();
  const cleanBack = String(back || '').trim();
  if (!cleanFront) return false;
  if (isInAnki(cleanFront)) {
    if (!silent) showToast('ℹ️ Esa carta ya está en tu mazo Karten.');
    return false;
  }
  state.ankiCards.unshift({
    id: `ak-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    front: cleanFront,
    back: cleanBack || 'Revisá el contexto / matiz en alemán.',
    example: String(example || '').trim(),
    tag: String(tag || 'Vocabulario').trim(),
    speak: String(speak || cleanFront).trim(),
    source,
    reps: 0,
    interval: 0,
    ease: 2.5,
    dueAt: Date.now(),
    createdAt: Date.now()
  });
  state.ankiSeeded = true;
  saveState();
  renderHeaderStats();
  if (!silent) showToast(`🃏 Guardada en Karten: «${cleanFront.slice(0, 32)}${cleanFront.length > 32 ? '…' : ''}»`);
  return true;
}

function ensureDailyAnkiDrip() {
  const today = todayKey();
  if (!state.ankiSeeded && state.ankiCards.length === 0) {
    const starter = pickSmartAutoSuggestions(10, 'all');
    starter.forEach(item => {
      state.ankiCards.push({
        id: `ak-seed-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
        front: item.front,
        back: item.back,
        example: item.example,
        tag: item.tag,
        speak: item.speak,
        source: 'auto',
        reps: 0,
        interval: 0,
        ease: 2.5,
        dueAt: Date.now(),
        createdAt: Date.now()
      });
    });
    state.ankiSeeded = true;
    state.ankiAutoDailyDate = today;
    state.ankiAutoAddedToday = starter.length;
    saveState();
    return starter.length;
  }
  if (state.ankiAutoDailyDate !== today) {
    state.ankiAutoDailyDate = today;
    state.ankiAutoAddedToday = 0;
    state.ankiSeeded = true;
    let added = 0;
    if (getDueAnkiCards().length < 14) {
      added = addSmartBatchToAnki(4, { silent: true });
    }
    saveState();
    return added;
  }
  return 0;
}

function ensureInitialAnkiDeck() {
  return ensureDailyAnkiDrip();
}

function addSmartBatchToAnki(count = 6, { silent = false } = {}) {
  const today = todayKey();
  if (state.ankiAutoDailyDate !== today) {
    state.ankiAutoDailyDate = today;
    state.ankiAutoAddedToday = 0;
  }
  const picks = pickSmartAutoSuggestions(count, 'all');
  if (!picks.length) {
    if (!silent) showToast('🎉 ¡Ya agregaste todas las cartas automáticas del catálogo!');
    return 0;
  }
  picks.forEach(item => {
    state.ankiCards.unshift({
      id: `ak-auto-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      front: item.front,
      back: item.back,
      example: item.example,
      tag: item.tag,
      speak: item.speak,
      source: 'auto',
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueAt: Date.now(),
      createdAt: Date.now()
    });
  });
  state.ankiSeeded = true;
  state.ankiAutoAddedToday = (Number(state.ankiAutoAddedToday) || 0) + picks.length;
  saveState();
  renderHeaderStats();
  if (!silent) showToast(`✨ +${picks.length} cartas inteligentes sumadas a tu mazo.`);
  return picks.length;
}

function rotateFreshAutoCards(maxRotate = 5) {
  const candidates = (state.ankiCards || []).filter(c => c.source === 'auto' && (Number(c.reps) || 0) === 0);
  if (!candidates.length) {
    return addSmartBatchToAnki(4);
  }
  const toRotate = candidates.slice(-maxRotate);
  const removeIds = new Set(toRotate.map(c => c.id));
  toRotate.forEach(c => pushRotatedKey(c.front));
  const kept = (state.ankiCards || []).filter(c => !removeIds.has(c.id));
  state.ankiCards = kept;

  const removedKeySet = new Set(toRotate.map(c => ankiNormKey(c.front)));
  const picks = pickSmartAutoSuggestions(toRotate.length + 4, 'all')
    .filter(item => !removedKeySet.has(ankiNormKey(item.front)))
    .slice(0, toRotate.length);

  picks.forEach(item => {
    state.ankiCards.unshift({
      id: `ak-rot-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      front: item.front,
      back: item.back,
      example: item.example,
      tag: item.tag,
      speak: item.speak,
      source: 'auto',
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueAt: Date.now(),
      createdAt: Date.now()
    });
  });

  if (picks.length < toRotate.length) {
    toRotate.slice(picks.length).forEach(oldCard => state.ankiCards.push(oldCard));
  }

  state.ankiSeeded = true;
  state.ankiFlipped = false;
  saveState();
  renderHeaderStats();
  showToast(`🔄 ${picks.length} cartas rotadas por nuevas del catálogo`);
  return picks.length;
}

function formatSm2Label(days) {
  if (days <= 0) return '< 1 min';
  if (days < 1) return `${Math.max(1, Math.round(days * 24))} h`;
  if (days < 30) return `${Math.round(days)} d`;
  const m = (days / 30).toFixed(1).replace(/\.0$/, '');
  return `${m} mes`;
}

function computeSm2Next(card, grade) {
  let reps = Number(card.reps) || 0;
  let interval = Number(card.interval) || 0;
  let ease = Number(card.ease) || 2.5;
  const now = Date.now();
  const DAY = 86400000;

  if (grade === 'again') {
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
    return { reps, interval, ease, dueAt: now + 45000, label: '< 1 min' };
  }
  if (grade === 'hard') {
    if (reps === 0) interval = 0.5;
    else interval = Math.max(1, +(interval * 1.2).toFixed(1));
    ease = Math.max(1.3, +(ease - 0.15).toFixed(2));
    reps += 1;
    return { reps, interval, ease, dueAt: now + Math.round(interval * DAY), label: formatSm2Label(interval) };
  }
  if (grade === 'easy') {
    if (reps === 0) interval = 4;
    else if (reps === 1) interval = 8;
    else interval = Math.max(4, +(interval * ease * 1.3).toFixed(1));
    ease = Math.min(3.2, +(ease + 0.15).toFixed(2));
    reps += 1;
    return { reps, interval, ease, dueAt: now + Math.round(interval * DAY), label: formatSm2Label(interval) };
  }
  // good
  if (reps === 0) interval = 1;
  else if (reps === 1) interval = 6;
  else interval = Math.max(2, +(interval * ease).toFixed(1));
  reps += 1;
  return { reps, interval, ease, dueAt: now + Math.round(interval * DAY), label: formatSm2Label(interval) };
}

function getDueAnkiCards() {
  const now = Date.now();
  return (state.ankiCards || [])
    .filter(c => (c.dueAt || 0) <= now)
    .sort((a, b) => (a.dueAt || 0) - (b.dueAt || 0));
}

function reviewAnkiCard(cardId, grade) {
  const card = (state.ankiCards || []).find(c => c.id === cardId);
  if (!card) return;
  const next = computeSm2Next(card, grade);
  card.reps = next.reps;
  card.interval = next.interval;
  card.ease = next.ease;
  card.dueAt = next.dueAt;
  state.ankiFlipped = false;
  state.ankiSessionDone += 1;

  const xpMap = { again: 0, hard: 5, good: 10, easy: 12 };
  const today = todayKey();
  if (state.dailyDate !== today) { state.dailyDate = today; state.dailyCount = 0; }
  state.dailyCount += 1;
  if (!state.stats.daysPracticed.includes(today)) state.stats.daysPracticed.push(today);
  if (grade !== 'again') {
    state.xp += xpMap[grade] || 10;
    state.stats.totalCorrect = (state.stats.totalCorrect || 0) + 1;
  }
  checkAndUnlockBadges();
  playChime(grade !== 'again');
  if (getDueAnkiCards().length === 0 && (Number(state.ankiAutoAddedToday) || 0) < 18) {
    const added = addSmartBatchToAnki(3, { silent: true });
    if (added > 0) showToast(`✨ ¡Tanda completada! +${added} cartas nuevas sumadas automáticamente`);
  }
  saveState();
  renderHeaderStats();
}

function renderAnki(container) {
  ensureInitialAnkiDeck();
  const cards = state.ankiCards || [];
  const due = getDueAnkiCards();
  const freshCount = cards.filter(c => (c.reps || 0) === 0).length;
  const masteredCount = cards.filter(c => (c.interval || 0) >= 14).length;

  const subnavHtml = `
    <div class="studio-anki-subnav">
      <div class="tab-strip studio-tabs-pill" role="tablist" aria-label="Secciones de Karten">
        <button type="button" data-anki-tab="study" class="studio-tab-btn ${state.ankiTab === 'study' ? 'is-active' : ''}">🧠 Repasar (${due.length})</button>
        <button type="button" data-anki-tab="suggest" class="studio-tab-btn ${state.ankiTab === 'suggest' ? 'is-active' : ''}">✨ Sugeridas (Auto)</button>
        <button type="button" data-anki-tab="manage" class="studio-tab-btn ${state.ankiTab === 'manage' ? 'is-active' : ''}">➕ Mis Cartas (${cards.length})</button>
      </div>
    </div>
  `;

  const statsHtml = `
    <div class="studio-anki-stats">
      <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${due.length}</div><div class="studio-vitrina-lbl">Pendientes hoy</div></div>
      <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${freshCount}</div><div class="studio-vitrina-lbl">Nuevas</div></div>
      <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${masteredCount}</div><div class="studio-vitrina-lbl">Dominadas (14d+)</div></div>
      <div class="studio-vitrina-stat"><div class="studio-vitrina-val tabular-nums">${cards.length}</div><div class="studio-vitrina-lbl">Total en mazo</div></div>
    </div>
  `;

  let bodyHtml = '';
  if (state.ankiTab === 'study') {
    const cur = due[0] || null;
    if (!cur) {
      bodyHtml = `
        <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4 text-center">
          <div class="studio-anki-empty-icon">${renderOttoSvg('celebrate', 64)}</div>
          <div class="space-y-1">
            <h2 class="text-lg sm:text-xl font-bold">¡Al día por hoy!</h2>
            <p class="text-xs sm:text-sm text-[var(--muted-foreground)]">Repasaste todas tus cartas vencidas${state.ankiSessionDone > 0 ? ` (${state.ankiSessionDone} en esta sesión)` : ''}. Sumá 6 nuevas sugeridas según tus errores o guardá una palabra propia.</p>
          </div>
          <div class="studio-pill-row">
            <button type="button" id="btn-anki-auto-batch" class="px-4 py-2.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">✨ Generar +6 cartas inteligentes</button>
            <button type="button" id="btn-anki-go-add" class="studio-porcelain-pill">➕ Añadir palabra propia</button>
          </div>
        </section>
      `;
    } else {
      const srcLabel = cur.source === 'auto'
        ? '✨ Auto'
        : (cur.source === 'captured'
          ? '📌 Capturada'
          : (cur.source === 'mistake' ? '🎯 De error' : '✍️ Propia'));
      const frontMain = state.ankiReverse ? cur.back : cur.front;
      const frontSub = state.ankiReverse ? '¿Cómo se dice en alemán natural?' : 'Pensá el significado, matiz o ejemplo antes de girar.';
      const backMain = state.ankiReverse ? cur.front : cur.back;
      const gAgain = computeSm2Next(cur, 'again');
      const gHard = computeSm2Next(cur, 'hard');
      const gGood = computeSm2Next(cur, 'good');
      const gEasy = computeSm2Next(cur, 'easy');

      bodyHtml = `
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" id="btn-anki-rev" class="studio-porcelain-pill studio-porcelain-sm">${state.ankiReverse ? '🇪🇸 → 🇩🇪' : '🇩🇪 → 🇪🇸'}</button>
              <button type="button" id="btn-anki-rotate" class="studio-porcelain-pill studio-porcelain-sm">🔄 Rotar nuevas</button>
              <button type="button" id="btn-anki-auto-batch" class="studio-porcelain-pill studio-porcelain-sm">✨ +6 Auto</button>
            </div>
            <span class="text-xs font-semibold text-[var(--muted-foreground)] tabular-nums">${due.length} restantes hoy</span>
          </div>

          <div class="studio-anki-scene">
            <div id="anki-flip-card" class="studio-anki-card ${state.ankiFlipped ? 'is-flipped' : ''}" role="button" tabindex="0" aria-label="Voltear tarjeta">
              <div class="studio-anki-face studio-anki-front">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="px-2.5 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold text-[var(--primary)]">${escapeHtml(cur.tag)}</span>
                    <span class="studio-anki-source">${srcLabel}</span>
                  </div>
                  ${!state.ankiReverse ? `<button type="button" data-anki-speak="${escapeHtml(cur.speak || cur.front)}" class="studio-audio-btn" title="Escuchar audio">🔊</button>` : ''}
                </div>
                <div class="text-center space-y-2 py-2">
                  <div class="studio-de-hero">${escapeHtml(frontMain)}</div>
                  <div class="text-xs text-[var(--muted-foreground)]">${frontSub}</div>
                </div>
                <div class="text-center text-xs font-semibold text-[var(--muted-foreground)]">Tocá la carta o pulsá <strong>Espacio</strong> para girar ↻</div>
              </div>

              <div class="studio-anki-face studio-anki-back">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2.5 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold" style="color: var(--success);">Respuesta · ${escapeHtml(cur.tag)}</span>
                  <button type="button" data-anki-speak="${escapeHtml(cur.speak || cur.front)}" class="studio-audio-btn" title="Escuchar pronunciación">🔊</button>
                </div>
                <div class="text-center space-y-2 py-1">
                  <div class="studio-de-hero">${escapeHtml(backMain)}</div>
                  ${cur.example ? `<div class="studio-spotlight p-3 text-xs sm:text-sm leading-relaxed">${escapeHtml(cur.example)}</div>` : ''}
                </div>
                <div class="text-center text-xs text-[var(--muted-foreground)]">¿Qué tan bien la recordaste? Elegí abajo (teclas <strong>1–4</strong>)</div>
              </div>
            </div>
          </div>

          ${state.ankiFlipped ? `
            <div class="studio-anki-ratings anim-pop">
              <button type="button" class="studio-rate-btn" data-grade="again">
                <span class="studio-rate-title">Otra vez</span>
                <span class="studio-rate-int">${gAgain.label}</span>
              </button>
              <button type="button" class="studio-rate-btn" data-grade="hard">
                <span class="studio-rate-title">Difícil</span>
                <span class="studio-rate-int">${gHard.label}</span>
              </button>
              <button type="button" class="studio-rate-btn" data-grade="good">
                <span class="studio-rate-title">Bien</span>
                <span class="studio-rate-int">${gGood.label}</span>
              </button>
              <button type="button" class="studio-rate-btn" data-grade="easy">
                <span class="studio-rate-title">Fácil</span>
                <span class="studio-rate-int">${gEasy.label}</span>
              </button>
            </div>
          ` : `
            <div class="studio-pill-row">
              <button type="button" id="btn-anki-reveal" class="px-5 py-2.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">Mostrar respuesta ↻</button>
            </div>
          `}
        </div>
      `;
    }
  } else if (state.ankiTab === 'suggest') {
    const cats = ['all', 'Partikeln', 'FVG', 'Konnektoren', 'C1 Syntax', 'Rektion', 'Redewendungen', 'Sprachperlen', 'Umgangssprache', 'A1→C2'];
    const picks = pickSmartAutoSuggestions(12, state.ankiFilterCat);
    bodyHtml = `
      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold uppercase tracking-wider" style="color: var(--indigo-ink);">✨ Generador Inteligente</div>
            <h2 class="text-lg sm:text-xl font-bold">Cartas recomendadas según tu progreso</h2>
            <p class="text-xs text-[var(--muted-foreground)]">Prioriza automáticamente los módulos donde tuviste más errores recientes.</p>
          </div>
          <button type="button" id="btn-anki-auto-batch" class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">✨ Sumar +6 recomendadas</button>
        </div>
        <div class="studio-pill-row">
          ${cats.map(cat => `<button type="button" data-anki-cat="${escapeHtml(cat)}" class="studio-porcelain-pill studio-porcelain-sm ${state.ankiFilterCat === cat ? 'is-active' : ''}">${cat === 'all' ? 'Todas' : escapeHtml(cat)}</button>`).join('')}
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          ${picks.length ? picks.map(item => `
            <div class="studio-ref-card p-3.5 space-y-1.5">
              <div class="flex items-start justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-bold text-[var(--primary)]">${escapeHtml(item.tag)}</span>
                <div class="flex items-center gap-1 shrink-0">
                  ${ankiSavePill(item)}
                  ${guideBtn(item.speak)}
                </div>
              </div>
              <div class="studio-de-head text-sm sm:text-base">${escapeHtml(item.front)}</div>
              <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(item.back)}</div>
              ${item.example ? `<div class="text-xs text-[var(--muted-foreground)]">💡 ${escapeHtml(item.example)}</div>` : ''}
            </div>
          `).join('') : `<div class="text-sm text-[var(--muted-foreground)] text-center p-4">¡Ya tenés todas las cartas de esta categoría en tu mazo!</div>`}
        </div>
      </section>
    `;
  } else {
    const q = String(state.ankiSearch || '').trim().toLowerCase();
    const filtered = cards.filter(c => {
      if (!q) return true;
      return c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q) || (c.tag || '').toLowerCase().includes(q);
    });
    const now = Date.now();
    bodyHtml = `
      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">✍️ Añadir carta propia</div>
          <h2 class="text-lg sm:text-xl font-bold">Guardá cualquier palabra o frase</h2>
        </div>
        <form id="anki-form" class="space-y-2.5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label for="anki-in-de" class="studio-anki-label">Alemán (palabra o frase)</label>
              <input id="anki-in-de" type="text" class="studio-input" placeholder="Ej: in Kauf nehmen" value="${escapeHtml(state.ankiDraft.de)}" />
            </div>
            <div>
              <label for="anki-in-es" class="studio-anki-label">Español / Matiz</label>
              <input id="anki-in-es" type="text" class="studio-input" placeholder="Ej: aceptar como mal menor" value="${escapeHtml(state.ankiDraft.es)}" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label for="anki-in-ex" class="studio-anki-label">Ejemplo o pista (opcional)</label>
              <input id="anki-in-ex" type="text" class="studio-input" placeholder="Ej: Das Risiko müssen wir in Kauf nehmen." value="${escapeHtml(state.ankiDraft.ex)}" />
            </div>
            <div>
              <label for="anki-in-tag" class="studio-anki-label">Etiqueta</label>
              <select id="anki-in-tag" class="studio-select">
                ${['C1 · Vocabulario', 'Partikeln', 'FVG', 'Konnektoren', 'C1 Syntax', 'Rektion', 'Redewendungen', 'Umgangssprache', 'A1→C2'].map(tg => `<option value="${escapeHtml(tg)}" ${state.ankiDraft.tag === tg ? 'selected' : ''}>${escapeHtml(tg)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button type="button" id="btn-anki-test-voice" class="studio-porcelain-pill studio-porcelain-sm">🔊 Probar voz</button>
            <button type="submit" id="btn-anki-submit" class="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold cursor-pointer">➕ Guardar en mazo</button>
          </div>
        </form>
      </section>

      <section class="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm sm:text-base font-bold">Tu mazo (${filtered.length}/${cards.length})</h3>
          <input id="anki-search" type="search" class="studio-input max-w-sm" placeholder="Buscar en tu mazo…" value="${escapeHtml(state.ankiSearch)}" />
        </div>
        <div class="space-y-2">
          ${filtered.length ? filtered.map(c => {
            const diffDays = (c.dueAt - now) / 86400000;
            const dueLbl = diffDays <= 0 ? 'Hoy' : `En ${formatSm2Label(diffDays)}`;
            return `
              <div class="studio-ref-card p-3 studio-anki-list-row">
                <div class="space-y-0.5 min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="studio-de-head text-sm">${escapeHtml(c.front)}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-semibold text-[var(--primary)]">${escapeHtml(c.tag)}</span>
                  </div>
                  <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(c.back)}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="text-xs font-bold tabular-nums text-[var(--muted-foreground)]">${dueLbl}</span>
                  ${guideBtn(c.speak || c.front)}
                  <button type="button" data-anki-reset="${escapeHtml(c.id)}" class="studio-audio-btn" title="Repasar hoy otra vez">↺</button>
                  <button type="button" data-anki-del="${escapeHtml(c.id)}" class="studio-audio-btn" title="Eliminar carta">🗑️</button>
                </div>
              </div>
            `;
          }).join('') : `<div class="text-xs text-[var(--muted-foreground)] text-center p-4">No se encontraron cartas con ese filtro.</div>`}
        </div>
      </section>
    `;
  }

  container.innerHTML = `<div class="space-y-4 anim-pop">${statsHtml}${subnavHtml}${bodyHtml}</div>`;

  container.querySelectorAll('[data-anki-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.ankiTab = btn.dataset.ankiTab;
      state.ankiFlipped = false;
      renderAnki(container);
    });
  });
  const flipCard = document.getElementById('anki-flip-card');
  if (flipCard) flipCard.addEventListener('click', () => {
    state.ankiFlipped = !state.ankiFlipped;
    renderAnki(container);
  });
  const revBtn = document.getElementById('btn-anki-reveal');
  if (revBtn) revBtn.addEventListener('click', () => { state.ankiFlipped = true; renderAnki(container); });
  const modeBtn = document.getElementById('btn-anki-rev');
  if (modeBtn) modeBtn.addEventListener('click', () => {
    state.ankiReverse = !state.ankiReverse;
    state.ankiFlipped = false;
    saveState();
    renderAnki(container);
  });
  const rotateBtn = document.getElementById('btn-anki-rotate');
  if (rotateBtn) rotateBtn.addEventListener('click', () => {
    rotateFreshAutoCards(5);
    renderAnki(container);
  });
  const autoBtn = document.getElementById('btn-anki-auto-batch');
  if (autoBtn) autoBtn.addEventListener('click', () => {
    addSmartBatchToAnki(6);
    renderAnki(container);
  });
  const goAdd = document.getElementById('btn-anki-go-add');
  if (goAdd) goAdd.addEventListener('click', () => { state.ankiTab = 'manage'; renderAnki(container); });
  container.querySelectorAll('[data-anki-speak]').forEach(btn => {
    btn.addEventListener('click', e => {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      speakDe(btn.dataset.ankiSpeak);
    });
  });
  container.querySelectorAll('[data-speak]').forEach(btn => {
    btn.addEventListener('click', () => speakDe(btn.dataset.speak));
  });
  container.querySelectorAll('[data-grade]').forEach(btn => {
    btn.addEventListener('click', () => {
      const dueNow = getDueAnkiCards();
      if (dueNow[0]) {
        reviewAnkiCard(dueNow[0].id, btn.dataset.grade);
        renderAnki(container);
      }
    });
  });
  container.querySelectorAll('[data-anki-cat]').forEach(btn => {
    btn.addEventListener('click', () => { state.ankiFilterCat = btn.dataset.ankiCat; renderAnki(container); });
  });
  bindAnkiSaveButtons(container);

  const form = document.getElementById('anki-form');
  if (form) {
    const inDe = document.getElementById('anki-in-de');
    const inEs = document.getElementById('anki-in-es');
    const inEx = document.getElementById('anki-in-ex');
    const inTag = document.getElementById('anki-in-tag');
    const testBtn = document.getElementById('btn-anki-test-voice');
    if (testBtn) testBtn.addEventListener('click', () => speakDe((inDe && inDe.value) || ''));
    form.addEventListener('submit', e => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      const added = saveCardToAnki({
        front: inDe ? inDe.value : '',
        back: inEs ? inEs.value : '',
        example: inEx ? inEx.value : '',
        tag: inTag ? inTag.value : 'C1 · Vocabulario',
        source: 'user'
      });
      if (added) {
        state.ankiDraft = { de: '', es: '', ex: '', tag: (inTag && inTag.value) || 'C1 · Vocabulario' };
        renderAnki(container);
      }
    });
  }
  const searchEl = document.getElementById('anki-search');
  if (searchEl) searchEl.addEventListener('input', () => {
    state.ankiSearch = searchEl.value;
    renderAnki(container);
  });
  container.querySelectorAll('[data-anki-reset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = state.ankiCards.find(x => x.id === btn.dataset.ankiReset);
      if (c) { c.reps = 0; c.interval = 0; c.dueAt = Date.now(); saveState(); renderHeaderStats(); renderAnki(container); }
    });
  });
  container.querySelectorAll('[data-anki-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.ankiCards = state.ankiCards.filter(x => x.id !== btn.dataset.ankiDel);
      saveState();
      renderHeaderStats();
      renderAnki(container);
    });
  });
}

function hideSelectionChip() {
  const host = document.getElementById('anki-selection-host');
  if (!host) return;
  host.classList.add('hidden');
  host.innerHTML = '';
}

function checkTextSelectionForAnki() {
  if (state.isAnki || typeof window === 'undefined' || typeof window.getSelection !== 'function') return;
  const sel = window.getSelection();
  const txt = sel ? String(sel.toString() || '').replace(/\s+/g, ' ').trim() : '';
  if (txt.length < 2 || txt.length > 70) {
    hideSelectionChip();
    return;
  }
  const host = document.getElementById('anki-selection-host');
  if (!host) return;
  const short = txt.length > 28 ? `${txt.slice(0, 28)}…` : txt;
  host.classList.remove('hidden');
  host.innerHTML = `<button type="button" id="btn-sel-to-anki" class="studio-sel-chip anim-pop">🃏 Guardar «${escapeHtml(short)}» en Karten</button>`;
  const btn = document.getElementById('btn-sel-to-anki');
  if (btn) btn.addEventListener('click', () => {
    state.ankiDraft = { de: txt, es: '', ex: '', tag: 'C1 · Vocabulario' };
    hideSelectionChip();
    openAnki('manage');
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
  on('btn-anki-open', 'click', () => openAnki());
  on('btn-badges-open', 'click', () => {
    clearAllTimers();
    state.isAnki = false;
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

  const viewHost = document.getElementById('view-container');
  if (viewHost) {
    viewHost.addEventListener('mouseup', () => setTimeout(checkTextSelectionForAnki, 30));
    viewHost.addEventListener('keyup', () => setTimeout(checkTextSelectionForAnki, 30));
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      hideSelectionChip();
      if (state.activeOttoMeme) { state.activeOttoMeme = null; stopDeAudio(); renderOttoMemePopup(); }
      if (state.activePerle || state.perleAllSeen) { state.activePerle = null; state.perleAllSeen = false; renderSprachperlePopup(); }
      return;
    }
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
    if (state.isAnki && state.ankiTab === 'study') {
      const dueNow = getDueAnkiCards();
      if (!dueNow.length) return;
      if (e.key === ' ') {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        const f = document.getElementById('anki-flip-card');
        if (f) f.click();
      } else if (state.ankiFlipped && ['1', '2', '3', '4'].includes(e.key)) {
        const grades = ['again', 'hard', 'good', 'easy'];
        const b = document.querySelector(`[data-grade="${grades[Number(e.key) - 1]}"]`);
        if (b) b.click();
      } else if (e.key === 'a' || e.key === 'r' || e.key === 'A' || e.key === 'R') {
        speakDe(dueNow[0].speak || dueNow[0].front);
      }
      return;
    }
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
ensureDailyAnkiDrip();
applyTheme();
bindGlobalControls();
initPwa();
renderHeaderStats();
renderTabs();
renderView();
renderSprachperlePopup();
renderOttoMemePopup();
