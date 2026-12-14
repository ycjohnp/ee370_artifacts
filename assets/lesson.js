/* EE 370 lesson engine (assets/lesson.js). No dependencies.
 *
 * Load it in <head> (plain <script src>, no defer). Your lesson's own <script> at the end of <body>
 * registers content with Lesson.walk(...) / Lesson.fig(...) / Lesson.presets(...). The engine starts
 * itself on DOMContentLoaded, after every inline script has run, so registration order never matters.
 *
 * Public API (full manual: TEMPLATE_NOTES.md):
 *   Lesson.config({storeKey})                  optional; default key is derived from the page's folder
 *   Lesson.walk(id, {steps, draw, sliders, ratio, minH, maxH, animate, freezeT, state, onStep, onInput})
 *   Lesson.fig(canvasId, {draw, sliders, ratio, minH, maxH, animate, freezeT, state, onInput})
 *   Lesson.slider(id, fmt)                     bind one slider to its <output id="ID-o">; returns {el, get value}
 *   Lesson.presets(containerSel, {name: {sliderId: value, ...}}, after?)
 *   Lesson.go(chapter), Lesson.chapter, Lesson.onChapter(fn), Lesson.redraw(), Lesson.typeset(el)
 *   Lesson.out(id, text)                       set a readout's text
 *   Lesson.draw                                drawing helpers (see the bottom of this file)
 *   Lesson.C                                   current theme colours, read from CSS variables
 *
 * Deep links (for students and for headless screenshots):
 *   #ch3            open chapter 3 (chapters count from 0, like the "Chapter N" kickers)
 *   #ch3s4          open chapter 3, put its first walkthrough on step 4 (steps count from 1, like "Step 4 of 7"),
 *                   scroll it into view and freeze animation at the figure's freezeT
 *   #ch3w2s4        same, for the second walkthrough in chapter 3
 *   #ch3t2.5        open chapter 3 with every figure frozen at t = 2.5 s  (t combines: #ch3s4t2.5)
 *   #all            show every chapter at once (review / print view), animation frozen
 * <html data-deeplinks="..."> lists every valid link after start-up (visible with chrome --dump-dom).
 */
