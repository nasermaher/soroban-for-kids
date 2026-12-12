/* Reusable soroban components: Soroban.svg(value), Soroban.rod(el,opts), Soroban.quiz(el,items),
   Soroban.pair/pairSvg (two rods), Soroban.row/rowSvg (n rods), Soroban.plan (bead moves), Soroban.drill (parent practice) */
window.Soroban = (function () {
  const COL = { h: '#2f7fd0', e: ['#e8a317', '#e8a317', '#e8a317', '#e8a317'] };
  function bead(y, col, i, kind, cls) {
    const cx = 60, t = y, b = y + 32, m = y + 16;
    return `<polygon${cls ? ` class="${cls}"` : ''} data-k="${kind}" data-i="${i}" points="${cx-44},${m} ${cx-14},${t} ${cx+14},${t} ${cx+44},${m} ${cx+14},${b} ${cx-14},${b}" fill="${col}" stroke="rgba(0,0,0,.28)" stroke-width="1.5"/>`;
  }
  // One vertical rod, value 0..9: heaven bead on top, bar, four earth beads below.
  // Optional target t: beads whose position differs from t get class "need" (used to pulse them).
  function svg(v, t) {
    const h = v >= 5, e = v % 5, has = t !== undefined && t !== null;
    const th = t >= 5, te = t % 5;
    let s = `<svg viewBox="0 0 120 300" role="img" aria-label="عمود سوروبان يعرض ${v}">`;
    s += `<rect x="2" y="2" width="116" height="296" rx="12" fill="#141414"/>`;
    s += `<rect x="58" y="10" width="4" height="280" fill="#eadfb0"/>`;
    s += `<rect x="6" y="96" width="108" height="8" rx="2" fill="#f2f2f2"/>`;
    s += bead(h ? 62 : 12, COL.h, 0, 'h', has && h !== th ? 'need' : '');
    for (let k = 0; k < 4; k++) s += bead(k < e ? 106 + 32 * k : 158 + 32 * k, COL.e[k], k, 'e', has && (k < e) !== (k < te) ? 'need' : '');
    return s + '</svg>';
  }
  // Tappable rod: tapping a bead moves it (with the beads that must go with it) to or from the bar.
  function rod(el, opts) {
    opts = opts || {};
    let v = opts.value || 0, need = null;
    const draw = () => { el.innerHTML = svg(v, need); };
    // A second tap on the SAME bead within 330 ms is a slip (a mouse double-click, a shaky finger),
    // not a choice: ignore it. Otherwise a double-click on a bead undoes itself (e.g. 0 → 1 → 0).
    let lastKey = '', lastAt = 0;
    el.addEventListener('click', ev => {
      const p = ev.target.closest('polygon'); if (!p) return;
      const key = p.dataset.k + p.dataset.i, now = Date.now();
      if (key === lastKey && now - lastAt < 330) return;
      lastKey = key; lastAt = now;
      const i = +p.dataset.i, h = v >= 5 ? 5 : 0, e = v % 5;
      if (p.dataset.k === 'h') v = (h ? 0 : 5) + e;
      else v = h + (i < e ? i : i + 1);
      need = null; draw(); opts.onChange && opts.onChange(v);
    });
    draw();
    return { get: () => v, set: x => { v = x; need = null; draw(); }, hint: t => { need = t; draw(); } };
  }
  // Retrieval quiz. items: [{p: html, o: [...], a: correctIndex, x: explanation}]
  function quiz(el, items) {
    let i = 0, score = 0, done = false;
    const show = () => {
      done = false;
      if (i >= items.length) {
        el.innerHTML = `<p class="rule">النتيجة: ${score} من ${items.length}</p><p>${score === items.length ? 'ممتاز. أعد الاختبار بعد يومين لتثبيت المعلومة.' : 'لا بأس — أعد المحاولة غدًا؛ الاسترجاع المتكرر هو ما يثبّت المعلومة.'}</p><button class="btn ghost" data-r>أعد الاختبار</button>`;
        return;
      }
      const q = items[i];
      el.innerHTML = `<p class="q-n">سؤال ${i + 1} من ${items.length}</p><div class="q-p">${q.p}</div><div class="q-o">${q.o.map((o, j) => `<button class="opt" data-j="${j}">${o}</button>`).join('')}</div><p class="fb" aria-live="polite"></p>`;
    };
    el.addEventListener('click', ev => {
      if (ev.target.closest('[data-r]')) { i = 0; score = 0; show(); return; }
      if (ev.target.closest('[data-n]')) { i++; show(); return; }
      const b = ev.target.closest('.opt'); if (!b || done) return;
      done = true;
      const q = items[i], j = +b.dataset.j, right = j === q.a;
      if (right) score++;
      el.querySelectorAll('.opt').forEach((o, k) => { if (k === q.a) o.classList.add('right'); else if (k === j) o.classList.add('wrong'); });
      const fb = el.querySelector('.fb');
      fb.innerHTML = `<span class="${right ? 'ok' : 'no'}">${right ? 'صحيح.' : 'ليس تمامًا.'}</span> <span style="font-weight:400">${q.x}</span>`;
      fb.insertAdjacentHTML('afterend', `<button class="btn" data-n>التالي</button>`);
    });
    show();
  }
  // Two rods side by side: tens on the left, units on the right (always left-to-right, even on RTL pages).
  function pairSvg(v) {
    const t = Math.floor(v / 10) % 10, u = v % 10;
    return `<div class="pair" dir="ltr" role="img" aria-label="عمودان يعرضان ${v}"><div class="ten">${svg(t)}</div><div class="unit">${svg(u)}</div></div>`;
  }
  // Two tappable rods. value = 10 × tens + units.
  function pair(el, opts) {
    opts = opts || {};
    const v0 = opts.value || 0;
    el.innerHTML = '<div class="pair" dir="ltr"><div class="ten"></div><div class="unit"></div></div>';
    const fire = () => opts.onChange && opts.onChange(get());
    const t = rod(el.querySelector('.ten'), { value: Math.floor(v0 / 10) % 10, onChange: fire });
    const u = rod(el.querySelector('.unit'), { value: v0 % 10, onChange: fire });
    const get = () => 10 * t.get() + u.get();
    return { get, set: v => { t.set(Math.floor(v / 10) % 10); u.set(v % 10); } };
  }
  // ---- Several rods (stages 2–7). Rods are drawn left-to-right: highest place on the left, units on the right. ----
  const digit = (v, p) => Math.floor(v / Math.pow(10, p)) % 10;
  // n rods showing v; optional target t pulses the beads that differ from t (rod by rod).
  function rowSvg(v, n, t) {
    let s = `<div class="row" dir="ltr" role="img" aria-label="${n} أعمدة تعرض ${v}">`;
    for (let p = n - 1; p >= 0; p--) s += `<div>${svg(digit(v, p), t === undefined || t === null ? undefined : digit(t, p))}</div>`;
    return s + '</div>';
  }
  // n tappable rods. value = Σ digit × 10^place.
  function row(el, opts) {
    opts = opts || {};
    const n = opts.n || 2, v0 = opts.value || 0;
    el.innerHTML = '<div class="row" dir="ltr">' + '<div></div>'.repeat(n) + '</div>';
    const cells = el.querySelectorAll('.row > div'), rods = [];
    const get = () => rods.reduce((a, r, p) => a + r.get() * Math.pow(10, p), 0);
    const fire = () => opts.onChange && opts.onChange(get());
    for (let p = 0; p < n; p++) rods.push(rod(cells[n - 1 - p], { value: digit(v0, p), onChange: fire }));
    return {
      get,
      set: v => rods.forEach((r, p) => r.set(digit(v, p))),
      hint: t => rods.forEach((r, p) => r.hint(t === null || t === undefined ? null : digit(t, p)))
    };
  }

  // ---- The standard bead moves (Wikibooks «Using an Abacus»; Soroban Dojo). ----
  // plan(a, '+'|'-', b) returns the values the rods pass through, in order, and which rules were used:
  //   direct: the beads are there; five: a friend of five (+d = +5 −(5−d), −d = +(5−d) −5);
  //   ten: a friend of ten (+d = +10 −(10−d), −d = −10 +(10−d)); mix: a ten-friend whose inner step needs a five-friend.
  // Places are worked from the highest digit of b down to the units, as on a real soroban.
  function plan(a, op, b) {
    const states = [], tags = new Set();
    const P = p => Math.pow(10, p);
    const add = (v, p, d, inner) => {
      if (!d) return v;
      const x = digit(v, p);
      if (x + d <= 9) {
        if (x < 5 && d < 5 && x + d >= 5) { tags.add(inner ? 'mix' : 'five'); states.push(v + 5 * P(p)); v += d * P(p); states.push(v); return v; }
        if (!inner) tags.add('direct');
        v += d * P(p); states.push(v); return v;
      }
      tags.add('ten');
      v = add(v, p + 1, 1, true);            // one bead on the neighbour first…
      return sub(v, p, 10 - d, true);        // …then take the friend of ten away here
    };
    const sub = (v, p, d, inner) => {
      if (!d) return v;
      const x = digit(v, p);
      if (x >= d) {
        if (x >= 5 && d < 5 && x % 5 < d) { tags.add(inner ? 'mix' : 'five'); states.push(v + (5 - d) * P(p)); v -= d * P(p); states.push(v); return v; }
        if (!inner) tags.add('direct');
        v -= d * P(p); states.push(v); return v;
      }
      tags.add('ten');
      v = sub(v, p + 1, 1, true);            // one bead off the neighbour first…
      return add(v, p, 10 - d, true);        // …then put the friend of ten back here
    };
    let v = a;
    const places = String(b).length;
    for (let p = places - 1; p >= 0; p--) v = (op === '+' ? add : sub)(v, p, digit(b, p), false);
    // A direct step inside a friend move is not a «direct» problem; keep the tag only when nothing harder was used.
    if (tags.has('five') || tags.has('ten') || tags.has('mix')) tags.delete('direct');
    return { states, tags, result: op === '+' ? a + b : a - b };
  }
  // «4 → +5 → 9 → −2 → 7»: the moves of a plan, written for the parent.
  function movesText(a, op, b) {
    const { states } = plan(a, op, b);
    let prev = a, s = `${a}`;
    states.forEach(v => { const d = v - prev; s += ` → ${d > 0 ? '+' : '−'}${Math.abs(d)} → ${v}`; prev = v; });
    return `<span dir="ltr" style="unicode-bidi:isolate">${s}</span>`;
  }
  const sign = op => op === '+' ? '+' : '−';

  // ---- Practice for the parent in lessons 4–15. ----
  // A problem is {a, ops: [['+', 3], ['-', 2]]}; with no ops it asks the parent to show a.
  // opts: { n: rods, gen: () => problem, flash: ms (mental: numbers flash, then pick the answer) }.
  const total = p => p.ops.reduce((v, [op, b]) => op === '+' ? v + b : v - b, p.a);
  const exprText = p => `${p.a}${p.ops.map(([op, b]) => ` ${sign(op)} ${b}`).join('')}`;
  const chainStates = p => { let v = p.a; const st = [v]; p.ops.forEach(([op, b]) => { st.push(...plan(v, op, b).states); v = op === '+' ? v + b : v - b; }); return st; };
  const chainMoves = p => { let v = p.a; return p.ops.map(([op, b]) => { const t = movesText(v, op, b); v = op === '+' ? v + b : v - b; return t; }).join('، ثم '); };
  function drill(el, opts) {
    const n = opts.n || 1;
    if (opts.flash) return flashDrill(el, opts);
    el.innerHTML = `<div class="practice"><div class="rowbox" data-r></div><div>
      <p style="margin:0" data-i></p>
      <div class="target" dir="ltr" data-t></div>
      <p class="fb" aria-live="polite" data-f></p><div data-s></div>
      <button class="btn" data-c>تحقّق</button> <button class="btn ghost" data-z>من جديد</button> <button class="btn ghost" data-k>مسألة أخرى</button>
      <p class="src" data-st></p></div></div>`;
    const q = s => el.querySelector(s);
    let cur, streak = 0, miss = 0, timer = null;
    const r = row(q('[data-r]'), { n, onChange: () => { q('[data-f]').textContent = ''; } });
    const startVal = () => cur.ops.length ? cur.a : 0;
    const next = () => {
      cur = opts.gen(); miss = 0; r.set(startVal());
      q('[data-i]').textContent = cur.ops.length ? 'الخرزات على العدد الأول. نفّذ ما بعده ثم اضغط «تحقّق»:' : 'مثّل هذا العدد ثم اضغط «تحقّق»:';
      q('[data-t]').textContent = exprText(cur);
      q('[data-f]').textContent = ''; q('[data-s]').innerHTML = '';
    };
    q('[data-z]').onclick = () => { r.set(startVal()); q('[data-f]').textContent = ''; };
    q('[data-k]').onclick = () => { clearTimeout(timer); streak = 0; q('[data-st]').textContent = ''; next(); };
    q('[data-c]').onclick = () => {
      const v = r.get(), want = total(cur);
      if (v === want) {
        streak++; q('[data-f]').innerHTML = '<span class="ok">صحيح!</span> ' + (cur.ops.length ? chainMoves(cur) : '');
        clearTimeout(timer); timer = setTimeout(next, cur.ops.length ? 1800 : 800);
      } else {
        streak = 0; miss++;
        const how = cur.ops.length ? `الحركات: ${chainMoves(cur)}` : 'اقرأ كل عمود وحده: الأعلى منزلة على اليسار.';
        q('[data-f]').innerHTML = `<span class="no">هذا ${v}، والمطلوب ${want}.</span> ` + (miss === 1 ? 'اضغط «من جديد» وجرّب مرة أخرى.' : how);
        if (miss >= 2 && cur.ops.length) q('[data-s]').innerHTML = `<div class="steprow">${chainStates(cur).map(x => `<div>${rowSvg(x, n)}<p class="src" style="margin:2px 0 0;text-align:center">${x}</p></div>`).join('')}</div>`;
        else if (miss >= 2) { r.hint(want); }
      }
      q('[data-st]').textContent = streak ? 'متتالية صحيحة: ' + streak : '';
    };
    next();
  }
  // Mental arithmetic: the numbers flash one at a time; picture the rods, then pick the answer.
  function flashDrill(el, opts) {
    const n = opts.n || 1;
    el.innerHTML = `<div class="flashbox"><div class="target" dir="ltr" data-t style="min-height:1.2em;text-align:center"></div>
      <div class="q-o" data-o></div><p class="fb" aria-live="polite" data-f></p><div data-s></div>
      <button class="btn" data-g>ابدأ</button> <button class="btn ghost" data-a>أعد العرض</button> <button class="btn ghost" data-sl aria-pressed="false">أبطأ</button>
      <p class="src" data-st></p></div>`;
    const q = s => el.querySelector(s);
    let cur = null, streak = 0, slow = false, timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const show = () => {
      stop(); q('[data-o]').innerHTML = ''; q('[data-f]').textContent = ''; q('[data-s]').innerHTML = '';
      const tk = [String(cur.a), ...cur.ops.map(([op, b]) => sign(op) + b)], ms = opts.flash * (slow ? 1.6 : 1);
      tk.forEach((t, i) => {
        timers.push(setTimeout(() => { q('[data-t]').textContent = t; }, i * (ms + 250)));
        timers.push(setTimeout(() => { q('[data-t]').textContent = ''; }, i * (ms + 250) + ms));
      });
      timers.push(setTimeout(choices, tk.length * (ms + 250)));
    };
    const choices = () => {
      const want = total(cur), max = Math.pow(10, n) - 1, o = [want];
      [1, -1, 5, -5, 10, -10, 2].sort(() => 0).forEach(d => { const x = want + d; if (o.length < 3 && x >= 0 && x <= max && !o.includes(x)) o.push(x); });
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      q('[data-t]').textContent = '?';
      q('[data-o]').innerHTML = o.map(x => `<button class="opt" data-v="${x}">${x}</button>`).join('');
    };
    q('[data-o]').addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b) return;
      const want = total(cur);
      if (+b.dataset.v === want) {
        streak++; b.classList.add('right');
        q('[data-f]').innerHTML = `<span class="ok">صحيح!</span> <span dir="ltr">${exprText(cur)} = ${want}</span>`;
        q('[data-s]').innerHTML = `<div style="max-width:${60 * n}px">${rowSvg(want, n)}</div>`;
        timers.push(setTimeout(() => { cur = opts.gen(); show(); }, 2200));
      } else {
        streak = 0; b.classList.add('wrong'); b.disabled = true;
        q('[data-f]').innerHTML = `<span class="no">ليس تمامًا.</span> اضغط «أعد العرض»، وتخيّل الخرزات تتحرّك مع كل عدد.`;
      }
      q('[data-st]').textContent = streak ? 'متتالية صحيحة: ' + streak : '';
    });
    q('[data-g]').onclick = () => { cur = opts.gen(); show(); };
    q('[data-a]').onclick = () => { if (cur) show(); };
    q('[data-sl]').onclick = e => { slow = !slow; e.target.setAttribute('aria-pressed', slow); e.target.textContent = slow ? 'أسرع' : 'أبطأ'; };
  }
  // Pick a random problem that passes a test (used by drills and games). Fails soft after many tries.
  function pick(make, ok, tries) {
    let p;
    for (let i = 0; i < (tries || 800); i++) { p = make(); if (ok(p)) return p; }
    return p;
  }
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

  // Active play time, kept on this device so a reload or a move between pages does not restart the 5 minutes.
  // Each tick adds the gap since the last one only if it is under 60 s (a pause or a different day adds nothing).
  const clock = {
    tick() {
      let c = { ms: 0, at: 0 }; try { c = Object.assign(c, JSON.parse(localStorage.getItem('sfk-clock'))); } catch (e) {}
      const now = Date.now(); if (c.at && now - c.at > 0 && now - c.at < 60000) c.ms += now - c.at;
      c.at = now; try { localStorage.setItem('sfk-clock', JSON.stringify(c)); } catch (e) {}
      return c.ms;
    },
    reset() { try { localStorage.setItem('sfk-clock', JSON.stringify({ ms: 0, at: 0 })); } catch (e) {} }
  };

  return { clock, svg, rod, quiz, pairSvg, pair, rowSvg, row, plan, movesText, drill, pick, rnd, digit, total };
})();
