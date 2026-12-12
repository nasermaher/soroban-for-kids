/* Stages 2–7 of the play page (play.html?stage=N). One engine, a list of levels per stage.
   Stage 1 stays the play page's own tested code; this file takes over the page only when a stage ≥ 2 is asked for.
   Rules kept from the play page (see PRINCIPLES.md): no word on the child's screen (m11), no error sound or red (m8),
   help in steps and the page never moves a bead for the child (m9), a surprise at the end of 5 minutes (m5, m10),
   progress kept in this browser only (m14), touch and mouse (m16). */
window.Games = (function () {
  const S = window.Soroban, rnd = S.rnd;
  const SESSION_MS = 5 * 60 * 1000;
  const UNLOCK = 5;              // first-try answers in a row that open the next level (from practice, as on the play page)
  const N = '#1d2a4d';
  const STICKERS = [
    { c: '#7cc6fe', s: `<circle cx="50" cy="50" r="20" fill="#ffc83d"/>${[...Array(8)].map((_, i) => `<rect x="47" y="10" width="6" height="16" rx="3" fill="#ffc83d" transform="rotate(${i * 45} 50 50)"/>`).join('')}<circle cx="43" cy="47" r="2.5" fill="${N}"/><circle cx="57" cy="47" r="2.5" fill="${N}"/><path d="M42 56q8 7 16 0" stroke="${N}" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    { c: '#ff9f7f', s: `<path d="M20 50q25-28 50 0q-25 28-50 0z" fill="#ff7a3d"/><path d="M68 50l18-14v28z" fill="#ff7a3d"/><circle cx="34" cy="46" r="4" fill="#fff"/><circle cx="35" cy="46" r="2" fill="${N}"/><path d="M48 40q6 10 0 20" stroke="#ffd0b8" stroke-width="3" fill="none"/>` },
    { c: '#b8e986', s: `${[...Array(6)].map((_, i) => `<ellipse cx="50" cy="28" rx="11" ry="17" fill="#ff6fa5" transform="rotate(${i * 60} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="12" fill="#ffd84d"/><rect x="48" y="62" width="4" height="30" fill="#3c9a3c"/>` },
    { c: '#ffd1e8', s: `<path d="M24 34l8-18 12 14h12l12-14 8 18v22q0 26-26 26t-26-26z" fill="#ffa64d"/><circle cx="40" cy="52" r="4" fill="${N}"/><circle cx="60" cy="52" r="4" fill="${N}"/><path d="M47 62h6l-3 4z" fill="#e0567a"/><path d="M30 64h-14M30 68l-12 4M70 64h14M70 68l12 4" stroke="${N}" stroke-width="2"/>` },
    { c: '#a8e6cf', s: `<rect x="44" y="62" width="12" height="28" rx="3" fill="#8a5a3b"/><circle cx="50" cy="40" r="26" fill="#3c9a3c"/><circle cx="34" cy="52" r="16" fill="#46ad46"/><circle cx="66" cy="52" r="16" fill="#46ad46"/><circle cx="42" cy="36" r="4" fill="#e0352b"/><circle cx="60" cy="46" r="4" fill="#e0352b"/>` },
    { c: '#c9b8ff', s: `<ellipse cx="48" cy="56" rx="26" ry="20" fill="#3fa9f5"/><circle cx="70" cy="40" r="13" fill="#3fa9f5"/><path d="M82 40l10 4-10 4z" fill="#ffb020"/><circle cx="73" cy="37" r="3" fill="${N}"/><path d="M30 52q14-18 30 0" fill="#2b8ad6"/>` },
    { c: '#ffe08a', s: `<ellipse cx="48" cy="56" rx="28" ry="20" fill="#3c9a3c"/><path d="M28 50l10-10h20l10 10-10 10H38z" fill="#62c062"/><circle cx="82" cy="54" r="10" fill="#8bd18b"/><circle cx="85" cy="51" r="2.5" fill="${N}"/><rect x="26" y="70" width="10" height="10" rx="4" fill="#8bd18b"/><rect x="58" y="70" width="10" height="10" rx="4" fill="#8bd18b"/>` },
    { c: '#9ad7f0', s: `<path d="M18 62h64l-10 18H28z" fill="#e0352b"/><rect x="48" y="16" width="4" height="46" fill="${N}"/><path d="M52 18q24 16 0 40z" fill="#fff"/><path d="M48 24q-18 14 0 34z" fill="#ffd84d"/><path d="M10 86q10-6 20 0t20 0 20 0 20 0" stroke="#2f7fd0" stroke-width="4" fill="none"/>` },
    { c: '#ffc4a3', s: `<path d="M20 48l30-26 30 26z" fill="#e0352b"/><rect x="26" y="48" width="48" height="36" fill="#fff3c4"/><rect x="44" y="62" width="12" height="22" fill="#8a5a3b"/><rect x="30" y="54" width="10" height="10" fill="#7cc6fe"/><rect x="60" y="54" width="10" height="10" fill="#7cc6fe"/>` },
    { c: '#d4f5a8', s: `<ellipse cx="34" cy="38" rx="18" ry="14" fill="#ff6fa5"/><ellipse cx="66" cy="38" rx="18" ry="14" fill="#ff6fa5"/><ellipse cx="36" cy="64" rx="13" ry="11" fill="#ffa64d"/><ellipse cx="64" cy="64" rx="13" ry="11" fill="#ffa64d"/><rect x="47" y="30" width="6" height="44" rx="3" fill="${N}"/><path d="M48 30q-6-12-12-14M52 30q6-12 12-14" stroke="${N}" stroke-width="2" fill="none"/>` },
    { c: '#f7c6ff', s: `<circle cx="52" cy="50" r="22" fill="#e8a317"/><path d="M52 50m-12 0a12 12 0 1 1 12 12" stroke="#c47a10" stroke-width="4" fill="none"/><path d="M14 76q4-10 20-10h40q10 0 10 10z" fill="#9bd36b"/><path d="M80 66l4-14M84 66l8-10" stroke="${N}" stroke-width="3" stroke-linecap="round"/><circle cx="84" cy="52" r="3" fill="${N}"/><circle cx="92" cy="56" r="3" fill="${N}"/>` },
    { c: '#1d2a4d', s: `<path d="M50 10q22 20 16 56H34q-6-36 16-56z" fill="#f2f2f2"/><circle cx="50" cy="38" r="8" fill="#7cc6fe" stroke="${N}" stroke-width="3"/><path d="M34 54l-12 16h14zM66 54l12 16H64z" fill="#e0352b"/><path d="M40 66q10 26 20 0z" fill="#ffb020"/>` }
  ];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---- problems ----
  const only = (...ok) => t => [...t].every(x => ok.includes(x));
  const has = x => t => t.has(x);
  // Walk a problem's steps; every step must pass its test and stay within 0..max.
  const valid = (p, test, max) => {
    let v = p.a; if (v < 0 || v > max) return false;
    for (let i = 0; i < p.ops.length; i++) {
      const [op, b] = p.ops[i];
      if (b <= 0 || (op === '-' && b > v)) return false;
      const pl = S.plan(v, op, b);
      if (!test(pl.tags, i)) return false;
      v = pl.result; if (v < 0 || v > max) return false;
    }
    return true;
  };
  const opR = () => Math.random() < .5 ? '+' : '-';
  // One step: a op b, with op fixed or random.
  const one = (op, aR, bR, test, max) => () => S.pick(() => ({ a: rnd(...aR), ops: [[op || opR(), rnd(...bR)]] }), p => valid(p, test, max));
  // A chain of k steps.
  const chain = (k, aR, bR, test, max, whole) => () => S.pick(() => ({ a: rnd(...aR), ops: [...Array(k)].map(() => [opR(), rnd(...bR)]) }), p => valid(p, test, max) && (!whole || whole(p)));
  // Mostly the new rule, sometimes a review problem of the earlier rule.
  const mostly = (fresh, review, share) => () => (Math.random() < share ? fresh : review)();
  const anyFive = p => { let v = p.a; return p.ops.some(([op, b]) => { const pl = S.plan(v, op, b); v = pl.result; return pl.tags.has('five'); }); };

  const D = only('direct'), F = only('five'), T = only('ten'), FD = only('five', 'direct'), noMix = t => !t.has('mix');
  const STAGES = {
    2: { edge: '#2fa84f', levels: [
      { kind: 'do', n: 1, make: one('+', [0, 8], [1, 9], D, 9) },
      { kind: 'do', n: 1, make: one('-', [1, 9], [1, 9], D, 9) },
      { kind: 'do', n: 1, make: chain(2, [0, 9], [1, 8], D, 9) } ] },
    3: { edge: '#2f7fd0', levels: [
      { kind: 'do', n: 1, make: mostly(one('+', [1, 4], [1, 4], F, 9), one(null, [0, 9], [1, 9], D, 9), .75) },
      { kind: 'do', n: 1, make: mostly(one('-', [5, 8], [1, 4], F, 9), one(null, [0, 9], [1, 9], D, 9), .75) },
      { kind: 'do', n: 1, make: chain(2, [0, 9], [1, 6], FD, 9, anyFive) } ] },
    4: { edge: '#e8a317', levels: [
      { kind: 'show', n: 2, make: () => ({ a: Math.random() < .25 ? 10 * rnd(1, 9) : rnd(10, 99), ops: [] }) },   // round tens too (10, 20 …)
      { kind: 'read', n: 2, make: () => ({ a: rnd(10, 99), ops: [] }) },
      { kind: 'show', n: 3, make: () => ({ a: rnd(100, 999), ops: [] }) },
      { kind: 'do', n: 2, make: one(null, [10, 89], [10, 88], D, 99) } ] },
    5: { edge: '#e0567a', levels: [
      { kind: 'do', n: 2, make: one('+', [1, 19], [1, 9], T, 99) },
      { kind: 'do', n: 2, make: one('-', [10, 29], [1, 9], T, 99) },
      { kind: 'do', n: 2, make: mostly(one(null, [1, 49], [1, 9], T, 99), one(null, [1, 49], [1, 9], t => noMix(t) && !t.has('ten'), 99), .6) } ] },
    6: { edge: '#7a5cd6', levels: [
      { kind: 'do', n: 2, make: one(null, [1, 89], [1, 9], has('mix'), 99) },
      { kind: 'do', n: 3, make: one(null, [10, 99], [10, 99], () => true, 199) },
      { kind: 'do', n: 3, make: chain(3, [10, 99], [1, 59], () => true, 199) } ] },
    7: { edge: '#1d2a4d', levels: [
      { kind: 'flash', n: 1, ms: 2200, make: one(null, [1, 9], [1, 9], D, 9) },
      { kind: 'flash', n: 1, ms: 1800, make: chain(2, [1, 9], [1, 8], FD, 9) },
      { kind: 'flash', n: 2, ms: 1800, make: chain(2, [3, 19], [1, 9], noMix, 30) } ] }
  };
  const EDGE = { 1: '#1d2a4d' }; Object.keys(STAGES).forEach(k => { EDGE[k] = STAGES[k].edge; });
  EDGE[7] = '#0f8b8d'; STAGES[7].edge = '#0f8b8d';
  const result = p => p.ops.reduce((v, [op, b]) => op === '+' ? v + b : v - b, p.a);
  const minus = '−';

  // ---- sound: short tones only, from a tap; no error sound exists ----
  let ac = null;
  const tone = (f, t0, d, vol) => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05);
    } catch (e) {}
  };
  const tick = () => tone(660, 0, .08, .08);
  const chime = () => { tone(784, 0, .25, .2); tone(1047, .12, .35, .2); tone(1319, .24, .5, .18); };
  const fanfare = () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .12, .4, .18));

  const ICON = {
    stages: `<svg width="32" height="32" viewBox="0 0 32 32"><rect x="3" y="3" width="11" height="11" rx="3" fill="${N}"/><rect x="18" y="3" width="11" height="11" rx="3" fill="#2fa84f"/><rect x="3" y="18" width="11" height="11" rx="3" fill="#2f7fd0"/><rect x="18" y="18" width="11" height="11" rx="3" fill="#e8a317"/></svg>`,
    moon: `<svg width="40" height="40" viewBox="0 0 40 40"><path d="M27 6a15 15 0 1 0 7 22A12 12 0 0 1 27 6z" fill="${N}"/></svg>`,
    eye: `<svg width="46" height="40" viewBox="0 0 46 40"><path d="M3 20q20-24 40 0q-20 24-40 0z" fill="none" stroke="${N}" stroke-width="4"/><circle cx="23" cy="20" r="7" fill="${N}"/></svg>`,
    go: `<svg width="54" height="54" viewBox="0 0 54 54"><path d="M12 28l10 10 20-22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    play: `<svg width="54" height="54" viewBox="0 0 54 54"><path d="M18 12l26 15-26 15z" fill="#fff"/></svg>`,
    star: `<svg width="40" height="40" viewBox="0 0 44 44"><path d="M22 2l6 13 14 2-10 10 3 14-13-7-13 7 3-14L2 17l14-2z" fill="#f59e0b" stroke="${N}" stroke-width="2"/></svg>`,
    jar: `<svg width="70" height="84" viewBox="0 0 70 84"><rect x="20" y="2" width="30" height="10" rx="3" fill="${N}"/><path d="M14 14h42c4 0 6 3 6 7v50c0 7-5 11-11 11H19c-6 0-11-4-11-11V21c0-4 2-7 6-7z" fill="#fff" fill-opacity=".7" stroke="${N}" stroke-width="3"/><path d="M35 24l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#f59e0b"/></svg>`,
    think: `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M30 70q-22 0-22-18t20-18q2-22 26-22t28 18q26-2 28 20t-24 20z" fill="#fff"/><circle cx="22" cy="80" r="6" fill="#fff"/><circle cx="10" cy="88" r="3" fill="#fff"/><circle cx="44" cy="44" r="6" fill="${N}"/><circle cx="62" cy="44" r="6" fill="${N}"/><circle cx="80" cy="44" r="6" fill="${N}"/></svg>`
  };


  // ---- which stages are open (this browser only). Stage 2 opens after stage 1's ladder (play page), each next one after the last level of the one before. ----
  const load = () => { try { return JSON.parse(localStorage.getItem('sfk-games') || '{}'); } catch (e) { return {}; } };
  const store = all => { try { localStorage.setItem('sfk-games', JSON.stringify(all)); } catch (e) {} };
  const openStages = () => Math.min(Math.max(1, load().stages | 0), 7);
  const openStage = k => { const all = load(); if ((all.stages | 0) < k) { all.stages = Math.min(k, 7); store(all); } };
  const wanted = () => { const k = +new URLSearchParams(location.search).get('stage'); return k >= 2 && k <= 7 ? k : 0; };
  // Stage picker: big numbered tiles, the locked ones faded. Wordless.
  const pickerHtml = () => `<div class="over" id="picker" role="dialog" aria-label="المراحل"><div class="tiles">${[1, 2, 3, 4, 5, 6, 7].map(k => k <= openStages()
      ? `<a class="tilek" href="${k === 1 ? 'play.html' : 'play.html?stage=' + k}" style="background:${EDGE[k]}" aria-label="المرحلة ${k}">${k}</a>`
      : `<span class="tilek off" aria-label="المرحلة ${k} مقفلة">${k}</span>`).join('')}</div>
      <div><button class="play" data-close aria-label="رجوع">${ICON.play}</button></div></div>`;
  // Used by the play page (stage 1): a picker link for its level row, and the overlay itself.
  function picker(host) {
    const old = document.getElementById('picker'); if (old) old.remove();
    host.insertAdjacentHTML('beforeend', pickerHtml());
    const p = document.getElementById('picker');
    p.querySelector('[data-close]').onclick = () => p.classList.remove('on');
    p.classList.add('on');
  }
  const pickerLink = () => `<a href="#" data-stages aria-label="المراحل" class="stg${openStages() > 1 ? ' new' : ''}">${ICON.stages}</a>`;

  function start(stage) {
    const ST = STAGES[stage], L = ST.levels;
    openStage(stage);   // a parent who follows a lesson's link opens that stage on purpose
    document.querySelectorAll('head style').forEach(s => s.remove());
    if (!document.getElementById('gcss')) document.head.insertAdjacentHTML('beforeend', '<link id="gcss" rel="stylesheet" href="assets/games.css">');
    document.title = 'العب: المرحلة ' + stage;
    document.documentElement.style.setProperty('--edge', ST.edge);
    document.body.innerHTML = `
<main id="main">
  <nav class="lv" id="lv" aria-label="المستويات"><a href="#" data-stages aria-label="المراحل">${ICON.stages}</a><span class="sbadge" aria-label="المرحلة ${stage}">${stage}</span></nav>
  <div class="top" aria-live="polite"><div id="expr"></div><div id="choices" aria-label="اختر العدد"></div></div>
  <div class="stage" id="stage"><div id="think">${ICON.think}</div><div id="rods" aria-label="أعمدة السوروبان: المس الخرزات"></div><div id="ghost" aria-hidden="true"></div></div>
  <div class="bar">
    <button id="moon" aria-label="من جديد">${ICON.moon}</button>
    <button id="go" aria-label="تحقّق">${ICON.go}</button>
    <div class="jar" aria-label="النجوم">${ICON.jar}<span id="count">0</span></div>
  </div>
</main>
<div class="over" id="end" role="dialog" aria-label="انتهت الجلسة"><div id="sticker"></div><div class="endstars">${ICON.star}<span id="endcount">0</span></div><div><button class="play" id="again" aria-label="العب مرة أخرى">${ICON.play}</button></div></div>
<div class="over" id="unlock" role="dialog" aria-label="مستوى جديد"><div class="badge" id="ubadge">2</div><div><button class="play" id="ugo" aria-label="ابدأ المستوى الجديد">${ICON.play}</button></div></div>`;
    document.body.insertAdjacentHTML('beforeend', pickerHtml());
    const pk = document.getElementById('picker');
    document.querySelector('[data-stages]').onclick = e => { e.preventDefault(); pk.remove(); document.body.insertAdjacentHTML('beforeend', pickerHtml()); const p = document.getElementById('picker'); p.querySelector('[data-close]').onclick = () => p.classList.remove('on'); p.classList.add('on'); };
    const $ = id => document.getElementById(id);
    const main = $('main'), expr = $('expr'), choices = $('choices'), rodsEl = $('rods'), ghost = $('ghost'), count = $('count'), moon = $('moon');

    // ---- saved state (this browser only) ----
    const key = 's' + stage;
    let stars = 0;
    try { stars = +localStorage.getItem('sfk-stars') || 0; } catch (e) {}
    const G = Object.assign({ open: 1, level: 1 }, load()[key]);
    G.open = Math.min(Math.max(1, G.open | 0), L.length); G.level = Math.min(Math.max(1, G.level | 0), G.open);
    const save = () => { const all = load(); all[key] = G; store(all); try { localStorage.setItem('sfk-stars', stars); } catch (e) {} };
    count.textContent = stars;

    // ---- level badges: numerals only ----
    const lv = $('lv');
    L.forEach((_, i) => { const b = document.createElement('button'); b.textContent = i + 1; b.dataset.l = i + 1; lv.appendChild(b); });
    const drawLv = () => lv.querySelectorAll('button').forEach(b => { const k = +b.dataset.l; b.disabled = k > G.open; b.setAttribute('aria-pressed', k === G.level); });
    lv.addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (!b || b.disabled) return; G.level = +b.dataset.l; save(); drawLv(); newProblem(); });

    // ---- play ----
    let lev, rods = null, P, step, miss, run = 0, busy = false, began = 0, timers = [], nextStage = 0;
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const targets = () => { const t = [P.a]; P.ops.forEach(([op, b]) => t.push(op === '+' ? t[t.length - 1] + b : t[t.length - 1] - b)); return t; };
    const stepStart = () => step === 0 ? 0 : targets()[step - 1];
    const tokens = () => [String(P.a), ...P.ops.map(([op, b]) => (op === '+' ? '+' : minus) + b)];
    const drawExpr = () => { expr.innerHTML = tokens().map((t, i) => `<span class="${i < step ? 'done' : i === step ? 'now' : 'later'}">${t}</span>`).join(''); };
    const ghostOff = () => { ghost.classList.remove('on'); ghost.innerHTML = ''; };
    const buildRods = n => {
      document.documentElement.style.setProperty('--n', n);
      rods = S.row(rodsEl, { n, onChange: () => { tick(); } });
      fitRods();
    };
    // Rods take the stage height, unless the screen is too narrow for all of them.
    const fitRods = () => {
      const st = $('stage'), n = lev.n, w = st.clientWidth - (ghost.classList.contains('on') ? 26 + st.clientWidth * .22 : 0);
      const rh = Math.max(80, Math.min(st.clientHeight, 560, (w - 6 * n) / n * 2.5));
      st.style.setProperty('--rh', rh + 'px');
    };
    window.addEventListener('resize', () => lev && fitRods());

    function newProblem() {
      clearTimers(); ghostOff(); busy = false;
      lev = L[G.level - 1]; P = lev.make(); step = 0; miss = 0;
      main.className = ''; choices.innerHTML = ''; rodsEl.className = '';
      buildRods(lev.n);
      moon.innerHTML = ICON.moon; moon.setAttribute('aria-label', 'من جديد');
      if (lev.kind === 'read') {
        rods.set(P.a); rodsEl.classList.add('ro'); showChoices(); return;
      }
      if (lev.kind === 'flash') { rodsEl.classList.add('hide'); moon.innerHTML = ICON.eye; moon.setAttribute('aria-label', 'أعد العرض'); flash(lev.ms); return; }
      rods.set(0); drawExpr();
    }

    // ---- choices for «read» and «flash» ----
    function showChoices() {
      main.classList.add('choosing');
      const ans = lev.kind === 'flash' ? result(P) : P.a, max = lev.kind === 'flash' ? (lev.n > 1 ? 99 : 9) : 99, min = lev.kind === 'read' ? 10 : 0;
      // The answer and two near misses: the digits swapped (47 → 74), then ±1, ±5, ±10, ±2.
      const opts = [ans], tens = Math.floor(ans / 10), u = ans % 10, add = x => { if (opts.length < 3 && x >= min && x <= max && !opts.includes(x)) opts.push(x); };
      if (lev.kind === 'read' && u && tens !== u) add(10 * u + tens);
      shuffle([1, -1, 5, -5, 10, -10, 2, -2]).forEach(d => add(ans + d));
      choices.innerHTML = shuffle(opts).map(x => `<button data-v="${x}">${x}</button>`).join('');
    }
    choices.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled || busy) return;
      began = began || Date.now();
      const ans = lev.kind === 'flash' ? result(P) : P.a;
      if (+b.dataset.v === ans) { done(miss === 0); return; }
      b.disabled = true; miss++;
      if (lev.kind === 'flash') {
        if (miss === 1) later(() => flash(lev.ms * 1.4), 400);              // see it again, slower
        else { ghost.innerHTML = S.rowSvg(ans, lev.n); ghost.classList.add('on'); }  // then the answer on rods
      } else if (miss >= 2) { rods.hint(ans); }
    });

    // ---- flash (stage 7): the numbers come one at a time, the rods stay in the head ----
    function flash(ms) {
      busy = true; main.classList.remove('choosing'); main.classList.add('flashing'); choices.innerHTML = ''; ghostOff();
      const tk = tokens(); let i = 0;
      const show = () => {
        if (i >= tk.length) { expr.innerHTML = ''; main.classList.remove('flashing'); busy = false; miss = miss || 0; showChoices(); main.classList.add('mental'); return; }
        expr.innerHTML = `<span class="now flash">${tk[i]}</span>`; tone(520 + 60 * i, 0, .12, .06); i++;
        later(() => { expr.innerHTML = ''; later(show, 250); }, ms);
      };
      later(show, 500);
    }

    // ---- check («do» and «show») ----
    $('go').onclick = () => {
      if (busy || lev.kind === 'read' || lev.kind === 'flash') return;
      began = began || Date.now();
      const v = rods.get(), t = targets()[step];
      if (v === t) {
        rodsEl.classList.remove('yes'); void rodsEl.offsetWidth; rodsEl.classList.add('yes'); ghostOff();
        const counted = lev.kind === 'show' || step > 0;
        step++;
        if (step > P.ops.length) { done(miss === 0 || !counted); return; }
        if (counted) run = miss === 0 ? run : 0;
        chime(); miss = 0; drawExpr(); rods.hint(null);
        return;
      }
      miss++;
      if (miss === 1) rods.hint(t);                                                   // the beads that must move pulse
      else if (miss === 2) { ghost.innerHTML = S.rowSvg(t, lev.n); ghost.classList.add('on'); fitRods(); }  // the answer beside
      else {                                                                          // the moves, one by one
        const from = stepStart(), seq = step === 0 ? [t] : S.plan(from, P.ops[step - 1][0], P.ops[step - 1][1]).states;
        ghost.classList.add('on'); fitRods();
        let k = 0; clearTimers();
        const walk = () => { ghost.innerHTML = S.rowSvg(k === 0 ? from : seq[k - 1], lev.n); k++; if (k <= seq.length) later(walk, 1100); else later(() => { k = 0; walk(); }, 1600); };
        walk();
      }
    };
    moon.onclick = () => {
      if (lev.kind === 'flash') { if (!busy && main.classList.contains('choosing')) flash(lev.ms * 1.4); return; }
      if (lev.kind === 'read' || busy) return;
      rods.set(stepStart()); clearTimers(); ghostOff(); fitRods();
    };

    function done(first) {
      busy = true; clearTimers(); chime();
      run = first ? run + 1 : 0;
      stars++; count.textContent = stars; save();
      if (run >= UNLOCK && G.level === G.open && G.open < L.length) {
        run = 0; G.open++; save(); nextStage = 0;
        later(() => { fanfare(); $('ubadge').textContent = G.open; $('ubadge').style.background = ''; $('unlock').classList.add('on'); }, 700);
        return;
      }
      if (run >= UNLOCK && G.level === L.length && stage < 7 && openStages() <= stage) {   // the last level mastered: the next stage opens
        run = 0; openStage(stage + 1); nextStage = stage + 1;
        later(() => { fanfare(); $('ubadge').textContent = nextStage; $('ubadge').style.background = EDGE[nextStage]; $('unlock').classList.add('on'); }, 700);
        return;
      }
      if (began && Date.now() - began > SESSION_MS) { later(end, 700); return; }
      later(newProblem, lev.kind === 'show' || lev.kind === 'do' ? 1100 : 800);
    }
    $('ugo').onclick = () => { if (nextStage) { location.href = 'play.html?stage=' + nextStage; return; } $('unlock').classList.remove('on'); G.level = G.open; save(); drawLv(); newProblem(); };

    // ---- end of a session: a surprise sticker; its colour fills the screen ----
    function end() {
      const i = Math.floor(Math.random() * STICKERS.length);
      $('sticker').innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${STICKERS[i].s}</svg>`;
      $('end').style.background = STICKERS[i].c; $('endcount').textContent = stars;
      $('end').classList.add('on'); fanfare();
    }
    $('again').onclick = () => { $('end').classList.remove('on'); began = 0; newProblem(); };

    drawLv(); newProblem();
  }

  // For the parent corner: open a stage, and every level in it, on this device.
  function openAll(stage) {
    const all = load(); all.stages = Math.max(all.stages | 0, stage);
    all['s' + stage] = { open: STAGES[stage].levels.length, level: (all['s' + stage] || {}).level || 1 };
    store(all);
  }
  return { start, openAll, openStage, openStages, wanted, picker, pickerLink, STAGES, result };
})();