(function () {
  'use strict';
  if (window.Lesson) { console.error('[Lesson] lesson.js was loaded twice. Load it once, in <head>.'); return; }

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RAD = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduceMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const fail = (msg) => { const e = new Error('[Lesson] ' + msg); console.error(e.message); return e; };
  const warn = (msg) => console.warn('[Lesson] ' + msg);

  /* ------------------------------------------------------------------ state */
  const cfg = { storeKey: null };
  const walkDefs = new Map();    // id -> options
  const figDefs = new Map();     // canvas id -> options
  const presetDefs = [];
  const sliders = new Map();     // id -> {el, out, fmt, listeners:Set}
  const figs = [];               // runtime figures (walk canvases and lab canvases)
  const walks = [];              // runtime walkthroughs
  const chapterHooks = [];
  let started = false;
  let chapters = [], chips = [], cur = 0;
  let frozen = false, frozenT = null;   // frozen: no animation loop; frozenT overrides each figure's freezeT
  let rafId = 0;

  /* ------------------------------------------------------------------ colours */
  const C = {};
  const COLOR_KEYS = { ink: 'ink', muted: 'muted', rule: 'rule', e: 'e', h: 'h', accent: 'accent', card: 'card', paper: 'paper',
    accentSoft: 'accent-soft', warn: 'warn', warnSoft: 'warn-soft', bad: 'bad', badSoft: 'bad-soft', grid: 'grid' };
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    for (const k in COLOR_KEYS) C[k] = cs.getPropertyValue('--' + COLOR_KEYS[k]).trim() || C[k] || '#888';
    if (started) redraw();
  }
  readColors();
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors); } catch (e) { /* old Safari */ }
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ------------------------------------------------------------------ MathJax */
  let mjChain = Promise.resolve();
  const mjPending = new Set();
  let mjPoll = 0;
  function typeset(el) {
    if (!el) return;
    const MJ = window.MathJax;
    if (!MJ || typeof MJ.typesetPromise !== 'function') {
      /* MathJax (async) has not loaded yet. Its start-up typeset covers what is in the page when it runs, but content
       * swapped in while it is loading (a step clicked early) could be missed, so remember it and retry once it is up. */
      mjPending.add(el);
      if (!mjPoll) {
        let tries = 0;
        mjPoll = setInterval(() => {
          const M = window.MathJax;
          if (M && typeof M.typesetPromise === 'function') { clearInterval(mjPoll); mjPoll = 0; const els = [...mjPending]; mjPending.clear(); els.forEach(typeset); }
          else if (++tries > 120) { clearInterval(mjPoll); mjPoll = 0; mjPending.clear(); }   // give up after ~30 s (offline)
        }, 250);
      }
      return;
    }
    const ready = (MJ.startup && MJ.startup.promise) || Promise.resolve();
    mjChain = mjChain.then(() => ready).then(() => (el.isConnected ? MJ.typesetPromise([el]) : null)).catch((e) => console.error('[Lesson] MathJax could not typeset: ' + (e && e.message || e)));
  }

  /* ------------------------------------------------------------------ sliders */
  function slider(id, fmt) {
    if (typeof id !== 'string') throw fail('Lesson.slider(id, fmt): id must be the input\'s id string, got ' + typeof id + '.');
    if (fmt != null && typeof fmt !== 'function') throw fail('Lesson.slider("' + id + '", fmt): fmt must be a function like v => v.toFixed(2) + " λ".');
    let s = sliders.get(id);
    if (!s) {
      s = { id, el: null, out: null, fmt: fmt || null, listeners: new Set() };
      sliders.set(id, s);
      if (started) attachSlider(s);
    } else if (fmt && !s.fmt) { s.fmt = fmt; if (s.el) updateOut(s); }
    return { get el() { return s.el; }, get value() { return s.el ? +s.el.value : NaN; },
      set value(v) { if (s.el) { s.el.value = v; s.el.dispatchEvent(new Event('input')); } } };
  }
  function updateOut(s) { if (s.out) s.out.textContent = s.fmt ? s.fmt(+s.el.value) : s.el.value; }
  function attachSlider(s) {
    const el = document.getElementById(s.id);
    if (!el) throw fail('slider "' + s.id + '": no element with id="' + s.id + '". Add <input type="range" id="' + s.id + '" ...> inside a label.ctrl.');
    if (el.tagName !== 'INPUT') throw fail('slider "' + s.id + '": #' + s.id + ' is a <' + el.tagName.toLowerCase() + '>, not an <input>.');
    s.el = el;
    s.out = document.getElementById(s.id + '-o');
    if (!s.out) warn('slider "' + s.id + '": no <output id="' + s.id + '-o"> to show its value. Every slider shows its value.');
    if (!el.getAttribute('aria-label') && !el.closest('label')) warn('slider "' + s.id + '" is not inside a <label class="ctrl">, so it has no accessible name.');
    el.addEventListener('input', () => { updateOut(s); s.listeners.forEach((fn) => fn()); redraw(); });
    updateOut(s);
  }

  /* normalise a {key: 'id' | {id, fmt}} map into [{key, id}] and bind them */
  function bindSliderMap(owner, map) {
    if (map == null) return [];
    if (typeof map !== 'object' || Array.isArray(map)) throw fail(owner + ': sliders must be an object like {theta: {id:"tw-th", fmt: v => v + "°"}}.');
    return Object.keys(map).map((key) => {
      const d = map[key];
      let id, fmt;
      if (typeof d === 'string') id = d;
      else if (d && typeof d === 'object' && typeof d.id === 'string') { id = d.id; fmt = d.fmt; }
      else throw fail(owner + ': slider "' + key + '" must be an id string or {id, fmt}.');
      slider(id, fmt);
      return { key, id };
    });
  }
  function readSliders(list) { const v = {}; list.forEach((q) => { const s = sliders.get(q.id); v[q.key] = s && s.el ? +s.el.value : NaN; }); return v; }

  /* ------------------------------------------------------------------ registration */
  const FIG_KEYS = ['draw', 'sliders', 'ratio', 'minH', 'maxH', 'animate', 'freezeT', 'state', 'onInput', 'label'];
  const WALK_KEYS = FIG_KEYS.concat(['steps', 'onStep']);
  function checkKeys(owner, o, allowed) {
    Object.keys(o).forEach((k) => { if (!allowed.includes(k)) throw fail(owner + ': unknown option "' + k + '". Allowed: ' + allowed.join(', ') + '.'); });
  }
  function checkFigOpts(owner, o) {
    if (o.draw != null && typeof o.draw !== 'function') throw fail(owner + ': draw must be a function (ctx, env) => { ... }.');
    if (o.draw && o.draw.length > 2) warn(owner + ': draw takes (ctx, env). Read w, h, step, t, C, v, state from env, not from extra arguments.');
    if (o.ratio != null && typeof o.ratio !== 'number' && typeof o.ratio !== 'function') throw fail(owner + ': ratio must be a number (height / width) or a function w => number.');
    if (o.onInput != null && typeof o.onInput !== 'function') throw fail(owner + ': onInput must be a function (v, state) => { ... }.');
  }

  function walk(id, o) {
    const owner = 'Lesson.walk("' + id + '")';
    if (typeof id !== 'string' || !id) throw fail('Lesson.walk(id, options): id must be the walk div\'s id, e.g. "w-rot".');
    if (!o || typeof o !== 'object') throw fail(owner + ': second argument must be an options object {steps, draw, ...}.');
    if (walkDefs.has(id)) throw fail(owner + ' is registered twice.');
    checkKeys(owner, o, WALK_KEYS);
    checkFigOpts(owner, o);
    if (!Array.isArray(o.steps) || !o.steps.length) throw fail(owner + ': steps must be a non-empty array of {title, html}.');
    o.steps = o.steps.map((s, i) => {
      if (Array.isArray(s)) s = { title: s[0], html: s[1] };
      if (!s || typeof s.title !== 'string' || !s.title.trim()) throw fail(owner + ': step ' + (i + 1) + ' has no title (string).');
      if (typeof s.html !== 'string') throw fail(owner + ': step ' + (i + 1) + ' ("' + s.title + '") has no html (string). Use String.raw`...` so MathJax backslashes survive.');
      if (/\$[^$]+\$/.test(s.html)) warn(owner + ': step ' + (i + 1) + ' seems to use $...$ maths. Use \\(...\\) inline and <div class="eq">\\[...\\]</div> for display.');
      if (/[\f\b]/.test(s.html) || /(^|[^\\a-z])(frac|tfrac|dfrac|sqrt|text|mathbf|underbrace)\{/.test(s.html)) warn(owner + ': step ' + (i + 1) + ' looks like it lost its backslashes (e.g. "\\frac" became "frac"). Write the html with String.raw`...`.');
      return { title: s.title, html: s.html };
    });
    if (o.onStep != null && typeof o.onStep !== 'function') throw fail(owner + ': onStep must be a function (step, env) => { ... }.');
    walkDefs.set(id, o);
    if (started) throw fail(owner + ' was called after the page started. Register everything in the lesson script at the end of <body>.');
    return api;
  }

  function fig(id, o) {
    const owner = 'Lesson.fig("' + id + '")';
    if (typeof id !== 'string' || !id) throw fail('Lesson.fig(canvasId, options): canvasId must be the <canvas> id, e.g. "fr-cv".');
    if (!o || typeof o !== 'object' || typeof o.draw !== 'function') throw fail(owner + ': options must include draw(ctx, env).');
    if (figDefs.has(id)) throw fail(owner + ' is registered twice.');
    checkKeys(owner, o, FIG_KEYS);
    checkFigOpts(owner, o);
    figDefs.set(id, o);
    if (started) throw fail(owner + ' was called after the page started. Register everything in the lesson script at the end of <body>.');
    return api;
  }

  function presets(container, map, after) {
    const owner = 'Lesson.presets("' + container + '")';
    if (typeof container !== 'string') throw fail('Lesson.presets(selector, map): selector must be a CSS selector string such as "#flab" or "#w-rot-try".');
    if (!map || typeof map !== 'object') throw fail(owner + ': map must be {presetName: {sliderId: value}}.');
    if (after != null && typeof after !== 'function') throw fail(owner + ': third argument must be a function, if given.');
    presetDefs.push({ container, map, after, owner });
    return api;
  }

  /* ------------------------------------------------------------------ canvas sizing and the frame loop */
  function fit(f) {
    const cv = f.cv;
    const w = cv.clientWidth;
    if (!w) return null;
    const ratio = typeof f.ratio === 'function' ? f.ratio(w) : f.ratio;
    const h = Math.round(clamp(w * ratio, f.minH, f.maxH));
    const d = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = h + 'px';
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return [w, h, ctx];
  }
  function isShown(el) { return el.offsetParent !== null || (el.getClientRects && el.getClientRects().length > 0); }
  function drawFig(f, now) {
    if (!isShown(f.cv)) return;
    const s = fit(f); if (!s) return;
    const [w, h, ctx] = s;
    ctx.save();
    ctx.clearRect(0, 0, w, h); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const still = frozen || reduceMQ.matches;
    const t = still ? (frozenT != null ? frozenT : f.freezeT) : now / 1000;
    const env = { w, h, t, step: f.step(), steps: f.nSteps, C, v: readSliders(f.sliderList), state: f.state,
      narrow: w < 520, still, D: draw, RAD };
    try { f.draw(ctx, env); f.err = false; }
    catch (e) { if (!f.err) console.error('[Lesson] draw for ' + f.name + ' threw: ' + (e && e.stack || e)); f.err = true; }
    ctx.restore();
    f.dirty = false;
  }
  function drawAll(now, force) {
    figs.forEach((f) => { if (force || f.dirty || (f.animate && !frozen && !reduceMQ.matches)) drawFig(f, now || 0); });
  }
  function tick(now) { drawAll(now); rafId = requestAnimationFrame(tick); }
  let kickPending = false;
  function redraw() {
    figs.forEach((f) => { f.dirty = true; });
    if (frozen || reduceMQ.matches || !rafId) {
      if (kickPending) return; kickPending = true;
      const kick = (ts) => { if (!kickPending) return; kickPending = false; drawAll(ts, true); };
      requestAnimationFrame(kick);
      setTimeout(() => kick(performance.now()), 150);   // rAF can stall (background tab, headless capture): draw anyway
    }
  }
  function startLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    /* the frame loop only runs when something animates; static pages redraw on demand only */
    if (!frozen && !reduceMQ.matches && figs.some((f) => f.animate)) rafId = requestAnimationFrame(tick);
    redraw();
  }
  try { reduceMQ.addEventListener('change', startLoop); } catch (e) { /* old Safari */ }

  function makeFig(name, cv, o, stepFn, nSteps) {
    const f = { name, cv, draw: o.draw, step: stepFn, nSteps,
      ratio: o.ratio != null ? o.ratio : 0.66, minH: o.minH != null ? o.minH : 230, maxH: o.maxH != null ? o.maxH : 380,
      animate: o.animate !== false, freezeT: o.freezeT != null ? o.freezeT : 1.5,
      state: o.state || {}, sliderList: bindSliderMap(name, o.sliders), dirty: true, err: false };
    if (typeof f.ratio === 'number' && (f.ratio < 0.2 || f.ratio > 2)) warn(name + ': ratio ' + f.ratio + ' looks wrong; it is height / width (house range 0.56 to 0.92).');
    if (window.ResizeObserver) new ResizeObserver(() => { f.dirty = true; redraw(); }).observe(cv);
    figs.push(f);
    return f;
  }

  /* ------------------------------------------------------------------ walkthrough builder */
  function buildWalk(el, o) {
    const id = el.id, steps = o.steps;
    let n = 0, timer = null;
    let cv = null;
    if (o.draw) {
      cv = document.createElement('canvas'); cv.className = 'wfig'; cv.setAttribute('role', 'img');
      const label = o.label || el.dataset.label;
      if (!label) warn('walk "' + id + '": the figure has no description. Add data-label="A sentence describing the picture" to the div.');
      cv.setAttribute('aria-label', label || '');
      el.insertBefore(cv, el.firstChild);
    } else if (el.dataset.fig) {
      throw fail('walk "' + id + '" has data-fig="' + el.dataset.fig + '" but its Lesson.walk registration has no draw function.');
    }
    const st = document.createElement('div'); st.className = 'wstep';
    st.innerHTML = '<div class="wnum"></div><div class="wtitle"></div><div class="wbody"></div>';
    el.appendChild(st);
    const nav = document.createElement('div'); nav.className = 'wnav';
    nav.innerHTML = '<button class="btn w-prev" type="button">← Back</button><button class="btn primary w-next" type="button">Next →</button>' +
      '<button class="btn w-play" type="button" aria-pressed="false">▶ Play</button><div class="dots" aria-hidden="true"></div><span class="cnt"></span>';
    el.appendChild(nav);
    const num = $('.wnum', el), ttl = $('.wtitle', el), body = $('.wbody', el), pv = $('.w-prev', el), nx = $('.w-next', el), pl = $('.w-play', el), dots = $('.dots', el), cnt = $('.cnt', el);
    body.setAttribute('aria-live', 'polite');
    dots.innerHTML = steps.map(() => '<i></i>').join('');
    const W = { id, el, steps, get step() { return n; }, go: (k) => { stop(); n = clamp(k | 0, 0, steps.length - 1); render(); }, fig: null, sliderList: [], chapter: chapters.indexOf(el.closest('.ch')) };
    function stop() { if (timer) { clearInterval(timer); timer = null; } pl.setAttribute('aria-pressed', 'false'); pl.textContent = '▶ Play'; }
    W.stop = stop;
    /* keyboard users: when the focused Back/Next button becomes disabled, hand focus to the other one */
    function keepFocus() {
      const a = document.activeElement;
      if (a === nx && nx.disabled) pv.focus();
      else if (a === pv && pv.disabled) nx.focus();
    }
    function render() {
      num.textContent = 'Step ' + (n + 1) + ' of ' + steps.length;
      ttl.textContent = steps[n].title;
      try { if (window.MathJax && MathJax.typesetClear) MathJax.typesetClear([body]); } catch (e) { /* ignore */ }
      body.innerHTML = steps[n].html;
      cnt.textContent = (n + 1) + ' / ' + steps.length;
      pv.disabled = n === 0; nx.disabled = n === steps.length - 1; keepFocus();
      $$('i', dots).forEach((d, i) => { d.classList.toggle('on', i < n); d.classList.toggle('cur', i === n); });
      if (o.onStep) { try { o.onStep(n, { step: n, state: W.fig ? W.fig.state : W.state, v: readSliders(W.fig ? W.fig.sliderList : W.sliderList) }); } catch (e) { console.error('[Lesson] onStep for walk "' + id + '" threw: ' + (e && e.stack || e)); } }
      typeset(body);
      if (W.fig) W.fig.dirty = true;
      redraw();
    }
    pv.addEventListener('click', () => { stop(); if (n > 0) { n--; render(); } });
    nx.addEventListener('click', () => { stop(); if (n < steps.length - 1) { n++; render(); } });
    pl.addEventListener('click', () => {
      if (timer) { stop(); return; }
      if (n === steps.length - 1) { n = 0; render(); }
      pl.setAttribute('aria-pressed', 'true'); pl.textContent = '❚❚ Pause';
      timer = setInterval(() => { if (!isShown(el) || n >= steps.length - 1) { stop(); return; } n++; render(); if (n === steps.length - 1) stop(); }, 7000);
    });
    W.state = o.state || {};
    if (cv) { W.fig = makeFig('walk "' + id + '"', cv, o, () => n, steps.length); W.fig.state = W.state; W.sliderList = W.fig.sliderList; }
    else W.sliderList = bindSliderMap('walk "' + id + '"', o.sliders);
    W.render = render;
    walks.push(W);
    render();
    return W;
  }

  /* ------------------------------------------------------------------ chapters */
  function go(i, scroll) {
    if (scroll === undefined) scroll = true;
    if (!chapters.length) return;
    const from = cur; cur = clamp(i | 0, 0, chapters.length - 1);
    if (from !== cur) walks.forEach((W) => W.stop());
    if (!document.documentElement.classList.contains('show-all')) chapters.forEach((c, k) => { c.hidden = k !== cur; });
    if (scroll && from !== cur) { const c = chapters[cur]; c.classList.add('enter'); c.addEventListener('animationend', () => c.classList.remove('enter'), { once: true }); }
    chips.forEach((b, k) => { b.setAttribute('aria-current', k === cur ? 'step' : 'false'); b.classList.toggle('done', k < cur); });
    const prog = $('#prog'); if (prog) prog.style.width = ((cur + 1) / chapters.length * 100) + '%';
    const prev = $('#prev'), next = $('#next');
    if (prev) prev.disabled = cur === 0;
    if (next) { next.disabled = cur === chapters.length - 1; next.textContent = cur === chapters.length - 1 ? 'Done' : 'Next: ' + chapters[cur + 1].dataset.short + ' →'; }
    if (prev && next) { const a = document.activeElement; if (a === next && next.disabled) prev.focus({ preventScroll: true }); else if (a === prev && prev.disabled) next.focus({ preventScroll: true }); }
    const ch = chips[cur], chipsEl = $('#chips');
    if (ch && chipsEl) chipsEl.scrollLeft = ch.offsetLeft - chipsEl.clientWidth / 2 + ch.offsetWidth / 2;
    try { localStorage.setItem(cfg.storeKey, String(cur)); } catch (e) { /* private mode */ }
    if (scroll) { const nav = $('nav.chapters'), navH = nav ? nav.offsetHeight : 0, main = $('#main'); window.scrollTo({ top: Math.max(0, (main ? main.offsetTop : 0) - navH - 4), behavior: 'auto' }); }
    typeset(chapters[cur]);
    redraw();
    chapterHooks.forEach((fn) => { try { fn(cur); } catch (e) { console.error('[Lesson] onChapter hook threw: ' + e); } });
  }

  /* ------------------------------------------------------------------ deep links */
  const HEADLESS = /HeadlessChrome/.test(navigator.userAgent || '');
  const LINK_RE = /^#ch(\d+)(?:w(\d+))?(?:s(\d+))?(?:t(\d+(?:\.\d+)?))?$/;
  function setShowAll(on) {
    const root = document.documentElement;
    if (on === root.classList.contains('show-all')) return;
    root.classList.toggle('show-all', on);
    if (on) { chapters.forEach((c) => { c.hidden = false; }); $$('details.q').forEach((d) => { if (!d.open) { d.open = true; d.dataset.allOpened = '1'; } }); }
    else {
      chapters.forEach((c, k) => { c.hidden = k !== cur; });
      $$('details.q[data-all-opened]').forEach((d) => { d.open = false; delete d.dataset.allOpened; });
    }
  }
  function applyHash(initial) {
    const hsh = location.hash || '';
    frozen = false; frozenT = null;
    if (hsh === '#all') { frozen = true; go(cur, false); setShowAll(true); startLoop(); return true; }
    setShowAll(false);
    const m = LINK_RE.exec(hsh);
    let N = -1;
    if (!m) { if (hsh && /^#ch/.test(hsh)) console.error('[Lesson] deep link "' + hsh + '" is not understood. Use #ch3, #ch3s2, #ch3w2s2 or #ch3s2t1.5.'); }
    else {
      N = +m[1];
      if (N >= chapters.length) { console.error('[Lesson] deep link ' + hsh + ': there is no chapter ' + N + ' (chapters are 0 to ' + (chapters.length - 1) + ').'); N = -1; }
    }
    if (N < 0) { if (!initial) startLoop(); return false; }
    const wantFreeze = m[3] != null || m[4] != null;
    if (wantFreeze) { frozen = true; frozenT = m[4] != null ? +m[4] : null; }
    go(N, !initial);
    if (m[3] != null) {
      const inCh = walks.filter((W) => W.chapter === N);
      const J = m[2] != null ? +m[2] : 1;
      const W = inCh[J - 1];
      if (!W) { console.error('[Lesson] deep link ' + hsh + ': chapter ' + N + ' has ' + inCh.length + ' walkthrough(s), not ' + J + '.'); }
      else {
        const K = +m[3];
        if (K < 1 || K > W.steps.length) console.error('[Lesson] deep link ' + hsh + ': walk "' + W.id + '" has steps 1 to ' + W.steps.length + '.');
        W.go(K - 1);
        const nav = $('nav.chapters'), navH = nav ? nav.offsetHeight : 0;
        const y = W.el.getBoundingClientRect().top + window.scrollY - navH - 12;
        /* Headless Chrome screenshots of a scrolled page come out with a blank band over the top, so a capture is never
         * scrolled: shoot tall enough (2400px) to include the walk instead. */
        if (!HEADLESS && (J > 1 || W.el.getBoundingClientRect().top > window.innerHeight * 0.55)) window.scrollTo(0, Math.max(0, y));
      }
    }
    startLoop();
    return true;
  }
  /* A deep link is a starting point, not a mode: the first time the reader moves to another chapter, drop the hash
   * (so a reload restores their chapter, not the link's) and let frozen figures move again. */
  function userGo(i) {
    if (location.hash && (location.hash === '#all' || LINK_RE.test(location.hash))) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* file:// in some browsers */ }
      setShowAll(false);
      if (frozen) { frozen = false; frozenT = null; startLoop(); }
    }
    go(i);
  }
  function listLinks() {
    const out = [];
    chapters.forEach((c, i) => {
      out.push('ch' + i);
      walks.filter((W) => W.chapter === i).forEach((W, j) => {
        W.steps.forEach((_, k) => out.push('ch' + i + (j ? 'w' + (j + 1) : '') + 's' + (k + 1)));
      });
    });
    return out;
  }

  /* ------------------------------------------------------------------ small page behaviours */
  function wireTabs() {
    $$('.tabs').forEach((tabs) => {
      const scope = tabs.closest('.ch') || document;
      const btns = $$('button[data-p]', tabs);
      btns.forEach((b) => {
        if (!$('.mt-panel[data-p="' + b.dataset.p + '"]', scope)) console.error('[Lesson] tab button data-p="' + b.dataset.p + '" has no matching <div class="mt-panel" data-p="' + b.dataset.p + '"> in the same chapter.');
        b.addEventListener('click', () => {
          btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          $$('.mt-panel', scope).forEach((p) => { p.hidden = p.dataset.p !== b.dataset.p; });
          const shown = $('.mt-panel[data-p="' + b.dataset.p + '"]', scope); typeset(shown); redraw();
        });
      });
    });
  }
  function wireReveals() {
    $$('details.q').forEach((d) => d.addEventListener('toggle', () => { if (d.open) typeset(d); }));
    $$('button[data-reveal]').forEach((b) => {
      const t = document.getElementById(b.dataset.reveal);
      if (!t) { console.error('[Lesson] button data-reveal="' + b.dataset.reveal + '" points at no element.'); return; }
      t.hidden = true; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', t.id);
      const label = b.textContent;
      b.addEventListener('click', () => { t.hidden = !t.hidden; b.setAttribute('aria-expanded', String(!t.hidden)); b.textContent = t.hidden ? label : 'Hide answer'; if (!t.hidden) typeset(t); });
    });
  }
  function wirePresets() {
    presetDefs.forEach((p) => {
      const box = $(p.container);
      if (!box) throw fail(p.owner + ': no element matches "' + p.container + '".');
      const btns = $$('[data-preset]', box);
      if (!btns.length) throw fail(p.owner + ': no buttons with data-preset="..." inside ' + p.container + '.');
      btns.forEach((b) => {
        const vals = p.map[b.dataset.preset];
        if (!vals) throw fail(p.owner + ': button data-preset="' + b.dataset.preset + '" has no entry in the map. Known: ' + Object.keys(p.map).join(', ') + '.');
        Object.keys(vals).forEach((sid) => { if (!document.getElementById(sid)) throw fail(p.owner + ': preset "' + b.dataset.preset + '" sets slider "' + sid + '", which does not exist.'); slider(sid); });
        b.addEventListener('click', () => {
          Object.keys(vals).forEach((sid) => { document.getElementById(sid).value = vals[sid]; });
          Object.keys(vals).forEach((sid) => { document.getElementById(sid).dispatchEvent(new Event('input')); });
          if (p.after) p.after(b.dataset.preset);
        });
      });
    });
  }
  function lint() {
    chapters.forEach((c, i) => {
      const k = $('.kicker', c);
      if (!k || k.textContent.trim() !== 'Chapter ' + i) warn('chapter ' + i + ' ("' + c.dataset.short + '"): first line should be <div class="kicker">Chapter ' + i + '</div>.');
      if (!$('h2', c)) warn('chapter ' + i + ' has no <h2>.');
      const ideas = $$(':scope > .idea', c).length;
      if (ideas !== 1) warn('chapter ' + i + ' has ' + ideas + ' .idea cards; the house style is exactly one, right under the h2.');
      if (i > 0 && c.hasAttribute('hidden') === false && !location.hash) warn('chapter ' + i + ' is missing the hidden attribute.');
    });
    $$('canvas:not(.wfig), svg.diagram, svg.fig').forEach((el) => {
      if (el.getAttribute('role') !== 'img' || !el.getAttribute('aria-label')) warn((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + el.getAttribute('class')) + ' needs role="img" and a sentence-long aria-label.');
    });
    $$('[data-go]').forEach((b) => { const g = +b.dataset.go; if (!(g >= 0 && g < chapters.length)) console.error('[Lesson] data-go="' + b.dataset.go + '" points past the last chapter (' + (chapters.length - 1) + ').'); });
  }

  /* ------------------------------------------------------------------ start-up */
  function start() {
    if (started) return;
    started = true;
    try {
      if (!cfg.storeKey) {
        const parts = location.pathname.split('/').filter(Boolean);
        const last = parts.length && /\.html?$/.test(parts[parts.length - 1]) ? parts.slice(0, -1) : parts;
        cfg.storeKey = 'ee370:' + (last[last.length - 1] || 'lesson') + ':ch';
      }
      readColors();
      chapters = $$('main .ch');
      if (!chapters.length) throw fail('no chapters found. Each chapter is <section class="ch" data-short="Label"> inside <main id="main">.');
      const chipsEl = $('#chips');
      if (!chipsEl) throw fail('missing <nav class="chapters"><div class="wrap" id="chips"></div><div class="prog"><i id="prog"></i></div></nav>.');
      chapters.forEach((c, i) => { if (!c.dataset.short) throw fail('chapter ' + i + ' has no data-short="..." (the 1–2 word chip label).'); });
      chipsEl.innerHTML = '';
      chips = chapters.map((c, i) => {
        const b = document.createElement('button'); b.className = 'chip'; b.type = 'button';
        b.innerHTML = '<span class="n">' + i + '</span>' + c.dataset.short;
        b.addEventListener('click', () => userGo(i));
        chipsEl.appendChild(b); return b;
      });
      const prev = $('#prev'), next = $('#next');
      if (!prev || !next) throw fail('missing pager buttons #prev and #next (nav.pager).');
      prev.addEventListener('click', () => userGo(cur - 1));
      next.addEventListener('click', () => userGo(cur + 1));
      $$('[data-go]').forEach((b) => b.addEventListener('click', () => userGo(+b.dataset.go)));

      sliders.forEach((s) => { if (!s.el) attachSlider(s); });

      const walkEls = $$('.walk');
      walkEls.forEach((el) => {
        if (!el.id) throw fail('a div.walk has no id. Give it id="w-something" and register it with Lesson.walk("w-something", {...}).');
        const o = walkDefs.get(el.id);
        if (!o) { console.error('[Lesson] div.walk#' + el.id + ' has no Lesson.walk("' + el.id + '", {...}) registration.'); return; }
        buildWalk(el, o);
      });
      walkDefs.forEach((o, id) => { if (!walkEls.some((el) => el.id === id)) console.error('[Lesson] Lesson.walk("' + id + '") was registered but there is no <div class="walk" id="' + id + '">.'); });

      figDefs.forEach((o, id) => {
        const cv = document.getElementById(id);
        if (!cv) { console.error('[Lesson] Lesson.fig("' + id + '"): no <canvas id="' + id + '">.'); return; }
        if (cv.tagName !== 'CANVAS') { console.error('[Lesson] Lesson.fig("' + id + '"): #' + id + ' is not a <canvas>.'); return; }
        if (o.label) cv.setAttribute('aria-label', o.label);
        if (!cv.getAttribute('role')) cv.setAttribute('role', 'img');
        makeFig('fig "' + id + '"', cv, o, () => 0, 1);
      });

      /* onInput callbacks run after every slider change, and once now */
      const inputers = [];
      walks.forEach((W) => { const o = walkDefs.get(W.id); if (o.onInput) inputers.push([o.onInput, W.fig || { name: 'walk "' + W.id + '"', sliderList: W.sliderList, state: W.state }]); });
      figs.forEach((f) => { const id = f.cv.id && figDefs.has(f.cv.id) ? f.cv.id : null; if (id && figDefs.get(id).onInput) inputers.push([figDefs.get(id).onInput, f]); });
      inputers.forEach(([fn, f]) => {
        const run = () => { try { fn(readSliders(f.sliderList), f.state); } catch (e) { console.error('[Lesson] onInput for ' + f.name + ' threw: ' + (e && e.stack || e)); } };
        f.sliderList.forEach((q) => sliders.get(q.id).listeners.add(run));
        run();
      });

      wirePresets();
      wireTabs();
      wireReveals();
      lint();

      if (!applyHash(true)) {
        let s0 = 0;
        try { const s = localStorage.getItem(cfg.storeKey); if (s !== null && +s < chapters.length) s0 = +s; } catch (e) { /* private mode */ }
        go(s0, false);
        startLoop();
      }
      window.addEventListener('hashchange', () => applyHash(false));
      window.addEventListener('resize', redraw);
      /* devicePixelRatio can change without a resize (window dragged to another screen): re-fit the canvases */
      (function watchDpr() {
        try { matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)').addEventListener('change', () => { redraw(); watchDpr(); }, { once: true }); } catch (e) { /* old Safari */ }
      })();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
      window.addEventListener('beforeprint', () => {
        document.documentElement.classList.add('show-all');
        $$('details.q').forEach((d) => { if (!d.open) { d.open = true; d.dataset.printOpened = '1'; } });
        figs.forEach((f) => drawFig(f, 0));
      });
      window.addEventListener('afterprint', () => {
        if (location.hash !== '#all') document.documentElement.classList.remove('show-all');
        $$('details.q[data-print-opened]').forEach((d) => { d.open = false; delete d.dataset.printOpened; });
        redraw();
      });
      document.documentElement.dataset.deeplinks = listLinks().join(' ');
    } catch (e) {
      if (!/^\[Lesson\]/.test(e && e.message)) console.error('[Lesson] start-up failed: ' + (e && e.stack || e));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else setTimeout(start, 0);

  /* ================================================================== drawing helpers
   * Every helper takes the canvas context first. Colours default to the theme ink.
   * Angles are in radians, measured counter-clockwise from +x with y pointing UP on screen
   * (so a phasor at angle a points to (cos a, -sin a) in canvas pixels).
   * Text helpers draw a 4px halo in the card colour so labels stay readable over lines.
   */
  const FONT = '"Spline Sans", system-ui, sans-serif';
  const MONO = '"Spline Sans Mono", ui-monospace, monospace';
  function runs(s) {
    const out = []; let i = 0, buf = '';
    while (i < s.length) {
      const c = s[i];
      if ((c === '_' || c === '^') && i + 1 < s.length) {
        if (buf) { out.push([buf, 0]); buf = ''; }
        if (s[i + 1] === '{') { const e = s.indexOf('}', i); const end = e < 0 ? s.length : e; out.push([s.slice(i + 2, end), c === '_' ? 1 : 2]); i = end + 1; }
        else { out.push([s[i + 1], c === '_' ? 1 : 2]); i += 2; }
      } else { buf += c; i++; }
    }
    if (buf) out.push([buf, 0]);
    return out;
  }
  /* txt(ctx, s, x, y, col, align, size, weight, opts)  ->  {x, y, w, h} box of the drawn label
   * s understands P_T, R_{12}, x^2, e^{jωt}. align: 'left' | 'center' | 'right'. y is the vertical middle.
   * opts: {font:'mono', halo:false, alpha} */
  function measure(ctx, s, size, weight, mono) {
    size = size || 13; weight = weight || 500; let tw = 0;
    runs(String(s)).forEach((q) => { ctx.font = weight + ' ' + (q[1] ? size * 0.72 : size) + 'px ' + (mono ? MONO : FONT); tw += ctx.measureText(q[0]).width; });
    return tw;
  }
  function txt(ctx, s, x, y, col, align, size, weight, opts) {
    s = String(s); align = align || 'left'; size = size || 13; weight = weight || 500; opts = opts || {};
    const fam = opts.font === 'mono' ? MONO : FONT;
    const rs = runs(s); const f = (m) => weight + ' ' + (m ? size * 0.72 : size) + 'px ' + fam;
    let tw = 0; rs.forEach((q) => { ctx.font = f(q[1]); q[2] = ctx.measureText(q[0]).width; tw += q[2]; });
    let cx = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
    const x0 = cx;
    ctx.save();
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.setLineDash([]);
    rs.forEach((q) => {
      ctx.font = f(q[1]); const yy = y + (q[1] === 1 ? size * 0.3 : q[1] === 2 ? -size * 0.36 : 0);
      if (opts.halo !== false) { ctx.strokeStyle = C.card; ctx.lineWidth = 4; ctx.strokeText(q[0], cx, yy); }
      ctx.fillStyle = col || C.ink; ctx.fillText(q[0], cx, yy); cx += q[2];
    });
    ctx.restore();
    return { x: x0, y: y - size * 0.65, w: tw, h: size * 1.3 };
  }
  /* labeler(env): a per-frame label placer that nudges labels so they never overlap and never leave the canvas.
   *   const L = D.labeler(env);  L.txt(ctx, 'V_R', x, y, C.e, 'left', 13, 700);
   * Tries the requested spot, then shifts up/down (or opts.dirs) until it finds a free spot.
   * Pass env (or {w, h}) so labels are kept inside the canvas; L.reserve(x, y, w, h) marks areas to avoid. */
  function labeler(env, pad) {
    if (typeof env === 'number') { pad = env; env = null; }
    pad = pad == null ? 2 : pad; const boxes = [];
    const W = env && env.w, H = env && env.h;
    const hit = (b) => boxes.some((o) => b.x < o.x + o.w + pad && b.x + b.w + pad > o.x && b.y < o.y + o.h + pad && b.y + b.h + pad > o.y);
    return {
      boxes,
      reserve(x, y, w, h) { boxes.push({ x, y, w, h }); },
      txt(ctx, s, x, y, col, align, size, weight, opts) {
        size = size || 13; opts = opts || {};
        const tw = measure(ctx, s, size, weight, opts.font === 'mono');
        const left = (align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x);
        /* one step clears a whole label box (+pad), so neighbouring slots never collide with each other */
        const step = size * 1.3 + pad + 1, side = tw + pad + 6;
        const dirs = opts.dirs || [[0, 0], [0, -1], [0, 1], [1, 0], [-1, 0], [0, -2], [0, 2], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, -3], [0, 3]];
        const place = (d) => {
          const fitX = (dx) => { if (W) { const l0 = left + dx; if (l0 < 3) dx += 3 - l0; else if (l0 + tw > W - 3) dx -= l0 + tw - (W - 3); } return dx; };
          const fitY = (dy) => { if (H) { const t0 = y + dy - size * 0.65; if (t0 < 2) dy += 2 - t0; else if (t0 + size * 1.3 > H - 2) dy -= t0 + size * 1.3 - (H - 2); } return dy; };
          /* pull the requested spot inside the canvas first, then try the offsets from there */
          return [fitX(fitX(0) + d[0] * side), fitY(fitY(0) + d[1] * step)];
        };
        for (const d of dirs) {
          const [dx, dy] = place(d);
          const b = { x: left + dx, y: y + dy - size * 0.65, w: tw, h: size * 1.3 };
          if (!hit(b)) { boxes.push(b); return txt(ctx, s, x + dx, y + dy, col, align, size, weight, opts); }
        }
        /* nowhere free: draw at the requested spot (kept inside the canvas) and let the screenshot show the clash */
        const [dx, dy] = place([0, 0]);
        const b = txt(ctx, s, x + dx, y + dy, col, align, size, weight, opts); boxes.push(b); return b;
      }
    };
  }
  function line(ctx, x1, y1, x2, y2, col, lw, dashed) {
    ctx.save(); if (dashed) ctx.setLineDash(Array.isArray(dashed) ? dashed : [5, 4]);
    ctx.strokeStyle = col || C.ink; ctx.lineWidth = lw || 1.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  }
  function dashed(ctx, x1, y1, x2, y2, col, lw, pattern) { line(ctx, x1, y1, x2, y2, col || C.muted, lw || 1.5, pattern || [5, 4]); }
  function arrow(ctx, x1, y1, x2, y2, col, lw, head) {
    lw = lw || 2.5; head = head || 9; col = col || C.ink;
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 0.5) return;
    head = Math.min(head, L * 0.9);
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save(); ctx.setLineDash([]); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * head * 0.7, y2 - Math.sin(a) * head * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - 0.42) * head, y2 - Math.sin(a - 0.42) * head); ctx.lineTo(x2 - Math.cos(a + 0.42) * head, y2 - Math.sin(a + 0.42) * head); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function arrow2(ctx, x1, y1, x2, y2, col, lw, head) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; arrow(ctx, mx, my, x2, y2, col, lw, head); arrow(ctx, mx, my, x1, y1, col, lw, head); }
  function dot(ctx, x, y, col, r) { ctx.save(); ctx.fillStyle = col || C.ink; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  function ring(ctx, x, y, col, r, lw) { ctx.save(); ctx.setLineDash([]); ctx.fillStyle = C.card; ctx.strokeStyle = col || C.ink; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.arc(x, y, r || 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
  /* dotOut / crossIn: a field arrow coming out of the page (circle with a dot) / going into it (circle with a cross) */
  function dotOut(ctx, x, y, col, r) { col = col || C.ink; r = r || 9; ctx.save(); ctx.setLineDash([]); ctx.fillStyle = C.card; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); dot(ctx, x, y, col, r / 3); }
  function crossIn(ctx, x, y, col, r) { col = col || C.ink; r = r || 9; const k = r * 0.55; ctx.save(); ctx.setLineDash([]); ctx.fillStyle = C.card; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); line(ctx, x - k, y - k, x + k, y + k, col, 2); line(ctx, x - k, y + k, x + k, y - k, col, 2); }
  /* path(ctx, [[x,y],...], col, lw, {close, fill, alpha, dashed}) */
  function path(ctx, pts, col, lw, o) {
    o = o || {}; if (!pts || pts.length < 2) return;
    ctx.save(); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (o.close) ctx.closePath();
    if (o.fill) { ctx.globalAlpha = o.alpha != null ? o.alpha : 0.15; ctx.fillStyle = o.fill; ctx.fill(); ctx.globalAlpha = 1; }
    if (col !== null) { if (o.dashed) ctx.setLineDash(Array.isArray(o.dashed) ? o.dashed : [5, 4]); ctx.strokeStyle = col || C.ink; ctx.lineWidth = lw || 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
    ctx.restore();
  }
  /* curve(ctx, f, x0, x1, col, lw, {steps, dashed, clip:[top,bottom]}) plots pixel-space y = f(x) */
  function curve(ctx, f, x0, x1, col, lw, o) {
    o = o || {}; const n = o.steps || Math.max(40, Math.ceil(Math.abs(x1 - x0) / 2)); const pts = [];
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; let y = f(x); if (o.clip) y = clamp(y, o.clip[0], o.clip[1]); pts.push([x, y]); }
    path(ctx, pts, col || C.accent, lw || 2.5, { dashed: o.dashed });
    return pts;
  }
  /* sine(ctx, x0, y0, len, amp, wl, phase, col, lw, o): y = y0 - amp*cos(2π(x-x0)/wl - phase)  (cosine, as in Re{e^{j(ωt-kz)}})
   * set o.sin=true for a sine. Positive amp is drawn upward. */
  function sine(ctx, x0, y0, len, amp, wl, phase, col, lw, o) {
    o = o || {}; const fn = o.sin ? Math.sin : Math.cos;
    return curve(ctx, (x) => y0 - amp * fn(2 * Math.PI * (x - x0) / wl - (phase || 0)), x0, x0 + len, col || C.accent, lw || 2.5, o);
  }
  /* axis(ctx, x1, y1, x2, y2, label, {col, labelCol, size}) arrowed axis with a label at its tip */
  function axis(ctx, x1, y1, x2, y2, label, o) {
    o = o || {}; const col = o.col || C.muted;
    arrow(ctx, x1, y1, x2, y2, col, o.lw || 1.5, 7);
    if (label) {
      const a = Math.atan2(y2 - y1, x2 - x1); const horiz = Math.abs(Math.cos(a)) > 0.7;
      if (horiz) txt(ctx, label, x2 + (Math.cos(a) > 0 ? -2 : 2), y2 + 13, o.labelCol || C.muted, Math.cos(a) > 0 ? 'right' : 'left', o.size || 12, 600);
      else txt(ctx, label, x2 + 8, y2 + 4, o.labelCol || C.muted, 'left', o.size || 12, 600);
    }
  }
  /* plotFrame(ctx, box, {xmin,xmax,ymin,ymax,xticks,yticks,xfmt,yfmt,xlabel,ylabel,grid,zero})
   * box = {x, y, w, h} in pixels. Returns {X(v), Y(v), box} mappers for plotting data. */
  function plotFrame(ctx, box, o) {
    o = o || {};
    const X = (v) => box.x + box.w * (v - o.xmin) / (o.xmax - o.xmin);
    const Y = (v) => box.y + box.h - box.h * (v - o.ymin) / (o.ymax - o.ymin);
    const xf = o.xfmt || ((v) => fmt(v)), yf = o.yfmt || ((v) => fmt(v));
    (o.yticks || []).forEach((v) => { if (o.grid !== false) line(ctx, box.x, Y(v), box.x + box.w, Y(v), C.rule, 1); txt(ctx, yf(v), box.x - 6, Y(v), C.muted, 'right', 11); });
    (o.xticks || []).forEach((v) => { if (o.grid) line(ctx, X(v), box.y, X(v), box.y + box.h, C.rule, 1); line(ctx, X(v), box.y + box.h, X(v), box.y + box.h + 4, C.muted, 1); txt(ctx, xf(v), X(v), box.y + box.h + 14, C.muted, 'center', 11); });
    const zy = o.ymin < 0 && o.ymax > 0 && o.zero !== false ? Y(0) : box.y + box.h;
    axis(ctx, box.x, zy, box.x + box.w + 6, zy, o.xlabel, {});
    axis(ctx, box.x, box.y + box.h, box.x, box.y - 6, o.ylabel, {});
    return { X, Y, box };
  }
  /* vec(ctx, x, y, dx, dy, col, label, {lw, head, side, size}) vector from (x,y) by (dx,dy) pixels (dy positive = down),
   * label placed just beyond the tip. */
  function vec(ctx, x, y, dx, dy, col, label, o) {
    o = o || {}; col = col || C.ink;
    arrow(ctx, x, y, x + dx, y + dy, col, o.lw || 2.6, o.head || 9);
    if (label) {
      const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, off = o.off || 12;
      const lx = x + dx + ux * off, ly = y + dy + uy * off;
      const align = ux > 0.35 ? 'left' : ux < -0.35 ? 'right' : 'center';
      return txt(ctx, label, lx, ly, o.labelCol || col, align, o.size || 13, o.weight || 700);
    }
  }
  /* phasor(ctx, cx, cy, len, ang, col, label, o): arrow of length len at angle ang (radians, CCW, y up) */
  function phasor(ctx, cx, cy, len, ang, col, label, o) { return vec(ctx, cx, cy, len * Math.cos(ang), -len * Math.sin(ang), col, label, o); }
  /* angleArc(ctx, cx, cy, r, a0, a1, col, label, {lw, size, labelR}) arc from angle a0 to a1 (radians, CCW, y up) */
  function angleArc(ctx, cx, cy, r, a0, a1, col, label, o) {
    o = o || {}; col = col || C.ink;
    ctx.save(); ctx.setLineDash([]); ctx.strokeStyle = col; ctx.lineWidth = o.lw || 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, -a0, -a1, a1 > a0); ctx.stroke(); ctx.restore();
    if (label) { const m = (a0 + a1) / 2, lr = o.labelR || r + 11; return txt(ctx, label, cx + lr * Math.cos(m), cy - lr * Math.sin(m), o.labelCol || col, 'center', o.size || 13, o.weight || 700); }
  }
  /* dim(ctx, x1, y1, x2, y2, label, {col, off, ext, size}) dimension line: arrows at both ends, short
   * extension ticks, label in the middle (on a halo). off shifts the whole thing sideways (perpendicular). */
  function dim(ctx, x1, y1, x2, y2, label, o) {
    o = o || {}; const col = o.col || C.muted;
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, off = o.off || 0, ext = o.ext == null ? 5 : o.ext;
    const a = [x1 + nx * off, y1 + ny * off], b = [x2 + nx * off, y2 + ny * off];
    if (ext) { line(ctx, a[0] - nx * ext, a[1] - ny * ext, a[0] + nx * ext, a[1] + ny * ext, col, 1.2); line(ctx, b[0] - nx * ext, b[1] - ny * ext, b[0] + nx * ext, b[1] + ny * ext, col, 1.2); }
    arrow2(ctx, a[0], a[1], b[0], b[1], col, o.lw || 1.5, 7);
    if (label) return txt(ctx, label, (a[0] + b[0]) / 2 + (o.labelDx || 0), (a[1] + b[1]) / 2 + (o.labelDy == null ? 0 : o.labelDy), o.labelCol || C.ink, 'center', o.size || 13, 700);
  }
  /* brace(ctx, x1, y1, x2, y2, label, {col, depth, side, size}) curly brace from p1 to p2, bulging to the
   * left of the direction p1->p2 (side:-1 flips). Label sits beyond the tip. */
  function brace(ctx, x1, y1, x2, y2, label, o) {
    o = o || {}; const col = o.col || C.muted, side = o.side || 1, d = (o.depth || 9) * side;
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = uy, ny = -ux;
    const P = (s, k) => [x1 + ux * s + nx * k, y1 + uy * s + ny * k];
    ctx.save(); ctx.setLineDash([]); ctx.strokeStyle = col; ctx.lineWidth = o.lw || 1.6; ctx.lineCap = 'round'; ctx.beginPath();
    const m = L / 2, q = Math.min(d * side * 1.0, L / 4) * 1;
    let p = P(0, 0); ctx.moveTo(p[0], p[1]);
    let c1 = P(0, d * 0.5), c2 = P(q * 0.2, d * 0.5); p = P(q, d * 0.5); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p[0], p[1]);
    p = P(m - q, d * 0.5); ctx.lineTo(p[0], p[1]);
    c1 = P(m - q * 0.2, d * 0.5); c2 = P(m, d * 0.6); p = P(m, d); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p[0], p[1]);
    c1 = P(m, d * 0.6); c2 = P(m + q * 0.2, d * 0.5); p = P(m + q, d * 0.5); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p[0], p[1]);
    p = P(L - q, d * 0.5); ctx.lineTo(p[0], p[1]);
    c1 = P(L - q * 0.2, d * 0.5); c2 = P(L, d * 0.5); p = P(L, 0); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p[0], p[1]);
    ctx.stroke(); ctx.restore();
    if (label) {
      const t = P(m, d + Math.sign(d) * 10); const align = Math.abs(nx) > 0.6 ? (nx * side > 0 ? 'left' : 'right') : 'center';
      return txt(ctx, label, t[0], t[1] + (Math.abs(ny) > 0.6 ? Math.sign(ny * side) * 2 : 0), o.labelCol || C.ink, align, o.size || 13, 700);
    }
  }

  /* ---------- schematic primitives (stroke 2px ink unless opts.col) ----------
   * Two-terminal parts take their two terminal points and draw leads + body centred between them,
   * in any orientation. opts: {col, lw, label, value, side:+1|-1, labelCol, size, body}
   * label is placed beside the body (side +1 = left of the direction p1->p2, i.e. above a left-to-right part). */
  function twoTerminal(ctx, x1, y1, x2, y2, o, bodyLen, drawBody) {
    o = o || {}; const col = o.col || C.ink, lw = o.lw || 2;
    const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
    const b = Math.min(o.body || bodyLen, L), s0 = (L - b) / 2;
    ctx.save(); ctx.setLineDash([]); ctx.translate(x1, y1); ctx.rotate(a);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s0, 0); ctx.moveTo(s0 + b, 0); ctx.lineTo(L, 0); ctx.stroke();
    drawBody(ctx, s0, b, col, lw);
    ctx.restore();
    return partLabel(ctx, x1, y1, x2, y2, o, o.labelGap || 16);
  }
  function partLabel(ctx, x1, y1, x2, y2, o, gap) {
    if (!o.label && !o.value) return null;
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, side = o.side || 1;
    const nx = (y2 - y1) / L * side, ny = -(x2 - x1) / L * side;   // left normal (screen), flipped by side
    const mx = (x1 + x2) / 2 + nx * gap, my = (y1 + y2) / 2 + ny * gap;
    const horiz = Math.abs(nx) < 0.5;   // part runs left-right: labels go above/below
    const align = horiz ? 'center' : nx > 0 ? 'left' : 'right';
    const size = o.size || 13.5;
    let box = null;
    if (o.label && o.value) {
      if (horiz) { const out = ny < 0 ? -1 : 1; box = txt(ctx, o.label, mx, my, o.labelCol || C.ink, align, size, 700); txt(ctx, o.value, mx, my + out * size * 1.25, o.valueCol || C.muted, align, size * 0.88, 500); }
      else { box = txt(ctx, o.label, mx, my - size * 0.62, o.labelCol || C.ink, align, size, 700); txt(ctx, o.value, mx, my + size * 0.68, o.valueCol || C.muted, align, size * 0.88, 500); }
    } else box = txt(ctx, o.label || o.value, mx, my, o.labelCol || (o.label ? C.ink : C.muted), align, size, o.label ? 700 : 500);
    return box;
  }
  function resistor(ctx, x1, y1, x2, y2, o) {
    return twoTerminal(ctx, x1, y1, x2, y2, o, 38, (c, s0, b) => {
      const n = 6, amp = 6.5; c.beginPath(); c.moveTo(s0, 0);
      for (let i = 0; i < n; i++) { c.lineTo(s0 + b * (i + 0.5) / n, (i % 2 ? amp : -amp)); }
      c.lineTo(s0 + b, 0); c.stroke();
    });
  }
  function inductor(ctx, x1, y1, x2, y2, o) {
    return twoTerminal(ctx, x1, y1, x2, y2, o, 40, (c, s0, b) => {
      const n = 4, r = b / n / 2; c.beginPath(); c.moveTo(s0, 0);
      for (let i = 0; i < n; i++) c.arc(s0 + r * (2 * i + 1), 0, r, Math.PI, 0, false);
      c.stroke();
    });
  }
  function capacitor(ctx, x1, y1, x2, y2, o) {
    return twoTerminal(ctx, x1, y1, x2, y2, Object.assign({ labelGap: 22 }, o), 9, (c, s0, b) => {
      const ph = 11; c.save(); c.lineWidth = (o && o.lw || 2) + 0.6; c.beginPath();
      c.moveTo(s0, -ph); c.lineTo(s0, ph); c.moveTo(s0 + b, -ph); c.lineTo(s0 + b, ph); c.stroke(); c.restore();
    });
  }
  /* source(ctx, x1, y1, x2, y2, {kind:'ac'|'dc'|'current'|'battery', ...}): p2 is the + terminal */
  function source(ctx, x1, y1, x2, y2, o) {
    o = o || {}; const kind = o.kind || 'ac', r = o.r || 14;
    if (kind === 'battery') {
      return twoTerminal(ctx, x1, y1, x2, y2, Object.assign({}, o, { labelGap: (o.labelGap || 20) }), 10, (c, s0, b) => {
        c.save(); c.beginPath(); c.lineWidth = 2.6; c.moveTo(s0 + b, -13); c.lineTo(s0 + b, 13); c.stroke();
        c.lineWidth = 4; c.beginPath(); c.moveTo(s0, -7); c.lineTo(s0, 7); c.stroke(); c.restore();
      });
    }
    return twoTerminal(ctx, x1, y1, x2, y2, Object.assign({}, o, { labelGap: o.labelGap || r + 9 }), 2 * r, (c, s0, b, col) => {
      const cx = s0 + r; c.beginPath(); c.arc(cx, 0, r, 0, Math.PI * 2); c.fillStyle = C.card; c.fill(); c.stroke(); c.fillStyle = col;
      if (kind === 'ac') { /* the ~ is always drawn level on screen, whatever the part's direction */
        c.save(); c.translate(cx, 0); c.rotate(-Math.atan2(y2 - y1, x2 - x1)); c.beginPath();
        for (let i = 0; i <= 24; i++) { const u = -r * 0.55 + r * 1.1 * i / 24, v = -Math.sin(Math.PI * 2 * i / 24) * r * 0.32; i ? c.lineTo(u, v) : c.moveTo(u, v); }
        c.stroke(); c.restore(); }
      else if (kind === 'dc') {
        /* '+' toward p2 (local +x), '−' toward p1 */
        c.save(); c.lineWidth = 1.6; c.beginPath(); const px = cx + r * 0.45, mxx = cx - r * 0.45, k = r * 0.22;
        c.moveTo(px - k, 0); c.lineTo(px + k, 0); c.moveTo(px, -k); c.lineTo(px, k); c.moveTo(mxx, -k); c.lineTo(mxx, k); c.stroke(); c.restore();
      } else if (kind === 'current') { c.save(); c.lineWidth = 1.8; c.beginPath(); c.moveTo(cx - r * 0.55, 0); c.lineTo(cx + r * 0.3, 0); c.stroke(); c.beginPath(); c.moveTo(cx + r * 0.6, 0); c.lineTo(cx + r * 0.2, -r * 0.3); c.lineTo(cx + r * 0.2, r * 0.3); c.closePath(); c.fill(); c.restore(); }
    });
  }
  /* ground(ctx, x, y, {col, size}) earth symbol hanging below (x, y) */
  function ground(ctx, x, y, o) {
    o = o || {}; const col = o.col || C.ink, s = o.size || 12;
    ctx.save(); ctx.setLineDash([]); ctx.strokeStyle = col; ctx.lineWidth = o.lw || 2; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x, y + 8); ctx.moveTo(x - s, y + 8); ctx.lineTo(x + s, y + 8);
    ctx.moveTo(x - s * 0.62, y + 13); ctx.lineTo(x + s * 0.62, y + 13); ctx.moveTo(x - s * 0.25, y + 18); ctx.lineTo(x + s * 0.25, y + 18); ctx.stroke(); ctx.restore();
  }
  /* wire(ctx, [[x,y],...], col, lw) */
  function wire(ctx, pts, col, lw) { path(ctx, pts, col || C.ink, lw || 2); }
  function node(ctx, x, y, col) { dot(ctx, x, y, col || C.ink, 3.6); }
  function terminal(ctx, x, y, col) { ring(ctx, x, y, col || C.ink, 3.8, 2); }
  /* sw(ctx, x1, y1, x2, y2, {closed, label}) a switch between two points */
  function sw(ctx, x1, y1, x2, y2, o) {
    o = o || {}; const col = o.col || C.ink, L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), b = Math.min(28, L), s0 = (L - b) / 2;
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(a); ctx.strokeStyle = col; ctx.lineWidth = o.lw || 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s0, 0); ctx.moveTo(s0 + b, 0); ctx.lineTo(L, 0);
    ctx.moveTo(s0, 0); if (o.closed) ctx.lineTo(s0 + b, 0); else ctx.lineTo(s0 + b * 0.92, -b * 0.42); ctx.stroke(); ctx.restore();
    dot(ctx, x1 + Math.cos(a) * s0, y1 + Math.sin(a) * s0, col, 3); ring(ctx, x1 + Math.cos(a) * (s0 + b), y1 + Math.sin(a) * (s0 + b), col, 3.2, 1.8);
    return partLabel(ctx, x1, y1, x2, y2, o, 20);
  }
  /* tline(ctx, x1, x2, yTop, yBot, {col, fill, label, labelCol, h}) a two-conductor transmission line drawn as two
   * thin bars (as in the bounce-diagram pages). Terminals are at (x1,yTop),(x1,yBot) and (x2,yTop),(x2,yBot).
   * label (e.g. 'Z_0') is centred between the bars. */
  function tline(ctx, x1, x2, yTop, yBot, o) {
    o = o || {}; const col = o.col || C.ink, hh = o.h || 7;
    ctx.save(); ctx.setLineDash([]); ctx.lineWidth = o.lw || 2; ctx.strokeStyle = col;
    [yTop, yBot].forEach((y) => {
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x1, y - hh / 2, x2 - x1, hh, 2.5); else ctx.rect(x1, y - hh / 2, x2 - x1, hh);
      ctx.fillStyle = o.fill || C.card; ctx.fill(); ctx.stroke();
    });
    ctx.restore();
    if (o.label) txt(ctx, o.label, (x1 + x2) / 2, (yTop + yBot) / 2, o.labelCol || C.ink, 'center', o.size || 14, 700);
  }
  /* grid lines for a complex plane: cplane(ctx, cx, cy, R, {re:'Re', im:'Im', circle:true}) */
  function cplane(ctx, cx, cy, R, o) {
    o = o || {};
    if (o.circle !== false) { ctx.save(); ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    axis(ctx, cx - R - 8, cy, cx + R + 14, cy, o.re == null ? 'Re' : o.re, {});
    axis(ctx, cx, cy + R + 8, cx, cy - R - 14, o.im == null ? 'Im' : o.im, {});
  }
  /* numbers: 3 significant figures by default, true minus sign: fmt(1234.5) -> "1230", fmt(-0.5) -> "−0.5", fmt(2, 2) -> "2.00" */
  function fmt(v, digits) {
    if (!isFinite(v)) return String(v);
    let s = digits == null ? String(+v.toPrecision(3)) : v.toFixed(digits);
    if (/e/.test(s)) s = v.toExponential(2);
    return s.replace(/-/g, '−');
  }
  const lerp = (a, b, u) => a + (b - a) * u;
  const loop = (t, period, hold) => clamp((t % period) / (period - (hold || 0)), 0, 1);
  const ease = (u) => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

  const draw = { txt, measure, labeler, line, dashed, arrow, arrow2, dot, ring, dotOut, crossIn, path, curve, sine, axis, plotFrame,
    vec, phasor, angleArc, dim, brace, resistor, inductor, capacitor, source, ground, wire, node, terminal, sw, tline, cplane,
    fmt, clamp, lerp, loop, ease, RAD, runs };

  const api = {
    config(o) {
      if (!o || typeof o !== 'object') throw fail('Lesson.config({storeKey}) takes an object.');
      checkKeys('Lesson.config', o, ['storeKey']);
      if (o.storeKey != null) { if (typeof o.storeKey !== 'string') throw fail('Lesson.config: storeKey must be a string.'); cfg.storeKey = o.storeKey; }
      return api;
    },
    walk, fig, slider, presets,
    go: (i) => go(i),
    get chapter() { return cur; },
    get walks() { return walks.slice(); },
    onChapter(fn) { if (typeof fn !== 'function') throw fail('Lesson.onChapter(fn): fn must be a function (chapterIndex) => {}.'); chapterHooks.push(fn); return api; },
    redraw, typeset,
    out(id, text) { const el = document.getElementById(id); if (!el) { console.error('[Lesson] Lesson.out: no element #' + id + '.'); return; } el.textContent = text; },
    links: listLinks,
    draw, C, RAD,
    get frozen() { return frozen || reduceMQ.matches; }
  };
  window.Lesson = api;
})();
