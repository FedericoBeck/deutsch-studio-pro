#!/usr/bin/env node
'use strict';

const fs = require('fs');
const vm = require('vm');
const path = require('path');
const assert = require('assert');

const ROOT = '/Users/federico/.gemini/antigravity/scratch/deutsch-studio-pro';
const ARTIFACT = '/Users/federico/.gemini/antigravity/brain/b5a3a755-4564-403b-a9ad-78d86f98f750/deutsch-studio-pro.html';
const PORTABLE = path.join(ROOT, 'index.html');
const AUDIO_DIR = path.join(ROOT, 'audio');

function makeDom() {
  const els = new Map();
  const makeEl = id => {
    const obj = {
      id,
      innerHTML: '',
      textContent: '',
      style: {},
      dataset: {},
      disabled: false,
      _classes: new Set(),
      _listeners: {},
      classList: {
        add: (...c) => c.forEach(x => obj._classes.add(x)),
        remove: (...c) => c.forEach(x => obj._classes.delete(x)),
        toggle: (c, f) => { if (f === undefined) { if (obj._classes.has(c)) obj._classes.delete(c); else obj._classes.add(c); } else if (f) obj._classes.add(c); else obj._classes.delete(c); },
        contains: c => obj._classes.has(c)
      },
      addEventListener: (e, fn) => { (obj._listeners[e] = obj._listeners[e] || []).push(fn); },
      click: () => { (obj._listeners.click || []).forEach(fn => fn({ target: obj })); },
      querySelector: () => null,
      querySelectorAll: () => []
    };
    return obj;
  };
  const storage = {};
  const document = {
    body: makeEl('body'),
    documentElement: { setAttribute: () => {}, removeAttribute: () => {} },
    getElementById: id => { if (!els.has(id)) els.set(id, makeEl(id)); return els.get(id); },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {}
  };
  const window = {
    document,
    speechSynthesis: { getVoices: () => [], speak: () => {}, cancel: () => {} },
    localStorage: { getItem: k => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); }, removeItem: k => { delete storage[k]; } }
  };
  return { document, window, storage };
}

