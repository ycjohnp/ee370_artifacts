// sections/bounce.js  (EE 370 Final Playbook: bounce diagrams)
// Every number in the text comes from checks/bounce_check.py. Figures recompute the same sums in JS.
(function () {
  const R = String.raw;

  /* ------------------------------------------------------------------ numbers */
  function sim(Vg, Rg, Z0, ZL, n) {
    const gL = ZL === Infinity ? 1 : (ZL - Z0) / (ZL + Z0);
    const gg = (Rg - Z0) / (Rg + Z0);
    const v = [Vg * Z0 / (Z0 + Rg)];
    for (let i = 1; i < (n || 8); i++) v.push(v[i - 1] * (i % 2 ? gL : gg));
    const c = v.map((x, i) => (i % 2 ? -x / Z0 : x / Z0));
    return { gL: gL, gg: gg, v: v, i: c };
  }
  // has wave k reached fraction zf of the line by time t (in units of T)?
  function tot(ws, zf, t) {
    let s = 0;
    ws.forEach((w, k) => { if (t >= k + (k % 2 ? 1 - zf : zf) - 1e-9) s += w; });
    return s;
  }
  function g(x, d) {
    let s = (+x.toFixed(d == null ? 2 : d)).toString();
    if (s === '-0') s = '0';
    return s.replace('-', '\u2212');
  }
  const SUB = ['\u2080', '\u2081', '\u2082', '\u2083', '\u2084', '\u2085', '\u2086', '\u2087', '\u2088', '\u2089'];
  function wname(sym, k) { return sym + SUB[Math.floor(k / 2) + 1] + (k % 2 ? '\u207B' : '\u207A'); }
  function legLabels(ws, sym, d, unit, n) {
    return ws.slice(0, n).map((x, k) => wname(sym, k) + ' = ' + g(x, d) + ' ' + unit);
  }
  function tLabels(T, unit, n) {
    const out = ['t = 0'];
    for (let k = 1; k <= n; k++) out.push((k === 1 ? 'T' : k + 'T') + ' = ' + g(k * T, 3) + ' ' + unit);
    return out;
  }

  /* ------------------------------------------------------------------ figure: circuit */
  function circ(o) {
    const load = o.load || 'r';
    let s = '<svg viewBox="0 0 540 160" role="img" aria-label="' + o.label + '">';
    const ink = 'stroke="var(--ink)" stroke-width="2" fill="none"';
    s += '<circle cx="78" cy="88" r="17" ' + ink + '/>';
    s += '<text x="78" y="84" text-anchor="middle" font-size="13" fill="var(--ink)">+</text>';
    s += '<text x="78" y="99" text-anchor="middle" font-size="13" fill="var(--ink)">\u2212</text>';
    s += '<text x="52" y="92" text-anchor="end" font-size="13" fill="var(--ink)">' + o.Vg + '</text>';
    s += '<path d="M78 71 V48 H104 M154 48 H190 M78 105 V128 H190" ' + ink + '/>';
    s += '<rect x="104" y="40" width="50" height="16" rx="2" stroke="var(--ink)" stroke-width="2" fill="var(--card)"/>';
    s += '<text x="129" y="30" text-anchor="middle" font-size="13" fill="var(--ink)">R<tspan dy="4" font-size="9.5">g</tspan><tspan dy="-4"> = ' + o.Rg + '</tspan></text>';
    s += '<line x1="190" y1="48" x2="420" y2="48" stroke="var(--e)" stroke-width="4"/>';
    s += '<line x1="190" y1="128" x2="420" y2="128" stroke="var(--e)" stroke-width="4"/>';
    s += '<text x="305" y="84" text-anchor="middle" font-size="13.5" fill="var(--ink)">Z\u2080 = ' + o.Z0 + '</text>';
    s += '<text x="305" y="102" text-anchor="middle" font-size="12.5" fill="var(--muted)">' + (o.mid || '') + '</text>';
    s += '<text x="190" y="150" text-anchor="middle" font-size="12.5" fill="var(--muted)">z = 0</text>';
    s += '<text x="420" y="150" text-anchor="middle" font-size="12.5" fill="var(--muted)">' + o.zl + '</text>';
    if (load === 'r') {
      s += '<path d="M420 48 H462 V66 M462 110 V128 H420" ' + ink + '/>';
      s += '<rect x="454" y="66" width="16" height="44" rx="2" stroke="var(--ink)" stroke-width="2" fill="var(--card)"/>';
      s += '<text x="478" y="84" font-size="13" fill="var(--ink)">Z<tspan dy="4" font-size="9.5">L</tspan><tspan dy="-4"> =</tspan></text>';
      s += '<text x="478" y="101" font-size="13" fill="var(--ink)">' + o.ZL + '</text>';
    } else if (load === 'short') {
      s += '<path d="M420 48 H462 V128 H420" ' + ink + '/>';
      s += '<text x="472" y="92" font-size="13" fill="var(--ink)">short</text>';
    } else {
      s += '<path d="M420 48 H452 M420 128 H452" ' + ink + '/>';
      s += '<circle cx="456" cy="48" r="4" ' + ink + '/><circle cx="456" cy="128" r="4" ' + ink + '/>';
      s += '<text x="470" y="92" font-size="13" fill="var(--ink)">open</text>';
    }
    return s + '</svg>';
  }

  /* ------------------------------------------------------------------ figure: bounce zigzag */
  // o: { legs:[labels], tl:[time labels, legs+1], zR:'z = 400 m', label, lit, cutZ:{f,label,times:[..]}, cutT:{t,label,front} }
  function zig(o) {
    const n = o.legs.length, xl = 126, xr = 426, y0 = 66, dy = 56, W = 552, span = xr - xl;
    const cz = o.cutZ, ct = o.cutT;
    const yb = y0 + n * dy + 10;
    const H = yb + (cz ? 36 : 14);
    const ang = Math.atan2(dy, span) * 180 / Math.PI;
    const lit = o.lit == null ? n : o.lit;
    const T = (x, y, txt, extra) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="12.5" ' + (extra || 'fill="var(--ink)"') + '>' + txt + '</text>';
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + o.label + '">';
    // frame
    s += T(xl, y0 - 32, 'generator', 'fill="var(--muted)" text-anchor="middle"') + T(xl, y0 - 16, 'z = 0', 'fill="var(--ink)" text-anchor="middle"');
    s += T(xr, y0 - 32, 'load', 'fill="var(--muted)" text-anchor="middle"') + T(xr, y0 - 16, o.zR || 'z = l', 'fill="var(--ink)" text-anchor="middle"');
    s += '<path d="M' + xl + ' ' + yb + ' V' + y0 + ' H' + xr + ' V' + yb + '" stroke="var(--ink)" stroke-width="1.5" fill="none"/>';
    for (let k = 0; k <= n; k++) {
      const y = y0 + k * dy;
      if (k % 2 === 0) s += T(xl - 10, y + 4, o.tl[k], 'fill="var(--muted)" text-anchor="end"');
      else s += T(xr + 10, y + 4, o.tl[k], 'fill="var(--muted)" text-anchor="start"');
    }
    // legs
    for (let k = 0; k < n; k++) {
      const fwd = k % 2 === 0;
      const xa = fwd ? xl : xr, xb = fwd ? xr : xl, ya = y0 + k * dy, yb2 = ya + dy;
      const col = fwd ? 'var(--e)' : 'var(--h)';
      let state = k < lit ? 'lit' : 'future', frac = 1;
      if (ct) {
        const kk = Math.floor(ct.t);
        state = k < kk ? 'lit' : (k === kk ? 'part' : 'future');
        frac = ct.t - kk;
      }
      const faint = 'stroke="var(--rule)" stroke-width="2" stroke-dasharray="5 4"';
      const solid = 'stroke="' + col + '" stroke-width="2.6"';
      const P = (f) => [xa + f * (xb - xa), ya + f * dy];
      const seg = (f0, f1, st) => { const a = P(f0), b = P(f1); return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" ' + st + '/>'; };
      if (state === 'lit') s += seg(0, 1, solid);
      else if (state === 'future') s += seg(0, 1, faint);
      else s += seg(frac, 1, faint) + seg(0, frac, solid);
      if (state !== 'future') {
        const tipF = state === 'lit' ? 0.975 : frac;
        const tip = P(tipF), len = Math.hypot(xb - xa, dy), ux = (xb - xa) / len, uy = dy / len;
        const bx = tip[0] - 10 * ux, by = tip[1] - 10 * uy;
        if (state === 'lit') s += '<polygon points="' + tip[0].toFixed(1) + ',' + tip[1].toFixed(1) + ' ' + (bx - 4.5 * uy).toFixed(1) + ',' + (by + 4.5 * ux).toFixed(1) + ' ' + (bx + 4.5 * uy).toFixed(1) + ',' + (by - 4.5 * ux).toFixed(1) + '" fill="' + col + '"/>';
      }
      // label placement
      let pf = 0.5, above = true;
      if (cz && cz.f > 0 && cz.f < 1) {
        const tx = cz.f < 0.5 ? xl + 0.72 * span : xl + 0.28 * span;
        pf = fwd ? (tx - xl) / span : (xr - tx) / span;
        above = pf >= 0.5;
      }
      if (ct && state === 'part' && frac < 0.5) above = false;
      const lp = P(pf), ly = lp[1] + (above ? -9 : 18);
      const rot = fwd ? ang : -ang;
      if (!(ct && state === 'future')) s += '<text x="' + lp[0].toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="' + (state === 'future' ? 'var(--muted)' : 'var(--ink)') + '" transform="rotate(' + rot.toFixed(1) + ' ' + lp[0].toFixed(1) + ' ' + ly.toFixed(1) + ')">' + o.legs[k] + '</text>';
    }
    // vertical cut: one point, all times
    if (cz) {
      const x = xl + cz.f * span;
      s += '<line x1="' + x + '" y1="' + (y0 - 4) + '" x2="' + x + '" y2="' + (yb + 4) + '" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 4"/>';
      s += T(Math.min(Math.max(x, 70), W - 70), yb + 24, cz.label, 'fill="var(--accent)" font-weight="600" text-anchor="middle"');
      for (let k = 0; k < Math.min(n, lit); k++) {
        const fwd = k % 2 === 0, pf = fwd ? cz.f : 1 - cz.f, cy = y0 + (k + pf) * dy;
        s += '<circle cx="' + x + '" cy="' + cy.toFixed(1) + '" r="4.5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>';
        if (cz.f > 0 && cz.f < 1 && cz.times && cz.times[k]) {
          const left = cz.f < 0.5;
          const below = left ? fwd : !fwd;
          s += T(left ? x - 9 : x + 9, below ? cy + 15 : cy - 7, cz.times[k], 'fill="var(--accent)" font-weight="600" text-anchor="' + (left ? 'end' : 'start') + '"');
        }
      }
    }
    // horizontal cut: one time, whole line
    if (ct) {
      const y = y0 + ct.t * dy, kk = Math.floor(ct.t), frac = ct.t - kk, fwd = kk % 2 === 0;
      const fx = fwd ? xl + frac * span : xr - frac * span;
      s += '<line x1="' + (xl - 8) + '" y1="' + y.toFixed(1) + '" x2="' + (xr + 8) + '" y2="' + y.toFixed(1) + '" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 4"/>';
      if (Math.round(ct.t) % 2 === 1) s += T(xl - 12, y + 4, ct.label, 'fill="var(--accent)" font-weight="600" text-anchor="end"');
      else s += T(xr + 12, y + 4, ct.label, 'fill="var(--accent)" font-weight="600" text-anchor="start"');
      s += '<circle cx="' + fx.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>';
      let anchor, lx, ly2;
      if (frac < 0.5) { ly2 = y - 8; anchor = fwd ? 'start' : 'end'; lx = fwd ? fx + 9 : fx - 9; }
      else { ly2 = y + 16; anchor = fwd ? 'end' : 'start'; lx = fwd ? fx - 9 : fx + 9; }
      s += T(lx, ly2, ct.front, 'fill="var(--accent)" font-weight="600" text-anchor="' + anchor + '"');
    }
    return s + '</svg>';
  }

  /* ------------------------------------------------------------------ figure: step plot (staircase or profile) */
  // o: { xs:[N+1], vals:[N], xt:[N+1 labels], vl:[N labels], xTitle, yTitle, dash:{y,label,below}, mark:{x,label}, label }
  function plot(o) {
    const W = 552, H = 262, px0 = 60, px1 = 506, py0 = 56, py1 = 206;
    const N = o.vals.length;
    let lo = Math.min(0, ...o.vals), hi = Math.max(0, ...o.vals);
    if (o.dash) { lo = Math.min(lo, o.dash.y); hi = Math.max(hi, o.dash.y); }
    const sp = (hi - lo) || 1, top = hi + sp * 0.2, bot = lo - (lo < 0 ? sp * 0.2 : 0);
    const X = (x) => px0 + (x - o.xs[0]) / (o.xs[N] - o.xs[0]) * (px1 - px0);
    const Y = (v) => py1 - (v - bot) / (top - bot) * (py1 - py0);
    const T = (x, y, txt, extra) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="12.5" ' + extra + '>' + txt + '</text>';
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + o.label + '">';
    s += T(8, 18, o.yTitle, 'fill="var(--ink)" font-weight="600"');
    for (let k = 1; k < N; k++) s += '<line x1="' + X(o.xs[k]).toFixed(1) + '" y1="' + py0 + '" x2="' + X(o.xs[k]).toFixed(1) + '" y2="' + py1 + '" stroke="var(--rule)" stroke-width="1" stroke-dasharray="2 4"/>';
    s += '<line x1="' + px0 + '" y1="' + py0 + '" x2="' + px0 + '" y2="' + py1 + '" stroke="var(--ink)" stroke-width="1.5"/>';
    s += '<line x1="' + px0 + '" y1="' + Y(0).toFixed(1) + '" x2="' + px1 + '" y2="' + Y(0).toFixed(1) + '" stroke="var(--ink)" stroke-width="1.5"/>';
    if (o.dash) {
      const yd = Y(o.dash.y);
      s += '<line x1="' + px0 + '" y1="' + yd.toFixed(1) + '" x2="' + px1 + '" y2="' + yd.toFixed(1) + '" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="7 5"/>';
      s += '<line x1="' + (px1 - 28) + '" y1="14" x2="' + px1 + '" y2="14" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="7 5"/>';
      s += T(px1 - 34, 18, o.dash.label, 'fill="var(--muted)" text-anchor="end"');
    }
    let d = '';
    for (let k = 0; k < N; k++) {
      const xa = X(o.xs[k]).toFixed(1), xb = X(o.xs[k + 1]).toFixed(1), y = Y(o.vals[k]).toFixed(1);
      d += (k === 0 ? 'M' + xa + ' ' + y : ' L' + xa + ' ' + y) + ' L' + xb + ' ' + y;
    }
    s += '<path d="' + d + '" stroke="var(--e)" stroke-width="3" fill="none" stroke-linejoin="round"/>';
    for (let k = 0; k < N; k++) {
      const xm = (X(o.xs[k]) + X(o.xs[k + 1])) / 2, v = o.vals[k];
      let below = v < 0;
      if (o.dash) { const gap = Y(v) - Y(o.dash.y); if (gap > 0 && gap < 22) below = true; if (gap <= 0 && gap > -22) below = false; }
      s += T(xm, below ? Y(v) + 17 : Y(v) - 7, o.vl[k], 'fill="var(--ink)" font-weight="600" text-anchor="middle" stroke="var(--card)" stroke-width="4" paint-order="stroke" stroke-linejoin="round"');
    }
    for (let k = 0; k <= N; k++) s += T(X(o.xs[k]), py1 + 18, o.xt[k], 'fill="var(--muted)" text-anchor="middle"');
    s += T(px1, H - 8, o.xTitle, 'fill="var(--muted)" text-anchor="end"');
    if (o.mark) {
      const xm = X(o.mark.x);
      s += '<line x1="' + xm.toFixed(1) + '" y1="' + (py0 - 8) + '" x2="' + xm.toFixed(1) + '" y2="' + py1 + '" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 4"/>';
      s += T(xm, py0 - 14, o.mark.label, 'fill="var(--accent)" font-weight="600" text-anchor="middle"');
    }
    return s + '</svg>';
  }
  // staircase at one point. o: { ws, zf, T, unit, tEnd (in T), d, suf, yTitle, dash, label }
  function stair(o) {
    const ts = [];
    for (let k = 0; k < o.ws.length; k++) {
      const t = k + (k % 2 ? 1 - o.zf : o.zf);
      if (t > 1e-9 && t < o.tEnd - 1e-9 && !ts.some((u) => Math.abs(u - t) < 1e-9)) ts.push(t);
    }
    ts.sort((a, b) => a - b);
    const xs = [0].concat(ts, [o.tEnd]);
    const vals = [];
    for (let k = 0; k < xs.length - 1; k++) vals.push(tot(o.ws, o.zf, (xs[k] + xs[k + 1]) / 2));
    return plot({
      xs: xs, vals: vals, xt: xs.map((t) => g(t * o.T, 3)), vl: vals.map((v) => g(v, o.d) + o.suf),
      xTitle: 't (' + o.unit + ')', yTitle: o.yTitle, dash: o.dash, label: o.label
    });
  }
  // profile along the line at one time. o: { ws, t (in T), l, zUnit, d, suf, yTitle, label }
  function prof(o) {
    const kk = Math.floor(o.t), frac = o.t - kk, fwd = kk % 2 === 0, zf = fwd ? frac : 1 - frac;
    const vals = [tot(o.ws, zf / 2, o.t), tot(o.ws, (1 + zf) / 2, o.t)];
    return plot({
      xs: [0, zf * o.l, o.l], vals: vals, xt: ['0', g(zf * o.l, 2), g(o.l, 2)], vl: vals.map((v) => g(v, o.d) + o.suf),
      xTitle: 'z (' + o.zUnit + ')', yTitle: o.yTitle, label: o.label,
      mark: { x: zf * o.l, label: fwd ? 'front, moving to the load \u2192' : '\u2190 front, moving to the generator' }
    });
  }

  /* ------------------------------------------------------------------ the circuits used below */
  const EX = sim(12, 10, 50, 150, 6);      // procedure example, T = 1.5 us, l = 300 m
  const M2 = sim(50, 5, 50, 200, 6);       // midterm 2 P1, T = 4 us, l = 400 m
  const Y14 = sim(9.6, 30, 50, Infinity, 6); // 2014 P1, T = 5 us, l = 750 m
  const V1 = sim(12, 25, 75, 45, 8);       // variant 1, T = 1.5 us, l = 300 m
  const V2 = sim(24, 150, 50, 150, 6);     // variant 2, T = 3 us, l = 600 m
  const V3 = sim(10, 100, 50, 0, 8);       // variant 3, T = 2 ns, l = 0.4 m
  const V4 = sim(10, 25, 50, 150, 6);      // variant 4 (pulse), T = 2 us, l = 400 m
  const MK = sim(10, 200, 50, 25, 6);      // 2020 final P1, T = 10 us, l = 3000 m

  /* ------------------------------------------------------------------ small calculator */
  function mountCalc(el) {
    el.innerHTML =
      '<div class="lab">' +
      '<p class="muted" style="margin:0 0 10px">Type the circuit, read the setup numbers and the first six waves. Use it to check your own diagram after you have drawn it.</p>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>Source V<sub>g</sub> (V)</span><input type="number" id="bounce-vg" value="12" step="any"></label>' +
      '<label class="ctrl"><span>Source resistance R<sub>g</sub> (\u03A9)</span><input type="number" id="bounce-rg" value="10" step="any" min="0"></label>' +
      '<label class="ctrl"><span>Line Z<sub>0</sub> (\u03A9)</span><input type="number" id="bounce-z0" value="50" step="any" min="0"></label>' +
      '<label class="ctrl"><span>Load Z<sub>L</sub> (\u03A9)</span><input type="number" id="bounce-zl" value="150" step="any" min="0"></label>' +
      '<label class="ctrl"><span>One-way time T (your unit)</span><input type="number" id="bounce-t" value="1.5" step="any" min="0"></label>' +
      '</div>' +
      '<div class="btnrow" style="margin-top:12px"><span class="lbl">Load type</span>' +
      '<button type="button" class="btn small" id="bounce-m-r" aria-pressed="true">Resistor</button>' +
      '<button type="button" class="btn small" id="bounce-m-short" aria-pressed="false">Short circuit</button>' +
      '<button type="button" class="btn small" id="bounce-m-open" aria-pressed="false">Open circuit</button></div>' +
      '<div class="readout" id="bounce-out"></div>' +
      '<div class="tblwrap"><table class="sum" id="bounce-tbl"></table></div>' +
      '</div>';
    const q = (id) => el.querySelector('#' + id);
    let mode = 'r';
    function run() {
      const Vg = parseFloat(q('bounce-vg').value), Rg = parseFloat(q('bounce-rg').value), Z0 = parseFloat(q('bounce-z0').value);
      const T = parseFloat(q('bounce-t').value);
      const ZL = mode === 'short' ? 0 : (mode === 'open' ? Infinity : parseFloat(q('bounce-zl').value));
      q('bounce-zl').disabled = mode !== 'r';
      const out = q('bounce-out'), tbl = q('bounce-tbl');
      if (![Vg, Rg, Z0].every(isFinite) || isNaN(ZL) || Z0 <= 0 || Rg < 0 || ZL < 0) {
        out.innerHTML = '<div><b>Check the inputs</b><span>Z\u2080 must be positive, the others zero or more.</span></div>';
        tbl.innerHTML = '';
        return;
      }
      const w = sim(Vg, Rg, Z0, ZL, 6);
      const vInf = ZL === Infinity ? Vg : Vg * ZL / (Rg + ZL), iInf = ZL === Infinity ? 0 : Vg / (Rg + ZL);
      const cell = (b, v) => '<div><b>' + b + '</b><span>' + v + '</span></div>';
      out.innerHTML = cell('\u0393 at the load', g(w.gL, 4)) + cell('\u0393 at the generator', g(w.gg, 4)) +
        cell('First wave V\u2081\u207A', g(w.v[0], 4) + ' V') + cell('First wave I\u2081\u207A', g(w.i[0], 5) + ' A') +
        cell('Steady voltage', g(vInf, 4) + ' V') + cell('Steady current', g(iInf, 5) + ' A');
      let h = '<tr><th>Wave</th><th>Leaves</th><th>Heading to</th><th>Voltage (V)</th><th>Current (A)</th></tr>';
      for (let k = 0; k < 6; k++) {
        h += '<tr><td>' + wname('V', k) + '</td><td>' + (isFinite(T) ? 't = ' + g(k * T, 4) : k + 'T') + '</td><td>' + (k % 2 ? 'generator' : 'load') + '</td><td>' + g(w.v[k], 4) + '</td><td>' + g(w.i[k], 5) + '</td></tr>';
      }
      tbl.innerHTML = h;
    }
    ['bounce-vg', 'bounce-rg', 'bounce-z0', 'bounce-zl', 'bounce-t'].forEach((id) => q(id).addEventListener('input', run));
    [['bounce-m-r', 'r'], ['bounce-m-short', 'short'], ['bounce-m-open', 'open']].forEach((p) => {
      q(p[0]).addEventListener('click', function () {
        mode = p[1];
        ['bounce-m-r', 'bounce-m-short', 'bounce-m-open'].forEach((id) => q(id).setAttribute('aria-pressed', id === p[0] ? 'true' : 'false'));
        run();
      });
    });
    run();
  }

  /* ================================================================== content */
  EE370.register({
    id: 'bounce',
    title: 'Bounce diagrams',
    blurb: R`<p>A DC source is switched on at one end of a line and you keep track of the waves as they bounce between the load and the generator. The questions are always the same few: the two reflection coefficients, the first wave, then voltage or current either at one point as time passes or along the whole line at one instant. It is bookkeeping with no hard math, so these are points you can bank if the setup numbers and the current signs are right.</p>`,

    procedures: [
      {
        title: 'Set up (the same six lines every time)',
        steps: [
          {
            title: 'Draw the circuit and pick where z = 0 is',
            body: R`<p>Sketch the source $V_g$ with its resistance $R_g$, the line with $Z_0$, and the load $Z_L$. Put $z = 0$ at the generator and $z = l$ at the load, so a point "100 m down the line" is $z = 100$ m. Write every given number on the sketch with its unit before you compute anything. The running example in these recipes is $V_g = 12$ V, $R_g = 10\ \Omega$, $Z_0 = 50\ \Omega$, $Z_L = 150\ \Omega$, $l = 300$ m, $u_p = 2\times10^8$ m/s.</p>`,
            fig: circ({ Vg: '12 V', Rg: '10 Ω', Z0: '50 Ω', ZL: '150 Ω', zl: 'z = l = 300 m', mid: 'wave speed 2×10⁸ m/s', label: 'Source of 12 volts with 10 ohms, a 50 ohm line 300 meters long, and a 150 ohm load' })
          },
          {
            title: 'Reflection coefficient at each end',
            body: R`<p>Every time a wave hits an end of the line, a fraction $\Gamma$ of it turns around. The fraction depends only on what is connected at that end compared with $Z_0$. At the load you compare $Z_L$ with $Z_0$. At the generator you compare $R_g$ with $Z_0$, because a wave arriving there sees the source resistance. Both formulas have the same shape: what is at the end, minus $Z_0$, over the sum. A short gives $-1$, an open gives $+1$, a match gives $0$.</p>`,
            tex: [R`\Gamma_L=\frac{Z_L-Z_0}{Z_L+Z_0}=\frac{150-50}{150+50}=0.5`, R`\Gamma_g=\frac{R_g-Z_0}{R_g+Z_0}=\frac{10-50}{10+50}=-0.667`]
          },
          {
            title: 'The first wave',
            body: R`<p>At the instant the switch closes, the wave has not reached the load, so the generator cannot know what $Z_L$ is. All it sees is the line, which looks like a resistor $Z_0$. That makes a plain voltage divider between $R_g$ and $Z_0$. The current that goes with this wave is its voltage over $Z_0$. Notice that $Z_L$ does not appear here at all.</p>`,
            tex: [R`V_1^+=V_g\,\frac{Z_0}{R_g+Z_0}=12\cdot\frac{50}{60}=10\ \text{V}`, R`I_1^+=\frac{V_1^+}{Z_0}=\frac{10}{50}=0.2\ \text{A}`]
          },
          {
            title: 'One-way travel time T',
            body: R`<p>$T$ is how long a wave takes to cross the line once. Everything on the time axis is measured in units of $T$, so get it right and keep its unit. If the problem gives $\varepsilon_r$, the speed is $u_p = c/\sqrt{\varepsilon_r}$. Convert at the end: $10^{-6}$ s is a microsecond, $10^{-9}$ s is a nanosecond.</p>`,
            tex: R`T=\frac{l}{u_p}=\frac{300\ \text{m}}{2\times10^{8}\ \text{m/s}}=1.5\times10^{-6}\ \text{s}=1.5\ \mu\text{s}`
          },
          {
            title: 'Draw the zigzag and write a weight on every leg',
            body: R`<p>Draw $z$ across and time going down. The first wave leaves the generator at $t=0$ and reaches the load at $T$. There it is multiplied by $\Gamma_L$ and heads back, arriving at $2T$, where it is multiplied by $\Gamma_g$, and so on. Each leg's weight is the previous weight times the $\Gamma$ of the end it just bounced off. Write the number on the leg, with its sign. Orange legs travel to the load and blue legs travel back.</p>`,
            tex: R`V_1^+=10,\quad V_1^-=\Gamma_L V_1^+=5,\quad V_2^+=\Gamma_g V_1^-=-3.33,\quad V_2^-=\Gamma_L V_2^+=-1.67\ \ \text{(volts)}`,
            fig: zig({ legs: legLabels(EX.v, 'V', 2, 'V', 5), tl: tLabels(1.5, 'µs', 5), zR: 'z = 300 m', label: 'Bounce diagram for the example: weights 10, 5, minus 3.33, minus 1.67 and 1.11 volts on successive legs' })
          },
          {
            title: 'Write the steady state before you go on',
            body: R`<p>After many bounces the waves die out and the circuit is plain DC. At DC a lossless line is two wires, so the source, $R_g$ and $Z_L$ are simply in series. Compute the final voltage and current now. Every staircase you draw later has to settle toward these two numbers, so they are your built-in answer check.</p>`,
            tex: [R`V_\infty=V_g\,\frac{Z_L}{R_g+Z_L}=12\cdot\frac{150}{160}=11.25\ \text{V}`, R`I_\infty=\frac{V_g}{R_g+Z_L}=\frac{12}{160}=0.075\ \text{A}`]
          }
        ]
      },
      {
        title: 'Type A: voltage versus time at one point',
        steps: [
          {
            title: 'Draw a vertical line at that z',
            body: R`<p>The question names one place on the line and asks what a voltmeter there reads as time goes on. One place means one value of $z$, so draw a vertical line on the zigzag at that $z$. Here the point is $z = 100$ m on the 300 m line, one third of the way across. Every place this line crosses a leg is a moment when a new wave arrives at your point.</p>`,
            fig: zig({ legs: legLabels(EX.v, 'V', 2, 'V', 4), tl: tLabels(1.5, 'µs', 4), zR: 'z = 300 m', cutZ: { f: 1 / 3, label: 'voltmeter at z = 100 m', times: ['0.5 µs', '2.5 µs', '3.5 µs', '5.5 µs'] }, label: 'The example bounce diagram with a vertical line at z equals 100 meters crossing the legs at 0.5, 2.5, 3.5 and 5.5 microseconds' })
          },
          {
            title: 'Find the time of each crossing',
            body: R`<p>A leg going to the load leaves the generator at $0, 2T, 4T, \dots$ and needs $z/u_p$ to reach your point. A leg coming back leaves the load at $T, 3T, \dots$ and needs $(l-z)/u_p$. Here $z/u_p = 0.5\ \mu$s and $(l-z)/u_p = 1\ \mu$s. Write the crossing times next to the dots so you do not mix them up with the times at the ends.</p>`,
            tex: R`t = 0.5,\qquad 1.5+1=2.5,\qquad 3+0.5=3.5,\qquad 4.5+1=5.5\ \ (\mu\text{s})`
          },
          {
            title: 'Add the weights in the order they arrive',
            body: R`<p>The voltage at your point is the sum of every wave that has already passed it. Before the first crossing it is zero. At each crossing you add that leg's weight, sign included, and the total stays there until the next crossing. Keep a running sum so one slip does not hide.</p>`,
            tex: R`0\ \xrightarrow{+10}\ 10\ \xrightarrow{+5}\ 15\ \xrightarrow{-3.33}\ 11.67\ \xrightarrow{-1.67}\ 10\ \ \text{(volts)}`
          },
          {
            title: 'Draw the staircase',
            body: R`<p>Plot the running sum against time. The graph is flat between crossings and jumps straight up or down at each one. Label every level with its value and every jump with its time, because that is where the grader looks for points.</p>`,
            fig: stair({ ws: EX.v, zf: 1 / 3, T: 1.5, unit: 'µs', tEnd: 6.5 / 1.5, d: 2, suf: ' V', yTitle: 'V at z = 100 m', dash: { y: 11.25, label: 'steady state 11.25 V' }, label: 'Staircase of voltage at 100 meters: 0, then 10 volts at 0.5 microseconds, 15 at 2.5, 11.67 at 3.5 and 10 at 5.5' })
          },
          {
            title: 'Check it against the steady state',
            body: R`<p>The levels should wander around $V_\infty = 11.25$ V and settle toward it. Here they go 10, 15, 11.67, 10, which sit on both sides of 11.25. The size of each jump can never grow as you go down the diagram, since every bounce multiplies by a number of size at most one. The jumps stay the same size only at an open or a short. If a later jump is bigger than an earlier one, a weight is wrong.</p>`
          }
        ]
      },
      {
        title: 'Type B: voltage along the line at one instant',
        steps: [
          {
            title: 'Draw a horizontal line at that time',
            body: R`<p>Now the question freezes time and asks for the voltage at every $z$. One instant means one value of $t$, so draw a horizontal line on the zigzag. In the example take $t = 3.75\ \mu$s. Divide by $T$ first: $3.75/1.5 = 2.5$, so the line sits halfway between $2T$ and $3T$.</p>`,
            fig: zig({ legs: legLabels(EX.v, 'V', 2, 'V', 4), tl: tLabels(1.5, 'µs', 4), zR: 'z = 300 m', cutT: { t: 2.5, label: 't = 3.75 µs', front: 'front at z = 150 m' }, label: 'The example bounce diagram with a horizontal line at 2.5 T cutting the third leg at z equals 150 meters' })
          },
          {
            title: 'Find the wavefront',
            body: R`<p>The horizontal line cuts exactly one leg. That leg is the wave still in flight, and the cut is where its front is right now. Here it is the third leg, which left the generator at $2T = 3\ \mu$s and has been traveling for $0.75\ \mu$s. For a leg heading back from the load, measure the distance from the load end instead: $z = l - u_p\,(t - t_\text{launch})$.</p>`,
            tex: R`z_\text{front}=u_p\,(t-2T)=(2\times10^{8})(0.75\times10^{-6})=150\ \text{m}`
          },
          {
            title: 'Finished legs count everywhere',
            body: R`<p>Every leg that lies completely above your horizontal line has already swept the whole line. Its weight is present at every $z$. In the example the first two legs are finished, so every point on the line has at least $10 + 5 = 15$ V.</p>`,
            tex: R`V_1^+ + V_1^- = 10+5 = 15\ \text{V}\quad\text{at every } z`
          },
          {
            title: 'The side the front has passed gets one more term',
            body: R`<p>The leg in flight has only covered part of the line. Add its weight on the side it has already swept and leave the other side alone. A front moving to the load has swept the generator side. A front moving back has swept the load side. Here the third leg is moving to the load, so $0$ to $150$ m gets the extra $-3.33$ V.</p>`,
            tex: [R`0\le z<150\ \text{m}:\quad 15-3.33=11.67\ \text{V}`, R`150<z\le300\ \text{m}:\quad 15\ \text{V}`]
          },
          {
            title: 'Sketch it and mark the front',
            body: R`<p>The picture is two flat levels with a vertical jump at the front. Label both levels, the position of the jump, and which way the front is moving. If the question asks for two different times, redo the horizontal line for each. Do not try to reuse one sketch.</p>`,
            fig: prof({ ws: EX.v, t: 2.5, l: 300, zUnit: 'm', d: 2, suf: ' V', yTitle: 'V along the line at t = 3.75 µs', label: 'Voltage along the line at 3.75 microseconds: 11.67 volts from 0 to 150 meters and 15 volts from 150 to 300 meters' })
          }
        ]
      },
      {
        title: 'Current: the same diagram with two changes',
        steps: [
          {
            title: 'Divide every voltage weight by Z0',
            body: R`<p>Each traveling wave carries a current equal to its voltage over $Z_0$. So you do not need a new diagram. Copy the zigzag and divide each weight by $Z_0$. In the example the first leg is $10/50 = 0.2$ A.</p>`,
            tex: R`|I| = \frac{|V|}{Z_0}:\qquad \frac{10}{50}=0.2,\quad \frac{5}{50}=0.1,\quad \frac{3.33}{50}=0.0667,\quad \frac{1.67}{50}=0.0333\ \ \text{(A)}`
          },
          {
            title: 'Flip the sign of every wave heading back to the generator',
            body: R`<p>Current is counted positive when it flows toward the load. A wave traveling toward the generator pushes current the other way, so its current gets an extra minus sign. Waves going to the load (orange legs) keep the sign of their voltage. Waves coming back (blue legs) get the opposite sign. This one rule is where most of the lost points on these problems come from.</p>`,
            tex: [R`I^+=+\frac{V^+}{Z_0},\qquad I^-=-\frac{V^-}{Z_0}`, R`I_1^+=0.2,\quad I_1^-=-0.1,\quad I_2^+=-0.0667,\quad I_2^-=+0.0333\ \ \text{(A)}`]
          },
          {
            title: 'Read it exactly like the voltage',
            body: R`<p>Type A and type B work the same way with the current weights. At $t = 3.75\ \mu$s the first two legs are finished, giving $0.2 - 0.1 = 0.1$ A everywhere. The third leg has swept $0$ to $150$ m and adds $-0.0667$ A there.</p>`,
            tex: [R`0\le z<150\ \text{m}:\quad 0.2-0.1-0.0667=0.0333\ \text{A}`, R`150<z\le300\ \text{m}:\quad 0.2-0.1=0.1\ \text{A}`],
            fig: prof({ ws: EX.i, t: 2.5, l: 300, zUnit: 'm', d: 4, suf: ' A', yTitle: 'I along the line at t = 3.75 µs', label: 'Current along the line at 3.75 microseconds: 0.0333 amps from 0 to 150 meters and 0.1 amps from 150 to 300 meters' })
          },
          {
            title: 'Two fast checks at the ends',
            body: R`<p>At the load, the total voltage over the total current must equal $Z_L$ at every instant after the first wave arrives. Here $15\ \text{V}/0.1\ \text{A} = 150\ \Omega$, which matches. At the generator, the line voltage must equal $V_g$ minus the drop across $R_g$: $12 - (0.0333)(10) = 11.67$ V, which matches the voltage found in type B. If either check fails, a current sign is wrong. Last, the currents should settle toward $I_\infty = 0.075$ A.</p>`,
            tex: [R`\frac{V(l,t)}{I(l,t)}=Z_L`, R`V(0,t)=V_g-R_g\,I(0,t)`]
          }
        ]
      }
    ],

    traps: [
      R`<b>Time units.</b> $T = l/u_p$ comes out in seconds. $10^{-6}$ s is a microsecond, $10^{-9}$ s is a nanosecond, $10^{-12}$ s is a picosecond. Write the power of ten, then convert, and say the unit on every time label.`,
      R`<b>Sign of the returning current.</b> Every wave heading back to the generator has $I^- = -V^-/Z_0$. Check it at the load: total $V$ over total $I$ must equal $Z_L$.`,
      R`<b>Using $Z_L$ in the first wave.</b> $V_1^+ = V_g Z_0/(R_g+Z_0)$. The load does not appear. $Z_L$ only shows up in $\Gamma_L$ and in the steady state.`,
      R`<b>Forgetting the leg in flight on a type B sketch.</b> The side the front has already passed has one more term than the other side. For a front moving to the load that is the generator side. For a front moving back it is the load side.`,
      R`<b>Reading the wrong arrival times.</b> $T, 2T, 3T$ are arrival times at the two ends only. At a point in between, a forward leg arrives $z/u_p$ after it leaves the generator and a returning leg arrives $(l-z)/u_p$ after it leaves the load.`,
      R`<b>A later bump that is bigger than an earlier one.</b> Each bounce multiplies by a $\Gamma$ with size at most 1, so the weights can never grow. They stay the same size only at an open or a short. If they grow, you multiplied by the wrong $\Gamma$ or dropped a sign.`,
      R`<b>Stopping before the last part.</b> The final part usually asks for the value after a long time. It is one line: $V_\infty = V_g Z_L/(R_g+Z_L)$, $I_\infty = V_g/(R_g+Z_L)$. Write it even if you are short on time.`,
      R`<b>Mixing up $\Gamma_g$ and $\Gamma_L$.</b> Legs that bounce at the right wall get $\Gamma_L$. Legs that bounce at the left wall get $\Gamma_g$. The pattern is $1,\ \Gamma_L,\ \Gamma_L\Gamma_g,\ \Gamma_L^2\Gamma_g,\ \Gamma_L^2\Gamma_g^2$.`
    ],

    sheet: [
      { label: 'Reflection coefficients', tex: R`\Gamma_L=\frac{Z_L-Z_0}{Z_L+Z_0},\qquad \Gamma_g=\frac{R_g-Z_0}{R_g+Z_0}`, note: 'short: −1, open: +1, matched: 0' },
      { label: 'First wave', tex: R`V_1^+=V_g\,\frac{Z_0}{R_g+Z_0},\qquad I_1^+=\frac{V_1^+}{Z_0}`, note: 'divider uses Z0, never ZL' },
      { label: 'One-way time', tex: R`T=\frac{l}{u_p},\qquad u_p=\frac{c}{\sqrt{\varepsilon_r}}`, note: 'µs = 1e-6 s, ns = 1e-9 s' },
      { label: 'Leg weights', tex: R`V_1^+,\ \ \Gamma_L V_1^+,\ \ \Gamma_L\Gamma_g V_1^+,\ \ \Gamma_L^2\Gamma_g V_1^+,\ \ \Gamma_L^2\Gamma_g^2 V_1^+,\dots`, note: 'multiply by the Γ of the wall just hit' },
      { label: 'Current of each wave', tex: R`I^+=+\frac{V^+}{Z_0},\qquad I^-=-\frac{V^-}{Z_0}`, note: 'flip the sign of every wave going back to the generator' },
      { label: 'Steady state', tex: R`V_\infty=V_g\,\frac{Z_L}{R_g+Z_L},\qquad I_\infty=\frac{V_g}{R_g+Z_L}`, note: 'every staircase settles here' },
      { label: 'Where the front is', tex: R`z=u_p\,(t-2nT)\ \ \text{going out},\qquad z=l-u_p\,\big(t-(2n+1)T\big)\ \ \text{coming back}`, note: 'the side already swept gets the extra term' },
      { label: 'Jump at an end', tex: R`\text{load: } V^+(1+\Gamma_L),\qquad \text{generator: } V^-(1+\Gamma_g)`, note: 'incident and reflected arrive together at an end' },
      { label: 'End checks', tex: R`\frac{V(l,t)}{I(l,t)}=Z_L,\qquad V(0,t)=V_g-R_g\,I(0,t)`, note: 'catches a wrong current sign in seconds' },
      { label: 'Rectangular pulse', tex: R`V_\text{pulse}(t)=V_\text{step}(t)-V_\text{step}(t-\tau)`, note: 'τ = pulse width; do one step, shift, subtract' }
    ],

    lookup: [
      { label: 'Bounce Diagrams (animated lesson)', url: '../bounce-diagrams/' },
      { label: 'Midterm 2 Playbook (the professor\'s bounce procedure)', url: '../midterm-2-playbook/' },
      { label: 'Midterm 2 Sample Problems (2014 P1 walkthrough)', url: '../midterm-2-sample-problems/' }
    ],

    tools: [
      { id: 'bounce-calc', title: 'Bounce calculator', mount: mountCalc }
    ],

    problems: [
      /* ---------------------------------------------------------------- Midterm 2 P1 */
      {
        id: 'bounce-mt2p1',
        kind: 'homework',
        source: 'Midterm 2 P1 (reconstructed)',
        title: 'The midterm 2 bounce problem again',
        minutes: 15,
        priority: 'core',
        statement: R`<p>The givens below are rebuilt from the answers the professor went over in class in Week 12, so the exact wording on your exam may have been different. The numbers reproduce every one of his answers.</p>
<p>A $50$ V DC source with internal resistance $R_g = 5\ \Omega$ is switched onto a lossless $50\ \Omega$ line at $t = 0$. The line is $400$ m long, waves travel on it at $1\times10^{8}$ m/s, and it ends in a $200\ \Omega$ load.</p>
<ol type="a"><li>Find $\Gamma_L$, $\Gamma_g$ and the first voltage wave $V_1^+$.</li><li>Sketch the voltage at $z = 100$ m for $0 \le t \le 10\ \mu$s, with values.</li><li>Sketch the current along the whole line at $t = 5\ \mu$s, with values.</li><li>Find the voltage and current on the line after a long time.</li></ol>`,
        fig: circ({ Vg: '50 V', Rg: '5 Ω', Z0: '50 Ω', ZL: '200 Ω', zl: 'z = 400 m', mid: 'wave speed 1×10⁸ m/s', label: 'Source of 50 volts with 5 ohms, a 50 ohm line 400 meters long, and a 200 ohm load' }),
        steps: [
          {
            title: 'Reflection coefficients',
            body: R`<p>Start with the two numbers that never change during the problem. At the load compare $200\ \Omega$ with $Z_0 = 50\ \Omega$. At the generator compare $R_g = 5\ \Omega$ with $Z_0$. The generator resistance is much smaller than $Z_0$, so $\Gamma_g$ is negative and close to $-1$. That tells you early that waves returning to the generator will flip sign.</p>`,
            tex: [R`\Gamma_L=\frac{200-50}{200+50}=0.6`, R`\Gamma_g=\frac{5-50}{5+50}=-0.818`]
          },
          {
            title: 'First wave and travel time',
            body: R`<p>At $t=0$ the source sees only $Z_0$, so the first wave is a voltage divider between $R_g$ and $Z_0$. Its current is that voltage over $Z_0$. The one-way time is length over speed. Keep four digits on $V_1^+$ because everything else is built from it.</p>`,
            tex: [R`V_1^+=50\cdot\frac{50}{5+50}=45.45\ \text{V},\qquad I_1^+=\frac{45.45}{50}=0.909\ \text{A}`, R`T=\frac{400}{1\times10^{8}}=4\times10^{-6}\ \text{s}=4\ \mu\text{s}`]
          },
          {
            title: 'Zigzag with weights',
            body: R`<p>Multiply down the diagram. The first leg is $V_1^+$. At the load it picks up $\Gamma_L = 0.6$. Back at the generator it picks up $\Gamma_g = -0.818$, which makes the third leg negative. The fourth leg is the third times $0.6$ again. Three or four legs are enough for the time window in this problem.</p>`,
            tex: R`V_1^+=45.45,\quad V_1^-=27.27,\quad V_2^+=-22.31,\quad V_2^-=-13.39\ \ \text{(volts)}`,
            fig: zig({ legs: legLabels(M2.v, 'V', 2, 'V', 4), tl: tLabels(4, 'µs', 4), zR: 'z = 400 m', label: 'Bounce diagram with weights 45.45, 27.27, minus 22.31 and minus 13.39 volts' })
          },
          {
            title: '(b) When does each wave reach z = 100 m?',
            body: R`<p>Draw the vertical line at $z = 100$ m. A forward wave needs $100/10^{8} = 1\ \mu$s to get there from the generator. A returning wave needs $300/10^{8} = 3\ \mu$s to get there from the load. So the first leg arrives at $1\ \mu$s, the second at $4 + 3 = 7\ \mu$s, the third at $8 + 1 = 9\ \mu$s. The fourth would arrive at $12 + 3 = 15\ \mu$s, which is outside the window.</p>`,
            fig: zig({ legs: legLabels(M2.v, 'V', 2, 'V', 4), tl: tLabels(4, 'µs', 4), zR: 'z = 400 m', cutZ: { f: 0.25, label: 'voltmeter at z = 100 m', times: ['1 µs', '7 µs', '9 µs', '15 µs'] }, label: 'Bounce diagram with a vertical line at 100 meters, crossing the legs at 1, 7, 9 and 15 microseconds' })
          },
          {
            title: '(b) Add them up and draw the staircase',
            body: R`<p>Before $1\ \mu$s nothing has arrived, so the voltage is zero. Then add each weight at its arrival time. The level after $9\ \mu$s holds until $15\ \mu$s, so it runs to the end of the $10\ \mu$s window.</p>`,
            tex: R`0\ \xrightarrow{1\,\mu\text{s}}\ 45.45\ \xrightarrow{7\,\mu\text{s}}\ 45.45+27.27=72.73\ \xrightarrow{9\,\mu\text{s}}\ 72.73-22.31=50.41\ \ \text{(volts)}`,
            fig: stair({ ws: M2.v, zf: 0.25, T: 4, unit: 'µs', tEnd: 2.5, d: 2, suf: ' V', yTitle: 'V at z = 100 m', dash: { y: 48.78, label: 'steady state 48.78 V' }, label: 'Staircase at 100 meters: 0, then 45.45 volts at 1 microsecond, 72.73 at 7 and 50.41 at 9' })
          },
          {
            title: '(c) Freeze time at 5 µs and find the front',
            body: R`<p>$5\ \mu$s is $1.25\,T$, so the horizontal line cuts the second leg. That leg left the load at $T = 4\ \mu$s and is heading back to the generator. In the $1\ \mu$s since then it has covered $100$ m, measured from the load end. So the front is at $z = 400 - 100 = 300$ m and the stretch it has swept is $300$ to $400$ m.</p>`,
            tex: R`z_\text{front}=l-u_p\,(t-T)=400-(1\times10^{8})(1\times10^{-6})=300\ \text{m}`,
            fig: zig({ legs: legLabels(M2.v, 'V', 2, 'V', 3), tl: tLabels(4, 'µs', 3), zR: 'z = 400 m', cutT: { t: 1.25, label: 't = 5 µs', front: 'front at z = 300 m' }, label: 'Bounce diagram with a horizontal line at 5 microseconds cutting the second leg at z equals 300 meters' })
          },
          {
            title: '(c) Current on each side of the front',
            body: R`<p>The first leg is finished, so its current $0.909$ A is present everywhere. The second leg is a returning wave, so its current is minus its voltage over $Z_0$: $-27.27/50 = -0.545$ A. It only exists where the front has been, which is the load side. So the load side has both terms and the generator side has only the first.</p>`,
            tex: [R`0\le z<300\ \text{m}:\quad I=0.909\ \text{A}`, R`300<z\le400\ \text{m}:\quad I=0.909-0.545=0.364\ \text{A}`],
            fig: prof({ ws: M2.i, t: 1.25, l: 400, zUnit: 'm', d: 3, suf: ' A', yTitle: 'I along the line at t = 5 µs', label: 'Current along the line at 5 microseconds: 0.909 amps from 0 to 300 meters and 0.364 amps from 300 to 400 meters' })
          },
          {
            title: '(d) Steady state',
            body: R`<p>After a long time the line is two wires and the circuit is the source in series with $R_g$ and $Z_L$. The voltage on the line is the divider between $5\ \Omega$ and $200\ \Omega$. The current is the source over the total resistance. Both are the same at every $z$.</p>`,
            tex: [R`V_\infty=50\cdot\frac{200}{5+200}=48.78\ \text{V}`, R`I_\infty=\frac{50}{205}=0.244\ \text{A}`]
          },
          {
            title: 'Sanity check',
            body: R`<p>Three quick looks. The staircase levels 45.45, 72.73, 50.41 sit on both sides of 48.78 and are closing in, which is what a settling line does. The weights shrink in size: 45.45, 27.27, 22.31, 13.39. At the load side of the $5\ \mu$s sketch the voltage is $45.45 + 27.27 = 72.73$ V and the current is $0.364$ A, and $72.73/0.364 = 200\ \Omega = Z_L$. All three agree, so the signs are right.</p>`
          }
        ],
        answers: [
          { label: R`(a) $\Gamma_L$, $\Gamma_g$, $V_1^+$`, value: R`$0.6$, $-0.818$, $45.45$ V` },
          { label: R`(b) $V$ at $z=100$ m`, value: R`$0$ until $1\ \mu$s, $45.45$ V until $7\ \mu$s, $72.73$ V until $9\ \mu$s, then $50.41$ V` },
          { label: R`(c) $I(z)$ at $5\ \mu$s`, value: R`$0.909$ A for $0$ to $300$ m, $0.364$ A for $300$ to $400$ m` },
          { label: R`(d) steady state`, value: R`$48.78$ V and $0.244$ A` }
        ]
      },

      /* ---------------------------------------------------------------- 2014 Midterm 1 P1 */
      {
        id: 'bounce-2014p1',
        kind: 'homework',
        source: '2014 Midterm 1 P1',
        title: 'Work backward from a measured waveform',
        minutes: 15,
        priority: 'core',
        statement: R`<p>A step voltage is applied to a lossless line with $Z_0 = 50\ \Omega$ and $\varepsilon_r = 4$. The far end is an open circuit. A scope at the sending end records the waveform in the figure: $6$ V from $t=0$ to $10\ \mu$s, $10.5$ V from $10$ to $20\ \mu$s, and $9.375$ V after $20\ \mu$s.</p>
<ol type="a"><li>Find the generator voltage $V_g$, the generator resistance $R_g$, and the length of the line.</li><li>Draw the bounce diagrams for voltage and for current from $t=0$ to $t=4T$.</li></ol>`,
        fig: plot({ xs: [0, 10, 20, 25], vals: [6, 10.5, 9.375], xt: ['0', '10', '20', '25'], vl: ['6 V', '10.5 V', '9.375 V'], xTitle: 't (µs)', yTitle: 'Measured voltage at the sending end', label: 'Sending end voltage: 6 volts until 10 microseconds, 10.5 volts until 20 microseconds, then 9.375 volts' }),
        steps: [
          {
            title: 'Read two facts off the plot',
            body: R`<p>This problem runs the usual recipe in reverse. At the sending end, right after the switch closes, only the first wave exists, so the first level is $V_1^+ = 6$ V. Nothing changes there until that wave has gone to the load and come back, which takes $2T$. The first jump is at $10\ \mu$s, so $2T = 10\ \mu$s.</p>`,
            tex: R`V_1^+=6\ \text{V},\qquad 2T=10\ \mu\text{s}\ \Rightarrow\ T=5\ \mu\text{s}`
          },
          {
            title: 'Speed, then length',
            body: R`<p>The line is filled with a material of $\varepsilon_r = 4$, which slows the wave by $\sqrt{4} = 2$. Length is speed times the one-way time. Use $T$ here, since $10\ \mu$s is the round trip.</p>`,
            tex: [R`u_p=\frac{c}{\sqrt{\varepsilon_r}}=\frac{3\times10^{8}}{2}=1.5\times10^{8}\ \text{m/s}`, R`l=u_p\,T=(1.5\times10^{8})(5\times10^{-6})=750\ \text{m}`]
          },
          {
            title: 'The open end gives Γ_L for free',
            body: R`<p>An open circuit is $Z_L \to \infty$, and the reflection formula then goes to $+1$. The whole wave comes back with the same sign. So the returning wave is also $6$ V.</p>`,
            tex: R`\Gamma_L=+1,\qquad V_1^-=\Gamma_L V_1^+=6\ \text{V}`
          },
          {
            title: 'Use the second level to get Γ_g',
            body: R`<p>At $t = 2T$ the returning $6$ V reaches the sending end and, in the same instant, bounces off the generator as $\Gamma_g \cdot 6$. The scope sees all three waves added. Set that sum equal to the measured $10.5$ V and solve for $\Gamma_g$.</p>`,
            tex: [R`V_1^+ + V_1^- + \Gamma_g V_1^- = 6+6+6\,\Gamma_g = 10.5`, R`\Gamma_g=\frac{10.5-12}{6}=-0.25`]
          },
          {
            title: 'Turn Γ_g into R_g',
            body: R`<p>Solve the reflection formula for the resistance. Rearranging $\Gamma_g = (R_g - Z_0)/(R_g + Z_0)$ gives the line below. A negative $\Gamma_g$ must give an $R_g$ smaller than $Z_0$, and $30\ \Omega$ is.</p>`,
            tex: R`R_g=Z_0\,\frac{1+\Gamma_g}{1-\Gamma_g}=50\cdot\frac{0.75}{1.25}=30\ \Omega`
          },
          {
            title: 'Turn V1+ into V_g',
            body: R`<p>The first wave came from the divider between $R_g$ and $Z_0$. You know the output of the divider and both resistances, so solve for the source.</p>`,
            tex: R`V_1^+=V_g\,\frac{Z_0}{R_g+Z_0}\ \Rightarrow\ V_g=6\cdot\frac{30+50}{50}=9.6\ \text{V}`
          },
          {
            title: '(b) Voltage bounce diagram',
            body: R`<p>Four legs fit between $0$ and $4T = 20\ \mu$s. Multiply by $\Gamma_L = 1$ at the load and by $\Gamma_g = -0.25$ at the generator. The first two legs are $6$ V each, the next two are $-1.5$ V each.</p>`,
            tex: R`V_1^+=6,\quad V_1^-=6,\quad V_2^+=-1.5,\quad V_2^-=-1.5\ \ \text{(volts)}`,
            fig: zig({ legs: legLabels(Y14.v, 'V', 2, 'V', 4), tl: tLabels(5, 'µs', 4), zR: 'z = 750 m', label: 'Voltage bounce diagram with weights 6, 6, minus 1.5 and minus 1.5 volts' })
          },
          {
            title: '(b) Current bounce diagram',
            body: R`<p>Divide each voltage by $50\ \Omega$ and flip the sign of the legs that head back to the generator. The first leg is $+0.12$ A. The second is a returning wave of $+6$ V, so its current is $-0.12$ A. The third is a forward wave of $-1.5$ V, so $-0.03$ A. The fourth is a returning wave of $-1.5$ V, so $+0.03$ A.</p>`,
            tex: R`I_1^+=0.12,\quad I_1^-=-0.12,\quad I_2^+=-0.03,\quad I_2^-=+0.03\ \ \text{(A)}`,
            fig: zig({ legs: legLabels(Y14.i, 'I', 3, 'A', 4), tl: tLabels(5, 'µs', 4), zR: 'z = 750 m', label: 'Current bounce diagram with weights 0.12, minus 0.12, minus 0.03 and plus 0.03 amps' })
          },
          {
            title: 'Sanity check against the third level',
            body: R`<p>You have not used the $9.375$ V level yet, so it is a free test. At $4T = 20\ \mu$s the leg of $-1.5$ V arrives at the sending end and bounces as $(-0.25)(-1.5) = +0.375$ V. That gives $10.5 - 1.5 + 0.375 = 9.375$ V, exactly the plot. Also, at an open end the current must be zero at all times, and $0.12 - 0.12 = 0$. The final voltage on an open line is the full source, $9.6$ V, and the levels $6$, $10.5$, $9.375$ are closing in on it.</p>`,
            tex: R`10.5+(-1.5)+(-0.25)(-1.5)=9.375\ \text{V}`
          }
        ],
        answers: [
          { label: R`(a) $V_g$, $R_g$, $l$`, value: R`$9.6$ V, $30\ \Omega$, $750$ m` },
          { label: R`(b) voltage legs`, value: R`$6$, $6$, $-1.5$, $-1.5$ V, with $\Gamma_L = 1$ and $\Gamma_g = -0.25$` },
          { label: R`(b) current legs`, value: R`$0.12$, $-0.12$, $-0.03$, $+0.03$ A` }
        ]
      },

      /* ---------------------------------------------------------------- variant 1 */
      {
        id: 'bounce-v1',
        kind: 'variant',
        source: 'Like Midterm 2 P1, both Γ negative',
        title: 'Two negative reflections, two voltmeters',
        minutes: 14,
        priority: 'core',
        statement: R`<p>A $12$ V DC source with $R_g = 25\ \Omega$ is switched onto a lossless $75\ \Omega$ line at $t=0$. The line is $300$ m long with $u_p = 2\times10^{8}$ m/s and ends in a $45\ \Omega$ load.</p>
<ol type="a"><li>Find $\Gamma_L$, $\Gamma_g$, $V_1^+$ and $T$.</li><li>Sketch the voltage at the load for $0 \le t \le 9\ \mu$s.</li><li>Sketch the voltage at the middle of the line for $0 \le t \le 6\ \mu$s.</li><li>Find the voltage and current after a long time.</li></ol>`,
        fig: circ({ Vg: '12 V', Rg: '25 Ω', Z0: '75 Ω', ZL: '45 Ω', zl: 'z = 300 m', mid: 'wave speed 2×10⁸ m/s', label: 'Source of 12 volts with 25 ohms, a 75 ohm line 300 meters long, and a 45 ohm load' }),
        steps: [
          {
            title: 'Setup numbers',
            body: R`<p>Both the load and the generator resistance are smaller than $Z_0 = 75\ \Omega$, so both reflection coefficients come out negative. Do not let that worry you. The recipe does not change, you only carry the signs. The first wave is the divider between $25\ \Omega$ and $75\ \Omega$.</p>`,
            tex: [R`\Gamma_L=\frac{45-75}{45+75}=-0.25,\qquad \Gamma_g=\frac{25-75}{25+75}=-0.5`, R`V_1^+=12\cdot\frac{75}{25+75}=9\ \text{V},\qquad T=\frac{300}{2\times10^{8}}=1.5\ \mu\text{s}`]
          },
          {
            title: 'Weights on the zigzag',
            body: R`<p>Multiply by $-0.25$ at the load and by $-0.5$ at the generator. A leg that returns from the load has the opposite sign of the leg that went in. Then the generator flips it again. So the signs go plus, minus, plus, minus. You need six legs to cover $9\ \mu$s, which is $6T$.</p>`,
            tex: R`9,\quad -2.25,\quad 1.125,\quad -0.2813,\quad 0.1406,\quad -0.0352\ \ \text{(volts)}`,
            fig: zig({ legs: legLabels(V1.v, 'V', 3, 'V', 6), tl: tLabels(1.5, 'µs', 6), zR: 'z = 300 m', label: 'Bounce diagram with weights 9, minus 2.25, 1.125, minus 0.281, 0.141 and minus 0.035 volts' })
          },
          {
            title: '(b) At the load, two legs arrive together',
            body: R`<p>The load sits on the right wall of the diagram, where an incoming leg and its reflection touch at the same instant. So the voltage there jumps only at $T, 3T, 5T$, and each jump is the incoming weight plus the reflected weight. A handy form is incoming times $(1+\Gamma_L)$, here incoming times $0.75$.</p>`,
            tex: [R`t=T=1.5\ \mu\text{s}:\quad 9-2.25=6.75\ \text{V}`, R`t=3T=4.5\ \mu\text{s}:\quad 6.75+1.125-0.2813=7.594\ \text{V}`, R`t=5T=7.5\ \mu\text{s}:\quad 7.594+0.1406-0.0352=7.699\ \text{V}`]
          },
          {
            title: '(b) Staircase at the load',
            body: R`<p>Zero until the first wave gets there at $1.5\ \mu$s, then three rising steps. The last level holds from $7.5\ \mu$s to the end of the window at $9\ \mu$s. The steps get small fast because each round trip multiplies by $\Gamma_L\Gamma_g = 0.125$.</p>`,
            fig: stair({ ws: V1.v, zf: 1, T: 1.5, unit: 'µs', tEnd: 6, d: 3, suf: ' V', yTitle: 'V at the load', label: 'Staircase at the load: 0, then 6.75 volts at 1.5 microseconds, 7.594 at 4.5 and 7.699 at 7.5' })
          },
          {
            title: '(c) Crossing times at the midpoint',
            body: R`<p>The midpoint is $150$ m from either end, so every leg needs $150/(2\times10^{8}) = 0.75\ \mu$s to reach it from wherever it started. The legs start at $0, 1.5, 3, 4.5\ \mu$s, so they cross the middle at $0.75, 2.25, 3.75, 5.25\ \mu$s. At the middle the legs arrive one at a time, unlike at the load.</p>`,
            fig: zig({ legs: legLabels(V1.v, 'V', 3, 'V', 4), tl: tLabels(1.5, 'µs', 4), zR: 'z = 300 m', cutZ: { f: 0.5, label: 'voltmeter at z = 150 m', times: ['0.75 µs', '2.25 µs', '3.75 µs', '5.25 µs'] }, label: 'Bounce diagram with a vertical line at the midpoint, crossing the legs at 0.75, 2.25, 3.75 and 5.25 microseconds' })
          },
          {
            title: '(c) Staircase at the midpoint',
            body: R`<p>Add one weight per crossing. The voltage goes up to $9$ V, drops when the first reflection passes, rises a little with the third leg, and drops a little with the fourth. The level after $5.25\ \mu$s holds to the end of the $6\ \mu$s window.</p>`,
            tex: R`0\ \to\ 9\ \to\ 9-2.25=6.75\ \to\ 6.75+1.125=7.875\ \to\ 7.875-0.2813=7.594\ \ \text{(volts)}`,
            fig: stair({ ws: V1.v, zf: 0.5, T: 1.5, unit: 'µs', tEnd: 4, d: 3, suf: ' V', yTitle: 'V at the midpoint, z = 150 m', label: 'Staircase at the midpoint: 0, then 9 volts at 0.75 microseconds, 6.75 at 2.25, 7.875 at 3.75 and 7.594 at 5.25' })
          },
          {
            title: '(d) Steady state',
            body: R`<p>At DC the source, $25\ \Omega$ and $45\ \Omega$ are in series. The line voltage is the share across the load and the current is the source over the total.</p>`,
            tex: [R`V_\infty=12\cdot\frac{45}{25+45}=7.714\ \text{V}`, R`I_\infty=\frac{12}{70}=0.1714\ \text{A}`]
          },
          {
            title: 'Sanity check',
            body: R`<p>The load levels 6.75, 7.594, 7.699 climb toward 7.714 and never pass it. The midpoint levels 9, 6.75, 7.875, 7.594 swing above and below 7.714 with smaller swings each time. Both behaviors are consistent with the same final value, so the weights and signs are right. If your load staircase had gone above 7.714 you would know a sign slipped.</p>`
          }
        ],
        answers: [
          { label: R`(a) setup`, value: R`$\Gamma_L=-0.25$, $\Gamma_g=-0.5$, $V_1^+=9$ V, $T=1.5\ \mu$s` },
          { label: R`(b) $V$ at the load`, value: R`$0$ until $1.5\ \mu$s, $6.75$ V until $4.5\ \mu$s, $7.594$ V until $7.5\ \mu$s, then $7.699$ V` },
          { label: R`(c) $V$ at the midpoint`, value: R`$0$, then $9$ V at $0.75\ \mu$s, $6.75$ V at $2.25\ \mu$s, $7.875$ V at $3.75\ \mu$s, $7.594$ V at $5.25\ \mu$s` },
          { label: R`(d) steady state`, value: R`$7.714$ V and $0.1714$ A` }
        ]
      },

      /* ---------------------------------------------------------------- variant 2 */
      {
        id: 'bounce-v2',
        kind: 'variant',
        source: 'Like Midterm 2 P1(c)',
        title: 'Current along the line at two instants',
        minutes: 12,
        priority: 'core',
        statement: R`<p>A $24$ V DC source with $R_g = 150\ \Omega$ is switched onto a lossless $50\ \Omega$ line at $t=0$. The line is $600$ m long with $u_p = 2\times10^{8}$ m/s and ends in a $150\ \Omega$ load.</p>
<ol type="a"><li>Find $\Gamma_L$, $\Gamma_g$, $V_1^+$, $I_1^+$ and $T$.</li><li>Sketch the current along the line at $t = 7.5\ \mu$s.</li><li>Sketch the current along the line at $t = 10.5\ \mu$s.</li><li>Find the current after a long time.</li></ol>`,
        fig: circ({ Vg: '24 V', Rg: '150 Ω', Z0: '50 Ω', ZL: '150 Ω', zl: 'z = 600 m', mid: 'wave speed 2×10⁸ m/s', label: 'Source of 24 volts with 150 ohms, a 50 ohm line 600 meters long, and a 150 ohm load' }),
        steps: [
          {
            title: 'Setup numbers',
            body: R`<p>Both ends have $150\ \Omega$ against a $50\ \Omega$ line, so the two reflection coefficients are equal and positive. The first wave is small because most of the source voltage drops across the large $R_g$ at the start.</p>`,
            tex: [R`\Gamma_L=\Gamma_g=\frac{150-50}{150+50}=0.5`, R`V_1^+=24\cdot\frac{50}{150+50}=6\ \text{V},\qquad I_1^+=\frac{6}{50}=0.12\ \text{A},\qquad T=\frac{600}{2\times10^{8}}=3\ \mu\text{s}`]
          },
          {
            title: 'Voltage weights, then current weights',
            body: R`<p>Each bounce halves the voltage: $6$, $3$, $1.5$, $0.75$ V. For current, divide by $50\ \Omega$ and then give a minus sign to the legs that travel back to the generator, which are the second and the fourth. Write the current weights as their own list so you are not converting in your head later.</p>`,
            tex: [R`V:\ \ 6,\quad 3,\quad 1.5,\quad 0.75\ \ \text{(volts)}`, R`I:\ \ +0.12,\quad -0.06,\quad +0.03,\quad -0.015\ \ \text{(A)}`],
            fig: zig({ legs: legLabels(V2.i, 'I', 3, 'A', 4), tl: tLabels(3, 'µs', 4), zR: 'z = 600 m', label: 'Current bounce diagram with weights 0.12, minus 0.06, 0.03 and minus 0.015 amps' })
          },
          {
            title: '(b) Where is the front at 7.5 µs?',
            body: R`<p>$7.5/3 = 2.5$, so the horizontal line cuts the third leg. That leg left the generator at $2T = 6\ \mu$s and is moving toward the load. In $1.5\ \mu$s it has covered $300$ m, so the front is at $z = 300$ m and the swept side is $0$ to $300$ m.</p>`,
            tex: R`z_\text{front}=u_p\,(t-2T)=(2\times10^{8})(1.5\times10^{-6})=300\ \text{m}`,
            fig: zig({ legs: legLabels(V2.i, 'I', 3, 'A', 4), tl: tLabels(3, 'µs', 4), zR: 'z = 600 m', cutT: { t: 2.5, label: 't = 7.5 µs', front: 'front at z = 300 m' }, label: 'Current bounce diagram with a horizontal line at 7.5 microseconds cutting the third leg at 300 meters' })
          },
          {
            title: '(b) Add the currents',
            body: R`<p>The first two legs are finished and count everywhere: $0.12 - 0.06 = 0.06$ A. The third leg adds $+0.03$ A only on the generator side of the front.</p>`,
            tex: [R`0\le z<300\ \text{m}:\quad 0.12-0.06+0.03=0.09\ \text{A}`, R`300<z\le600\ \text{m}:\quad 0.12-0.06=0.06\ \text{A}`],
            fig: prof({ ws: V2.i, t: 2.5, l: 600, zUnit: 'm', d: 3, suf: ' A', yTitle: 'I along the line at t = 7.5 µs', label: 'Current at 7.5 microseconds: 0.09 amps from 0 to 300 meters and 0.06 amps from 300 to 600 meters' })
          },
          {
            title: '(c) Where is the front at 10.5 µs?',
            body: R`<p>$10.5/3 = 3.5$, so now the fourth leg is in flight. It left the load at $3T = 9\ \mu$s and is moving back toward the generator. It has covered $300$ m measured from the load, so the front is at $z = 600 - 300 = 300$ m. The position is the same as in part (b), but this front has swept the load side.</p>`,
            tex: R`z_\text{front}=l-u_p\,(t-3T)=600-(2\times10^{8})(1.5\times10^{-6})=300\ \text{m}`
          },
          {
            title: '(c) Add the currents',
            body: R`<p>Three legs are finished now: $0.12 - 0.06 + 0.03 = 0.09$ A everywhere. The fourth leg carries $-0.015$ A and exists only between the front and the load. So this time the extra term goes on the right half.</p>`,
            tex: [R`0\le z<300\ \text{m}:\quad 0.09\ \text{A}`, R`300<z\le600\ \text{m}:\quad 0.09-0.015=0.075\ \text{A}`],
            fig: prof({ ws: V2.i, t: 3.5, l: 600, zUnit: 'm', d: 3, suf: ' A', yTitle: 'I along the line at t = 10.5 µs', label: 'Current at 10.5 microseconds: 0.09 amps from 0 to 300 meters and 0.075 amps from 300 to 600 meters' })
          },
          {
            title: '(d) Steady state',
            body: R`<p>At DC the source drives $150\ \Omega$ and $150\ \Omega$ in series. The current is the same everywhere on the line.</p>`,
            tex: R`I_\infty=\frac{24}{150+150}=0.08\ \text{A}`
          },
          {
            title: 'Sanity check',
            body: R`<p>The currents you found, $0.06$, $0.09$, $0.075$ A, bracket $0.08$ A and get closer each time. Check the load at $10.5\ \mu$s: all four voltage legs are there, $6 + 3 + 1.5 + 0.75 = 11.25$ V, and the current is $0.075$ A. The ratio is $11.25/0.075 = 150\ \Omega$, which is $Z_L$. If you had forgotten to flip the returning currents, that ratio would not come out to $150$.</p>`
          }
        ],
        answers: [
          { label: R`(a) setup`, value: R`$\Gamma_L=\Gamma_g=0.5$, $V_1^+=6$ V, $I_1^+=0.12$ A, $T=3\ \mu$s` },
          { label: R`(b) $I(z)$ at $7.5\ \mu$s`, value: R`$0.09$ A for $0$ to $300$ m, $0.06$ A for $300$ to $600$ m` },
          { label: R`(c) $I(z)$ at $10.5\ \mu$s`, value: R`$0.09$ A for $0$ to $300$ m, $0.075$ A for $300$ to $600$ m` },
          { label: R`(d) steady current`, value: R`$0.08$ A` }
        ]
      },

      /* ---------------------------------------------------------------- variant 3 */
      {
        id: 'bounce-v3',
        kind: 'variant',
        source: 'Like 2014 Midterm 1 P1, shorted end',
        title: 'A short-circuited line in nanoseconds',
        minutes: 14,
        priority: 'core',
        statement: R`<p>A $10$ V DC source with $R_g = 100\ \Omega$ is switched onto a lossless $50\ \Omega$ line at $t=0$. The line is $0.4$ m long with $u_p = 2\times10^{8}$ m/s and its far end is short-circuited.</p>
<ol type="a"><li>Find $\Gamma_L$, $\Gamma_g$, $V_1^+$ and $T$.</li><li>Sketch the voltage at the sending end for $0 \le t \le 14$ ns.</li><li>Sketch the current through the short for $0 \le t \le 12$ ns.</li><li>Find the voltage and current after a long time.</li></ol>`,
        fig: circ({ Vg: '10 V', Rg: '100 Ω', Z0: '50 Ω', load: 'short', zl: 'z = 0.4 m', mid: 'wave speed 2×10⁸ m/s', label: 'Source of 10 volts with 100 ohms, a 50 ohm line 0.4 meters long, shorted at the far end' }),
        steps: [
          {
            title: 'Setup numbers, with care on the unit of T',
            body: R`<p>A short is $Z_L = 0$, so $\Gamma_L = -1$: the whole wave comes back upside down. The line is short in length too, so $T$ is tiny. $0.4/(2\times10^{8}) = 2\times10^{-9}$ s, which is 2 nanoseconds. Writing "2 µs" here would put every time label off by a factor of a thousand.</p>`,
            tex: [R`\Gamma_L=\frac{0-50}{0+50}=-1,\qquad \Gamma_g=\frac{100-50}{100+50}=0.333`, R`V_1^+=10\cdot\frac{50}{150}=3.333\ \text{V},\qquad I_1^+=\frac{3.333}{50}=0.0667\ \text{A},\qquad T=2\ \text{ns}`]
          },
          {
            title: 'Weights on the zigzag',
            body: R`<p>At the short, multiply by $-1$. At the generator, multiply by $0.333$. So the legs come in pairs that cancel at the load: $3.333$ and $-3.333$, then $-1.111$ and $+1.111$, and so on. Seven legs cover the $14$ ns window.</p>`,
            tex: R`3.333,\quad -3.333,\quad -1.111,\quad 1.111,\quad 0.370,\quad -0.370,\quad -0.123\ \ \text{(volts)}`,
            fig: zig({ legs: legLabels(V3.v, 'V', 3, 'V', 6), tl: tLabels(2, 'ns', 6), zR: 'z = 0.4 m', label: 'Bounce diagram with weights 3.333, minus 3.333, minus 1.111, 1.111, 0.370 and minus 0.370 volts' })
          },
          {
            title: '(b) Voltage at the sending end',
            body: R`<p>The sending end is the left wall. The first leg is there from $t=0$. After that, a returning leg and its reflection off the generator arrive together at $2T, 4T, 6T$. Add them as pairs.</p>`,
            tex: [R`0\le t<4\ \text{ns}:\quad 3.333\ \text{V}`, R`4\le t<8\ \text{ns}:\quad 3.333-3.333-1.111=-1.111\ \text{V}`, R`8\le t<12\ \text{ns}:\quad -1.111+1.111+0.370=0.370\ \text{V}`, R`12\le t\le14\ \text{ns}:\quad 0.370-0.370-0.123=-0.123\ \text{V}`],
            fig: stair({ ws: V3.v, zf: 0, T: 2, unit: 'ns', tEnd: 7, d: 3, suf: ' V', yTitle: 'V at the sending end, z = 0', label: 'Staircase at the sending end: 3.333 volts, then minus 1.111 at 4 nanoseconds, 0.370 at 8 and minus 0.123 at 12' })
          },
          {
            title: 'A negative voltage here is correct',
            body: R`<p>The source is positive, yet the sending-end voltage dips below zero for a while. That is allowed. The short sends back a full-size negative wave, and for a few nanoseconds it outweighs what the source has supplied. Do not "fix" the sign because it looks odd. Check instead that the size of each level is one third of the one before, which matches $|\Gamma_L\Gamma_g| = 0.333$.</p>`
          },
          {
            title: '(c) Current weights',
            body: R`<p>Divide by $50\ \Omega$ and flip the returning legs. The first leg is $+0.0667$ A. The second is a returning wave of $-3.333$ V, and minus a negative is positive, so it is also $+0.0667$ A. At a short the incident and reflected currents add. That is why the current through the short is double the incident current.</p>`,
            tex: R`I:\ \ +0.0667,\quad +0.0667,\quad -0.0222,\quad -0.0222,\quad +0.0074,\quad +0.0074\ \ \text{(A)}`
          },
          {
            title: '(c) Current through the short',
            body: R`<p>The short is the right wall, so pairs arrive together at $T, 3T, 5T$, which are $2$, $6$ and $10$ ns. Add each pair to the running total. The last level holds until $14$ ns, so it runs to the end of the $12$ ns window.</p>`,
            tex: [R`2\le t<6\ \text{ns}:\quad 0.0667+0.0667=0.1333\ \text{A}`, R`6\le t<10\ \text{ns}:\quad 0.1333-0.0222-0.0222=0.0889\ \text{A}`, R`10\le t\le12\ \text{ns}:\quad 0.0889+0.0074+0.0074=0.1037\ \text{A}`],
            fig: stair({ ws: V3.i, zf: 1, T: 2, unit: 'ns', tEnd: 6, d: 4, suf: ' A', yTitle: 'I through the short, z = l', dash: { y: 0.1, label: 'steady state 0.1 A' }, label: 'Staircase of current in the short: 0, then 0.1333 amps at 2 nanoseconds, 0.0889 at 6 and 0.1037 at 10' })
          },
          {
            title: '(d) Steady state',
            body: R`<p>At DC the line is two wires joined by the short, so the source just drives $R_g$. The voltage across a short is zero and the current is the source over $100\ \Omega$.</p>`,
            tex: R`V_\infty=10\cdot\frac{0}{100+0}=0\ \text{V},\qquad I_\infty=\frac{10}{100}=0.1\ \text{A}`
          },
          {
            title: 'Sanity check',
            body: R`<p>The sending-end voltage goes $3.333$, $-1.111$, $0.370$, $-0.123$, shrinking toward $0$ V. The current in the short goes $0.1333$, $0.0889$, $0.1037$, closing in on $0.1$ A from both sides. And the voltage at the short itself is zero at all times because every pair of legs cancels there. All three match the steady state.</p>`
          }
        ],
        answers: [
          { label: R`(a) setup`, value: R`$\Gamma_L=-1$, $\Gamma_g=0.333$, $V_1^+=3.333$ V, $T=2$ ns` },
          { label: R`(b) $V$ at the sending end`, value: R`$3.333$ V until $4$ ns, $-1.111$ V until $8$ ns, $0.370$ V until $12$ ns, then $-0.123$ V` },
          { label: R`(c) $I$ through the short`, value: R`$0$ until $2$ ns, $0.1333$ A until $6$ ns, $0.0889$ A until $10$ ns, then $0.1037$ A` },
          { label: R`(d) steady state`, value: R`$0$ V and $0.1$ A` }
        ]
      },

      /* ---------------------------------------------------------------- variant 4: pulse */
      {
        id: 'bounce-v4',
        kind: 'variant',
        source: 'Pulse version of a step problem',
        title: 'A one-microsecond pulse',
        minutes: 12,
        priority: 'extra',
        statement: R`<p>Do this one only if the step problems above feel solid. The source now sends a rectangular pulse: $10$ V from $t = 0$ to $t = 1\ \mu$s and zero afterward. It has $R_g = 25\ \Omega$ and feeds a lossless $50\ \Omega$ line that is $400$ m long with $u_p = 2\times10^{8}$ m/s. The load is $150\ \Omega$.</p>
<ol type="a"><li>Sketch the voltage at the middle of the line for $0 \le t \le 8\ \mu$s, with values.</li></ol>`,
        fig: circ({ Vg: '10 V pulse', Rg: '25 Ω', Z0: '50 Ω', ZL: '150 Ω', zl: 'z = 400 m', mid: 'wave speed 2×10⁸ m/s', label: 'Pulse source of 10 volts with 25 ohms, a 50 ohm line 400 meters long, and a 150 ohm load' }),
        steps: [
          {
            title: 'Split the pulse into two steps',
            body: R`<p>A pulse that turns on at $0$ and off at $1\ \mu$s is the same as a $+10$ V step at $t=0$ plus a $-10$ V step at $t = 1\ \mu$s. After $1\ \mu$s the two cancel at the source, which is the pulse turning off. So solve one ordinary step problem, then subtract a copy of the answer delayed by the pulse width.</p>`,
            tex: R`V_\text{pulse}(t)=V_\text{step}(t)-V_\text{step}(t-1\ \mu\text{s})`
          },
          {
            title: 'Setup for the +10 V step',
            body: R`<p>This is the usual recipe. The load is larger than $Z_0$, so $\Gamma_L$ is positive. The generator resistance is smaller than $Z_0$, so $\Gamma_g$ is negative.</p>`,
            tex: [R`\Gamma_L=\frac{150-50}{200}=0.5,\qquad \Gamma_g=\frac{25-50}{75}=-0.333`, R`V_1^+=10\cdot\frac{50}{75}=6.667\ \text{V},\qquad T=\frac{400}{2\times10^{8}}=2\ \mu\text{s}`, R`\text{weights: } 6.667,\quad 3.333,\quad -1.111,\quad -0.556\ \ \text{(volts)}`]
          },
          {
            title: 'Step response at the midpoint',
            body: R`<p>The midpoint is $200$ m from each end, which is $1\ \mu$s of travel. The legs start at $0, 2, 4, 6\ \mu$s, so they cross the middle at $1, 3, 5, 7\ \mu$s. Add the weights in order to get the staircase for the step alone.</p>`,
            tex: R`0\ \xrightarrow{1\,\mu\text{s}}\ 6.667\ \xrightarrow{3\,\mu\text{s}}\ 10\ \xrightarrow{5\,\mu\text{s}}\ 8.889\ \xrightarrow{7\,\mu\text{s}}\ 8.333\ \ \text{(volts)}`,
            fig: stair({ ws: V4.v, zf: 0.5, T: 2, unit: 'µs', tEnd: 4, d: 3, suf: ' V', yTitle: 'Step response at the midpoint', label: 'Step response at the midpoint: 0, then 6.667 volts at 1 microsecond, 10 at 3, 8.889 at 5 and 8.333 at 7' })
          },
          {
            title: 'The delayed negative copy',
            body: R`<p>The $-10$ V step makes the same staircase with every sign flipped and every time moved $1\ \mu$s later. Its jumps are at $2, 4, 6, 8\ \mu$s. You do not need to recompute any weights.</p>`,
            tex: R`0\ \xrightarrow{2\,\mu\text{s}}\ -6.667\ \xrightarrow{4\,\mu\text{s}}\ -10\ \xrightarrow{6\,\mu\text{s}}\ -8.889\ \xrightarrow{8\,\mu\text{s}}\ -8.333\ \ \text{(volts)}`
          },
          {
            title: 'Add the two staircases',
            body: R`<p>Go through the time axis one microsecond at a time and add the two levels. Between $1$ and $2\ \mu$s only the first staircase is on, so the voltage is $6.667$ V. Between $2$ and $3\ \mu$s they cancel. Between $3$ and $4\ \mu$s you get $10 - 6.667 = 3.333$ V, and so on.</p>`,
            tex: [R`1\text{ to }2\ \mu\text{s}:\ 6.667\qquad 3\text{ to }4\ \mu\text{s}:\ 3.333`, R`5\text{ to }6\ \mu\text{s}:\ -1.111\qquad 7\text{ to }8\ \mu\text{s}:\ -0.556\qquad \text{otherwise } 0\ \ \text{(volts)}`],
            fig: plot({ xs: [0, 1, 2, 3, 4, 5, 6, 7, 8], vals: [0, V4.v[0], 0, V4.v[1], 0, V4.v[2], 0, V4.v[3]], xt: ['0', '1', '2', '3', '4', '5', '6', '7', '8'], vl: ['0', '6.667 V', '0', '3.333 V', '0', '−1.111 V', '0', '−0.556 V'], xTitle: 't (µs)', yTitle: 'Pulse response at the midpoint', label: 'Pulse response at the midpoint: rectangles of 6.667, 3.333, minus 1.111 and minus 0.556 volts, each one microsecond wide' })
          },
          {
            title: 'Read the picture and check it',
            body: R`<p>Each rectangle is the pulse passing the midpoint once. Its height is the weight of the leg it is riding on, and its width is the pulse width. That is your check: the heights $6.667$, $3.333$, $-1.111$, $-0.556$ are exactly the leg weights. Between passes the voltage is zero, and after a long time it stays zero because a pulse has no DC left in it. When the pulse is shorter than the gap between crossings, you can sketch the answer straight from the zigzag this way.</p>`
          }
        ],
        answers: [
          { label: R`(a) $V$ at the midpoint`, value: R`$6.667$ V for $1$ to $2\ \mu$s, $3.333$ V for $3$ to $4\ \mu$s, $-1.111$ V for $5$ to $6\ \mu$s, $-0.556$ V for $7$ to $8\ \mu$s, zero in between` }
        ]
      },

      /* ---------------------------------------------------------------- mock: 2020 final P1 */
      {
        id: 'bounce-mock-2020p1',
        kind: 'mock',
        mockOrder: 1,
        source: '2020 Final P1',
        title: 'Bounce diagram on a 50 Ω line',
        minutes: 25,
        priority: 'core',
        statement: R`<p>A $10$ V DC source with internal resistance $R_g = 200\ \Omega$ is switched onto a lossless line with $Z_0 = 50\ \Omega$ at $t = 0$. The line ends in a $25\ \Omega$ load. A signal needs $T = 10\ \mu$s to go from the sending end to the receiving end, and it travels at $3\times10^{8}$ m/s.</p>
<ol type="a"><li>Find the length of the line. (3 points)</li><li>Find the reflection coefficients $\Gamma_L$ and $\Gamma_g$. (5 points)</li><li>Using a bounce diagram: (i) sketch the voltage and the current along the line at $t = 25\ \mu$s, with values and your calculations (6 points); (ii) sketch the current at the load up to $t = 35\ \mu$s, with values and your calculations (6 points).</li><li>Find the current at the load after a very long time. (3 points)</li></ol>`,
        fig: circ({ Vg: '10 V', Rg: '200 Ω', Z0: '50 Ω', ZL: '25 Ω', zl: 'z = l', mid: 'T = 10 µs, speed 3×10⁸ m/s', label: 'Source of 10 volts with 200 ohms, a 50 ohm line, and a 25 ohm load' }),
        steps: [
          {
            title: '(a) Length from the travel time',
            body: R`<p>You are handed $T$ and the speed, so the length is one multiplication. Write the microseconds as a power of ten so the unit comes out in meters.</p>`,
            tex: R`l=u_p\,T=(3\times10^{8})(10\times10^{-6})=3000\ \text{m}`
          },
          {
            title: '(b) Reflection coefficients',
            body: R`<p>The load is smaller than $Z_0$, so $\Gamma_L$ is negative. The generator resistance is larger than $Z_0$, so $\Gamma_g$ is positive. Leave $\Gamma_L$ as the fraction $-1/3$ while you multiply, since it keeps the later numbers exact.</p>`,
            tex: [R`\Gamma_L=\frac{25-50}{25+50}=-\frac{1}{3}=-0.333`, R`\Gamma_g=\frac{200-50}{200+50}=0.6`]
          },
          {
            title: 'First wave',
            body: R`<p>Part (c) needs the bounce diagram, and the diagram starts with $V_1^+$. At $t=0$ the source sees $Z_0$, so use the divider between $200\ \Omega$ and $50\ \Omega$. Most of the $10$ V drops across $R_g$, which is why the first wave is only $2$ V.</p>`,
            tex: R`V_1^+=10\cdot\frac{50}{200+50}=2\ \text{V},\qquad I_1^+=\frac{2}{50}=0.04\ \text{A}`
          },
          {
            title: 'Weights for voltage and for current',
            body: R`<p>Multiply down the zigzag: times $-1/3$ at the load, times $0.6$ at the generator. Then make the current list: divide by $50\ \Omega$ and flip the sign of the returning legs, which are the second and fourth. The second leg is a returning wave with negative voltage, so its current comes out positive.</p>`,
            tex: [R`V:\ \ 2,\quad -0.667,\quad -0.4,\quad +0.133\ \ \text{(volts)}`, R`I:\ \ +0.04,\quad +0.0133,\quad -0.008,\quad -0.00267\ \ \text{(A)}`],
            fig: zig({ legs: legLabels(MK.v, 'V', 3, 'V', 4), tl: tLabels(10, 'µs', 4), zR: 'z = 3000 m', label: 'Bounce diagram with weights 2, minus 0.667, minus 0.4 and 0.133 volts' })
          },
          {
            title: '(c)(i) Find the front at 25 µs',
            body: R`<p>$25/10 = 2.5$, so the horizontal line cuts the third leg. That leg left the generator at $20\ \mu$s and is moving toward the load. In $5\ \mu$s it has covered half the line. The side it has swept is $0$ to $1500$ m.</p>`,
            tex: R`z_\text{front}=u_p\,(t-2T)=(3\times10^{8})(5\times10^{-6})=1500\ \text{m}`,
            fig: zig({ legs: legLabels(MK.v, 'V', 3, 'V', 4), tl: tLabels(10, 'µs', 4), zR: 'z = 3000 m', cutT: { t: 2.5, label: 't = 25 µs', front: 'front at z = 1500 m' }, label: 'Bounce diagram with a horizontal line at 25 microseconds cutting the third leg at 1500 meters' })
          },
          {
            title: '(c)(i) Voltage along the line',
            body: R`<p>The first two legs are finished and count everywhere: $2 - 0.667 = 1.333$ V. The third leg adds $-0.4$ V on the generator side of the front only.</p>`,
            tex: [R`0\le z<1500\ \text{m}:\quad 2-0.667-0.4=0.933\ \text{V}`, R`1500<z\le3000\ \text{m}:\quad 2-0.667=1.333\ \text{V}`],
            fig: prof({ ws: MK.v, t: 2.5, l: 3000, zUnit: 'm', d: 3, suf: ' V', yTitle: 'V along the line at t = 25 µs', label: 'Voltage at 25 microseconds: 0.933 volts from 0 to 1500 meters and 1.333 volts from 1500 to 3000 meters' })
          },
          {
            title: '(c)(i) Current along the line',
            body: R`<p>Same cut, current weights. The first two legs give $0.04 + 0.0133 = 0.0533$ A everywhere. The third leg adds $-0.008$ A on the generator side.</p>`,
            tex: [R`0\le z<1500\ \text{m}:\quad 0.04+0.0133-0.008=0.0453\ \text{A}`, R`1500<z\le3000\ \text{m}:\quad 0.04+0.0133=0.0533\ \text{A}`],
            fig: prof({ ws: MK.i, t: 2.5, l: 3000, zUnit: 'm', d: 4, suf: ' A', yTitle: 'I along the line at t = 25 µs', label: 'Current at 25 microseconds: 0.0453 amps from 0 to 1500 meters and 0.0533 amps from 1500 to 3000 meters' })
          },
          {
            title: '(c)(ii) Current at the load versus time',
            body: R`<p>The load is the right wall, so legs arrive there in pairs at $T = 10\ \mu$s and $3T = 30\ \mu$s. The next pair would arrive at $50\ \mu$s, outside the window. Before $10\ \mu$s the current is zero because nothing has reached the load yet. Do not start the staircase at $t = 0$.</p>`,
            tex: [R`0\le t<10\ \mu\text{s}:\quad 0`, R`10\le t<30\ \mu\text{s}:\quad 0.04+0.0133=0.0533\ \text{A}`, R`30\le t\le35\ \mu\text{s}:\quad 0.0533-0.008-0.00267=0.0427\ \text{A}`],
            fig: stair({ ws: MK.i, zf: 1, T: 10, unit: 'µs', tEnd: 3.5, d: 4, suf: ' A', yTitle: 'I at the load', dash: { y: 10 / 225, label: 'final value 0.0444 A' }, label: 'Staircase of load current: 0 until 10 microseconds, 0.0533 amps until 30 microseconds, then 0.0427 amps' })
          },
          {
            title: '(d) Load current after a long time',
            body: R`<p>At DC the line is two wires, so the source drives $200\ \Omega$ in series with $25\ \Omega$. One line, and it is worth three points, so do not leave it blank.</p>`,
            tex: R`I_\infty=\frac{V_g}{R_g+Z_L}=\frac{10}{200+25}=0.0444\ \text{A}`
          },
          {
            title: 'Sanity check',
            body: R`<p>The load currents $0.0533$ and $0.0427$ A sit on either side of $0.0444$ A, so the staircase is settling the right way. At the load at $25\ \mu$s the voltage is $1.333$ V and the current is $0.0533$ A, and $1.333/0.0533 = 25\ \Omega = Z_L$. The posted key rounds to $0.93$ V, $1.33$ V, $0.045$ A, $0.053$ A, $0.043$ A and $0.044$ A, which agree with these values.</p>`
          }
        ],
        answers: [
          { label: R`(a) length`, value: R`$3000$ m` },
          { label: R`(b) $\Gamma_L$, $\Gamma_g$`, value: R`$-0.333$ and $0.6$` },
          { label: R`(c)(i) $V(z)$ at $25\ \mu$s`, value: R`$0.933$ V for $0$ to $1500$ m, $1.333$ V for $1500$ to $3000$ m` },
          { label: R`(c)(i) $I(z)$ at $25\ \mu$s`, value: R`$0.0453$ A for $0$ to $1500$ m, $0.0533$ A for $1500$ to $3000$ m` },
          { label: R`(c)(ii) load current`, value: R`$0$ until $10\ \mu$s, $0.0533$ A until $30\ \mu$s, then $0.0427$ A up to $35\ \mu$s` },
          { label: R`(d) final load current`, value: R`$0.0444$ A` }
        ]
      }
    ]
  });
})();