function testHtml(label, html, expectedBase) {
  // CSS hygiene checks
  if (label.includes('artifact')) {
    const stylePart = html.match(/<style>([\s\S]*?)<\/style>/)[1];
    assert(!stylePart.includes(':root'), `${label}: artifact must not define :root`);
    assert(!html.includes('bg-white'), `${label}: artifact must not use bg-white`);
    assert(!/text-gray-\d+/.test(html), `${label}: artifact must not use text-gray-*`);
    assert(!html.includes('dark:'), `${label}: artifact must not use dark:`);
  } else {
    assert(!html.includes('tailwindcss.min.js'), `${label}: portable must not load external CDN`);
  }

  const script = html.match(/<script>([\s\S]*)<\/script>\s*<\/body>/)[1];
  const dom = makeDom();
  const ctx = vm.createContext({
    window: dom.window,
    document: dom.document,
    console, Math, Date, Set, Map, Array, Object, String, Number, Boolean, JSON, RegExp, Error,
    setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {}
  });
  vm.runInContext(script, ctx, { filename: label });

  const b = vm.runInContext('({ MODULES, FUNDAMENTE_META, BADGES, RANKS, AUDIO_BASE, AUDIO_KEYS, SHADOWING_TRACKS, REDEWENDUNGEN_BANK, SPRACHPERLEN, state, switchModule, switchTab, openTagesMix, openFundamente, handleDrillChoice, nextDrillCard, nextPartikelDrill, nextTonDuell, nextFvgDrill, nextFvgMirror, nextKonnektorDrill, nextKonnektorMixer, nextSyntaxDrill, nextSyntaxMirror, nextRektionDrill, nextDaWoDrill, nextRedewendungDrill, nextFundPronomenDrill, nextFundKasusDrill, nextFundAdjektivDrill, nextFundZeitenDrill, nextMegaMixCard, nextMonologMission, nextTagesMixCard, hashPhrase })', ctx);

  // 1. Structure counts
  assert.strictEqual(b.MODULES.length, 6, `${label}: expected 6 curriculum modules`);
  assert.strictEqual(b.RANKS.length, 6, `${label}: expected 6 ranks`);
  assert.strictEqual(b.BADGES.length, 20, `${label}: expected 20 badges`);
  assert.strictEqual(b.SHADOWING_TRACKS.length, 18, `${label}: expected 18 shadowing tracks`);
  assert.strictEqual(b.SPRACHPERLEN.length, 30, `${label}: expected 30 Sprachperlen`);
  assert.strictEqual(b.AUDIO_BASE, expectedBase, `${label}: unexpected AUDIO_BASE`);

  // 2. #topic-switcher must contain strictly the 6 curriculum modules (NEVER tagesmix or fundamente)
  const swHtml = dom.document.getElementById('topic-switcher').innerHTML;
  assert(!swHtml.includes('data-mod-id="tagesmix"'), `${label}: tagesmix must stay apart from #topic-switcher`);
  assert(!swHtml.includes('data-mod-id="fundamente"'), `${label}: fundamente must stay apart from #topic-switcher`);
  for (const m of b.MODULES) {
    assert(swHtml.includes(`data-mod-id="${m.id}"`), `${label}: missing module ${m.id} in switcher`);
  }

  // 3. Render every module & every tab + standalone Tages-Mix + Vitrina
  const view = dom.document.getElementById('view-container');
  for (const m of b.MODULES) {
    b.switchModule(m.id);
    for (const t of m.tabs) {
      b.switchTab(t.id);
      assert(view.innerHTML.length > 100, `${label}/${m.id}/${t.id} rendered empty`);
    }
  }
  b.openTagesMix();
  assert.strictEqual(b.state.isTagesMix, true, `${label}: openTagesMix must activate Tages-Mix`);
  assert(view.innerHTML.length > 100, `${label}: Tages-Mix rendered empty`);
  b.openTagesMix();
  assert.strictEqual(b.state.isTagesMix, false, `${label}: second openTagesMix must return to module`);

  // Standalone A1->C2 Fundamente hub & all 6 tabs
  b.openFundamente();
  assert.strictEqual(b.state.isFundamente, true, `${label}: openFundamente must activate Fundamente`);
  for (const ft of b.FUNDAMENTE_META.tabs) {
    b.switchTab(ft.id);
    assert(view.innerHTML.length > 100, `${label}/fundamente/${ft.id} rendered empty`);
  }
  b.openFundamente();
  assert.strictEqual(b.state.isFundamente, false, `${label}: second openFundamente must return to module`);

  // 4. Test all generators x100 + strict anti-spoiler guard
  const drillGens = [
    ['partikel', () => b.nextPartikelDrill(new Set())],
    ['tonDuell', () => b.nextTonDuell(new Set())],
    ['fvg', () => b.nextFvgDrill(new Set())],
    ['konnektor', () => b.nextKonnektorDrill(new Set())],
    ['syntax', () => b.nextSyntaxDrill(new Set())],
    ['rektion', () => b.nextRektionDrill(new Set())],
    ['dawo', () => b.nextDaWoDrill(new Set())],
    ['redewendung', () => b.nextRedewendungDrill(new Set())],
    ['fund_pronomen', () => b.nextFundPronomenDrill(new Set())],
    ['fund_kasus', () => b.nextFundKasusDrill(new Set())],
    ['fund_adjektiv', () => b.nextFundAdjektivDrill(new Set())],
    ['fund_zeiten', () => b.nextFundZeitenDrill(new Set())]
  ];
  for (const [name, gen] of drillGens) {
    for (let i = 0; i < 100; i++) {
      const c = gen();
      assert(c && c.options && c.options.length === 4 && c.correct >= 0 && c.correct < 4, `${label}/${name}: invalid options`);
      assert(c.speakDe && !c.speakDe.includes('___'), `${label}/${name}: blank in speakDe`);
      const win = String(c.options[c.correct]).trim();
      if (win.length >= 2 && name !== 'dawo' && name !== 'rektion') {
        const esc = win.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(^|[^a-zA-ZäöüßÄÖÜ])${esc}([^a-zA-ZäöüßÄÖÜ]|$)`, 'i');
        assert(!re.test(c.ottoHint), `${label}/${name}: ottoHint leaked answer "${win}": ${c.ottoHint}`);
      }
    }
  }

  // 5. Tages-Mix interleaving: zero consecutive same-module cards across 60 draws
  let prevMod = '';
  const tmSeen = new Set();
  for (let i = 0; i < 60; i++) {
    const card = b.nextTagesMixCard(tmSeen, prevMod);
    assert.notStrictEqual(card.fromModule, prevMod, `${label}: Tages-Mix repeated module consecutively (${prevMod})`);
    prevMod = card.fromModule;
  }

  // 5b. Mega-Mix A1->C2 interleaving: zero consecutive same-bucket cards + valid CEFR tag
  let prevBucket = '';
  const mmSeen = new Set();
  for (let i = 0; i < 60; i++) {
    const mc = b.nextMegaMixCard(mmSeen, prevBucket);
    assert.notStrictEqual(mc.megaBucket, prevBucket, `${label}: Mega-Mix repeated bucket consecutively (${prevBucket})`);
    assert(/^(A1|A2|B1|B2|C1|C2)$/.test(mc.cefr), `${label}: invalid CEFR tag "${mc.cefr}"`);
    prevBucket = mc.megaBucket;
  }

  // 6. Monolog missions: 30 draws with 3 distinct C1 constraints
  for (let i = 0; i < 30; i++) {
    const mm = b.nextMonologMission(new Set());
    assert.strictEqual(mm.constraints.length, 3);
    assert.strictEqual(new Set(mm.constraints.map(c => c.type)).size, 3);
  }

  // 7. Mixer token parity across 20 draws
  for (let i = 0; i < 20; i++) {
    const mx = b.nextKonnektorMixer(new Set());
    assert.strictEqual([...mx.tokens].sort().join('|'), [...mx.solutions[0].split(' ')].sort().join('|'), `${label}/mixer ${mx.id}: tokens mismatch`);
  }

  // 8. Interactive Socratic Otto coaching & 2-turn spaced repetition
  b.openTagesMix();
  const cur = b.state.activeDrill;
  const wrongIdx = cur.options.findIndex((_, i) => i !== cur.correct);
  b.handleDrillChoice(wrongIdx, 'tagesmix', view);
  assert.strictEqual(b.state.drillResolved, false);
  assert(b.state.drillOttoHint && b.state.drillOttoHint.length > 5);
  assert.strictEqual(b.state.drillReviewQueue.length, 1);
  const sp = b.handleDrillChoice(cur.correct, 'tagesmix', view);
  assert.strictEqual(sp, cur.speakDe);
  assert.strictEqual(b.state.drillResolved, true);
  assert(b.state.xp > 0);
  assert.strictEqual(b.state.stats.ottoRescues, 1);

  // 9. Audio MP3 existence check on disk (> 1000 bytes)
  assert(b.AUDIO_KEYS.size >= 150, `${label}: expected >= 150 AUDIO_KEYS, got ${b.AUDIO_KEYS.size}`);
  for (const key of b.AUDIO_KEYS) {
    const p = path.join(AUDIO_DIR, `${key}.mp3`);
    assert(fs.existsSync(p) && fs.statSync(p).size > 1000, `${label}: missing/small MP3 ${key}.mp3`);
  }
  for (const sh of b.SHADOWING_TRACKS) {
    assert(b.AUDIO_KEYS.has(b.hashPhrase(sh.cleanText)), `${label}: missing shadowing audio for ${sh.id}`);
  }
  for (const rw of b.REDEWENDUNGEN_BANK) {
    assert(b.AUDIO_KEYS.has(b.hashPhrase(rw.ex)), `${label}: missing idiom audio for ${rw.idiom}`);
  }
  for (const spItem of b.SPRACHPERLEN) {
    assert(b.AUDIO_KEYS.has(b.hashPhrase(spItem.dePhrase)), `${label}: missing Sprachperle audio for ${spItem.id}`);
  }

  console.log(`PASS: ${label} (6 modules, Tages-Mix interleaving, 18 shadowing tracks, 30 Sprachperlen, ${b.AUDIO_KEYS.size} neural MP3s)`);
}

testHtml('deutsch-studio-pro.html (artifact)', fs.readFileSync(ARTIFACT, 'utf8'), 'https://federicobeck.github.io/deutsch-studio-pro/audio/');
const portableHtmlStr = fs.readFileSync(PORTABLE, 'utf8');
testHtml('index.html (portable)', portableHtmlStr, 'audio/');

// PWA verification
const manifestPath = path.join(ROOT, 'manifest.webmanifest');
assert(fs.existsSync(manifestPath), 'Missing manifest.webmanifest');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert.strictEqual(manifest.display, 'standalone', 'manifest display must be standalone');
for (const icon of (manifest.icons || [])) {
  const iconPath = path.join(ROOT, icon.src);
  assert(fs.existsSync(iconPath) && fs.statSync(iconPath).size > 1000, `Missing/small icon: ${icon.src}`);
}
assert(fs.existsSync(path.join(ROOT, 'icons', 'apple-touch-icon.png')), 'Missing apple-touch-icon.png');
assert(fs.existsSync(path.join(ROOT, 'sw.js')), 'Missing sw.js');
assert(portableHtmlStr.includes('rel="manifest"'), 'portable missing manifest link');
assert(portableHtmlStr.includes('apple-mobile-web-app-capable'), 'portable missing iOS web-app meta');
assert(portableHtmlStr.includes('apple-touch-icon'), 'portable missing apple-touch-icon link');
assert(portableHtmlStr.includes('id="btn-install-app"'), 'portable missing #btn-install-app');
assert(portableHtmlStr.includes('serviceWorker.register'), 'portable missing serviceWorker.register');
console.log('PASS: PWA manifest, Otto PNG icons, sw.js & install prompt verified');

console.log('ALL DEUTSCH-STUDIO PRO VERIFICATION CHECKS PASSED!');
