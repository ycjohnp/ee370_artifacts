// sections/smith.js  (EE 370 Final Playbook: Smith chart)
// Every number in the text comes from checks/smith_check.py. Figure geometry is computed here from the givens.
(function () {
  const R = String.raw;

  /* ------------------------------------------------------------------ */
  /* Private Smith chart builder (SVG string). Points are in the Γ plane. */
  /* ------------------------------------------------------------------ */
  const CX = 280, CY = 286, RR = 186;
  const COL = { e: 'var(--e)', h: 'var(--h)', a: 'var(--accent)', i: 'var(--ink)', m: 'var(--muted)', w: 'var(--warn)', b: 'var(--bad)' };
  const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
  const px = (v) => (Math.round(v * 10) / 10);

  // chart position of a normalized impedance r + jx (or of an admittance g + jb read on the same grid)
  function zp(r, x) { const d = (r + 1) * (r + 1) + x * x; return [(r * r + x * x - 1) / d, 2 * x / d]; }
  // inverse: normalized value at a chart position
  function zOf(p) { const d = (1 - p[0]) * (1 - p[0]) + p[1] * p[1]; return [(1 - p[0] * p[0] - p[1] * p[1]) / d, 2 * p[1] / d]; }
  // rotate clockwise (toward generator) by l wavelengths
  function rot(p, l) { const t = 4 * Math.PI * l, c = Math.cos(t), s = Math.sin(t); return [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]; }
  function neg(p) { return [-p[0], -p[1]]; }
  function mag(p) { return Math.hypot(p[0], p[1]); }
  function angDeg(p) { return Math.atan2(p[1], p[0]) * 180 / Math.PI; }
  // wavelengths-toward-generator reading on the rim
  function wtg(p) { let w = ((180 - angDeg(p)) / 720) % 0.5; if (w < 0) w += 0.5; if (Math.abs(w - 0.5) < 1e-9) w = 0; return w; }
  function rimPt(w) { const a = (180 - 720 * w) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; }

  function arcSvg(p1, p2, rad, color, width, dash) {
    const a1 = Math.atan2(p1[1], p1[0]), a2 = Math.atan2(p2[1], p2[0]);
    let span = (a1 - a2) % (2 * Math.PI); if (span < 0) span += 2 * Math.PI;
    const x1 = CX + rad * Math.cos(a1), y1 = CY - rad * Math.sin(a1);
    const x2 = CX + rad * Math.cos(a2), y2 = CY - rad * Math.sin(a2);
    const large = span > Math.PI ? 1 : 0;
    const tx = Math.sin(a2), ty = Math.cos(a2);          // clockwise tangent on screen
    const bx = x2 - 10 * tx, by = y2 - 10 * ty, nx = -ty, ny = tx;
    return '<path d="M' + px(x1) + ' ' + px(y1) + ' A' + px(rad) + ' ' + px(rad) + ' 0 ' + large + ' 1 ' + px(x2) + ' ' + px(y2) +
      '" fill="none" stroke="' + color + '" stroke-width="' + width + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' stroke-linecap="round"/>' +
      '<path d="M' + px(x2) + ' ' + px(y2) + ' L' + px(bx + 5 * nx) + ' ' + px(by + 5 * ny) + ' L' + px(bx - 5 * nx) + ' ' + px(by - 5 * ny) + ' Z" fill="' + color + '"/>';
  }

  /* chart({
       y: true            read the grid as admittance (labels only)
       hi: true           highlight the r = 1 (or g = 1) circle
       swr: 0.45          |Γ| of the constant-SWR circle (number or array)
       pts:  [{p, t, c, dx, dy}]       labelled points
       rays: [{p, t, c}]               line from the center through p to the rim, t printed outside the rim
       arcs: [{from, to, c}]           clockwise travel along a circle of radius |from|
       rim:  [{from: w1, to: w2, c}]   thick clockwise arc on the rim itself, between two WTG readings
       notes: ['line 1', 'line 2']     up to two lines under the chart
       al: 'aria label'
     }) */
  function chart(o) {
    o = o || {};
    const s = [];
    const lab = (o.al || (o.y ? 'Smith chart read as an admittance chart' : 'Smith chart read as an impedance chart')).replace(/"/g, '');
    const H = (o.notes && o.notes.length) ? 592 : 536;
    s.push('<svg viewBox="0 0 560 ' + H + '" role="img" aria-label="' + lab + '" style="display:block;width:100%;max-width:560px;margin:0 auto">');
    const grid = [0.2, 0.5, 1, 2, 5];
    // constant r (or g) circles
    grid.forEach(function (r) {
      s.push('<circle cx="' + px(CX + RR * r / (1 + r)) + '" cy="' + CY + '" r="' + px(RR / (1 + r)) + '" fill="none" stroke="var(--rule)" stroke-width="1"/>');
    });
    // constant x (or b) arcs
    grid.forEach(function (x) {
      [1, -1].forEach(function (sg) {
        const e = zp(0, sg * x);
        s.push('<path d="M' + px(CX + RR) + ' ' + CY + ' A' + px(RR / x) + ' ' + px(RR / x) + ' 0 0 ' + (sg > 0 ? 1 : 0) + ' ' + px(CX + RR * e[0]) + ' ' + px(CY - RR * e[1]) + '" fill="none" stroke="var(--rule)" stroke-width="1"/>');
      });
    });
    s.push('<line x1="' + (CX - RR) + '" y1="' + CY + '" x2="' + (CX + RR) + '" y2="' + CY + '" stroke="var(--rule)" stroke-width="1"/>');
    if (o.hi) s.push('<circle cx="' + px(CX + RR / 2) + '" cy="' + CY + '" r="' + px(RR / 2) + '" fill="none" stroke="var(--accent)" stroke-width="2.4"/>');
    s.push('<circle cx="' + CX + '" cy="' + CY + '" r="' + RR + '" fill="none" stroke="var(--ink)" stroke-width="1.6"/>');
    // rim scale: wavelengths toward generator
    for (let i = 0; i < 50; i++) {
      const q = rimPt(i / 100), big = i % 5 === 0, r2 = RR + (big ? 9 : 5);
      s.push('<line x1="' + px(CX + RR * q[0]) + '" y1="' + px(CY - RR * q[1]) + '" x2="' + px(CX + r2 * q[0]) + '" y2="' + px(CY - r2 * q[1]) + '" stroke="var(--muted)" stroke-width="' + (big ? 1.3 : 0.8) + '"/>');
      if (big) s.push('<text x="' + px(CX + (RR + 20) * q[0]) + '" y="' + px(CY - (RR + 20) * q[1] + 3.5) + '" text-anchor="middle" font-size="10.5" fill="var(--muted)">' + f2(i / 100) + '</text>');
    }
    // grid labels
    grid.forEach(function (r) {
      s.push('<text x="' + px(CX + RR * (r - 1) / (r + 1) + 3) + '" y="' + (CY + 12) + '" font-size="10" fill="var(--muted)">' + r + '</text>');
      [1, -1].forEach(function (sg) {
        const e = zp(0, sg * r);
        s.push('<text x="' + px(CX + RR * 0.9 * e[0]) + '" y="' + px(CY - RR * 0.9 * e[1] + 3.5) + '" text-anchor="middle" font-size="10" fill="var(--muted)">' + (sg > 0 ? '+j' : '−j') + r + '</text>');
      });
    });
    s.push('<circle cx="' + CX + '" cy="' + CY + '" r="2.2" fill="var(--ink)"/>');
    // corner captions
    s.push('<text x="6" y="16" font-size="12" font-weight="700" fill="var(--ink)">' + (o.y ? 'Admittance chart: y = g + jb' : 'Impedance chart: z = r + jx') + '</text>');
    s.push('<text x="6" y="32" font-size="11.5" fill="var(--muted)">' + (o.y ? 'left end = open (y = 0), right end = short' : 'left end = short (z = 0), right end = open') + '</text>');
    s.push('<text x="554" y="16" text-anchor="end" font-size="11.5" fill="var(--muted)">rim: wavelengths toward</text>');
    s.push('<text x="554" y="32" text-anchor="end" font-size="11.5" fill="var(--muted)">generator, clockwise</text>');
    // constant-SWR circle(s)
    [].concat(o.swr == null ? [] : o.swr).forEach(function (rho) {
      s.push('<circle cx="' + CX + '" cy="' + CY + '" r="' + px(RR * rho) + '" fill="none" stroke="var(--h)" stroke-width="1.7" stroke-dasharray="6 4"/>');
    });
    // rays
    (o.rays || []).forEach(function (r) {
      const m = mag(r.p) || 1, u = [r.p[0] / m, r.p[1] / m], c = COL[r.c || 'i'];
      s.push('<line x1="' + CX + '" y1="' + CY + '" x2="' + px(CX + (RR + 10) * u[0]) + '" y2="' + px(CY - (RR + 10) * u[1]) + '" stroke="' + c + '" stroke-width="1.3"/>');
      if (r.t) {
        const anchor = u[0] > 0.35 ? 'start' : (u[0] < -0.35 ? 'end' : 'middle');
        const rad = RR + (anchor === 'middle' ? 46 : 36);
        s.push('<text x="' + px(CX + rad * u[0]) + '" y="' + px(CY - rad * u[1] + 4.5) + '" text-anchor="' + anchor + '" font-size="13" font-weight="700" fill="' + c + '">' + r.t + '</text>');
      }
    });
    // rim arcs (measured lengths)
    (o.rim || []).forEach(function (r) {
      s.push(arcSvg(rimPt(r.from), rimPt(r.to), RR, COL[r.c || 'a'], 5));
    });
    // travel arcs along a constant-|Γ| circle
    (o.arcs || []).forEach(function (a) {
      s.push(arcSvg(a.from, a.to, RR * mag(a.from), COL[a.c || 'a'], 3.2));
    });
    // points
    (o.pts || []).forEach(function (q) {
      const c = COL[q.c || 'e'], X = CX + RR * q.p[0], Y = CY - RR * q.p[1];
      const m = mag(q.p);
      let dx = q.dx, dy = q.dy;
      if (dx == null || dy == null) {
        if (m < 0.08) { dx = 10; dy = -10; } else { dx = 15 * q.p[0] / m; dy = -15 * q.p[1] / m; }
      }
      const anchor = dx > 4 ? 'start' : (dx < -4 ? 'end' : 'middle');
      s.push('<circle cx="' + px(X) + '" cy="' + px(Y) + '" r="5" fill="' + c + '" stroke="var(--card)" stroke-width="1.5"/>');
      if (q.t) s.push('<text x="' + px(X + dx) + '" y="' + px(Y + dy + 4.5) + '" text-anchor="' + anchor + '" font-size="13" font-weight="700" fill="' + c + '" stroke="var(--card)" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">' + q.t + '</text>');
    });
    // notes under the chart
    (o.notes || []).slice(0, 2).forEach(function (t, i) {
      s.push('<text x="' + CX + '" y="' + (552 + 20 * i) + '" text-anchor="middle" font-size="13" fill="var(--ink)">' + t + '</text>');
    });
    s.push('</svg>');
    return s.join('');
  }

  /* ---------------------------------------------------------- */
  /* Geometry for each problem (positions computed, not typed)   */
  /* ---------------------------------------------------------- */
  // Recipe example: Z0 = 50, ZL = 100 + j50
  const EX = { A: zp(2, 1) }; EX.rho = mag(EX.A); EX.B = rot(EX.A, 0.1); EX.Y = neg(EX.A);
  EX.b = 2 * EX.rho / Math.sqrt(1 - EX.rho * EX.rho); EX.D1 = zp(1, EX.b); EX.D2 = zp(1, -EX.b); EX.S1 = zp(0, -EX.b);
  // Midterm 2: Z0 = 75, ZL = 150 - j25
  const M = { A: zp(2, -1 / 3) }; M.rho = mag(M.A); M.Y = neg(M.A);
  M.b = 2 * M.rho / Math.sqrt(1 - M.rho * M.rho); M.D1 = zp(1, M.b); M.D2 = zp(1, -M.b); M.S1 = zp(0, -M.b); M.S2 = zp(0, M.b);
  // 2014 P4: Γ = 0.5j
  const F = { A: [0, 0.5] }; F.C = rot(F.A, 0.15);
  // 2018 P3: Z0 = 75, ZL = 100 - j50
  const E8 = { A: zp(4 / 3, -2 / 3) }; E8.rho = mag(E8.A); E8.Y = neg(E8.A); E8.C = rot(E8.A, 0.3);
  E8.b = 2 * E8.rho / Math.sqrt(1 - E8.rho * E8.rho); E8.D1 = zp(1, E8.b); E8.D2 = zp(1, -E8.b);
  // 2019 P4: Z0 = 50, ZL = 75 + j125
  const N9 = { A: zp(1.5, 2.5) }; N9.rho = mag(N9.A); N9.Y = neg(N9.A);
  N9.b = 2 * N9.rho / Math.sqrt(1 - N9.rho * N9.rho); N9.D1 = zp(1, N9.b); N9.D2 = zp(1, -N9.b);
  // Variant 1: Z0 = 100, ZL = 60 + j120
  const V1 = { A: zp(0.6, 1.2) }; V1.rho = mag(V1.A); V1.B = rot(V1.A, 0.2); V1.Y = neg(V1.A);
  // Variant 2: Z0 = 50, ZL = 25 - j50
  const V2 = { A: zp(0.5, -1) }; V2.rho = mag(V2.A); V2.Y = neg(V2.A);
  V2.b = 2 * V2.rho / Math.sqrt(1 - V2.rho * V2.rho); V2.D1 = zp(1, V2.b); V2.D2 = zp(1, -V2.b); V2.S1 = zp(0, -V2.b); V2.S2 = zp(0, V2.b);
  // Variant 3: Z0 = 50, ZL = 100 + j75
  const V3 = { A: zp(2, 1.5) }; V3.rho = mag(V3.A);
  // Mock: Z0 = 50, ZL = 35 - j45
  const K = { A: zp(0.7, -0.9) }; K.rho = mag(K.A); K.B = rot(K.A, 0.18); K.Y = neg(K.A);
  K.b = 2 * K.rho / Math.sqrt(1 - K.rho * K.rho); K.D1 = zp(1, K.b); K.S1 = zp(0, -K.b);

  const RIGHT = [1, 0], LEFT = [-1, 0];

  /* ---------------------------------------------------------- */
  /* Number checker tool                                         */
  /* ---------------------------------------------------------- */
  function mountChecker(el) {
    el.innerHTML =
      '<div class="lab">' +
      '<p class="muted" style="margin:0 0 10px">Type a load and a line length. Use it after you finish a problem on paper, to see if your chart readings are close. Chart readings within about 0.01λ and 0.05 of these are fine.</p>' +
      '<div class="ctrls">' +
      '<label class="ctrl" for="smith-in-z0"><span>Z₀ (Ω)</span><input type="number" id="smith-in-z0" value="50" step="any" min="0"></label>' +
      '<label class="ctrl" for="smith-in-rl"><span>R_L (Ω)</span><input type="number" id="smith-in-rl" value="100" step="any" min="0"></label>' +
      '<label class="ctrl" for="smith-in-xl"><span>X_L (Ω), minus for capacitive</span><input type="number" id="smith-in-xl" value="50" step="any"></label>' +
      '<label class="ctrl" for="smith-in-len"><span>Length toward generator (λ)</span><input type="number" id="smith-in-len" value="0.1" step="any" min="0"></label>' +
      '</div>' +
      '<div id="smith-tool-fig" style="margin-top:12px"></div>' +
      '<div class="readout" id="smith-tool-out"></div>' +
      '<p class="muted" id="smith-tool-msg" style="font-size:14px;margin:10px 0 0"></p>' +
      '</div>';
    const $ = function (id) { return el.querySelector('#' + id); };
    const cfmt = function (re, im, n) { if (Math.abs(re) < 1e-9) re = 0; return re.toFixed(n) + (im < 0 ? ' − j' : ' + j') + Math.abs(im).toFixed(n); };
    function cell(k, v) { return '<div><b style="text-transform:none">' + k + '</b><span>' + v + '</span></div>'; }
    function upd() {
      const Z0 = parseFloat($('smith-in-z0').value), RL = parseFloat($('smith-in-rl').value), XL = parseFloat($('smith-in-xl').value);
      let len = parseFloat($('smith-in-len').value);
      const out = $('smith-tool-out'), msg = $('smith-tool-msg'), fig = $('smith-tool-fig');
      if (!(Z0 > 0) || !(RL >= 0) || !isFinite(XL) || !isFinite(len)) {
        out.innerHTML = ''; fig.innerHTML = '';
        msg.textContent = 'Enter a positive Z₀, a load resistance of zero or more, a reactance, and a length.';
        return;
      }
      const r = RL / Z0, x = XL / Z0;
      const A = zp(r, x), rho = mag(A), Y = neg(A);
      const lenMod = ((len % 0.5) + 0.5) % 0.5;
      const B = rot(A, len), zin = zOf(B), yl = zOf(Y);
      const cells = [];
      cells.push(cell('z_L', cfmt(r, x, 3)));
      cells.push(cell('WTG of z_L', wtg(A).toFixed(3)));
      cells.push(cell('Γ at the load', rho.toFixed(3) + ' ∠ ' + (rho < 1e-9 ? '0.0' : angDeg(A).toFixed(1)) + '°'));
      cells.push(cell('SWR', rho > 0.9999 ? 'infinite' : ((1 + rho) / (1 - rho)).toFixed(3)));
      cells.push(cell('y_L', rho > 0.9999 && r === 0 && x === 0 ? 'infinite' : cfmt(yl[0], yl[1], 3)));
      cells.push(cell('Y_L (S)', (r === 0 && x === 0) ? 'infinite' : cfmt(yl[0] / Z0, yl[1] / Z0, 5)));
      cells.push(cell('WTG of y_L', wtg(Y).toFixed(3)));
      cells.push(cell('z_in at ' + len + 'λ', cfmt(zin[0], zin[1], 3)));
      cells.push(cell('Z_in (Ω)', cfmt(zin[0] * Z0, zin[1] * Z0, 2)));
      cells.push(cell('WTG there', wtg(B).toFixed(3)));
      cells.push(cell('Γ there', rho.toFixed(3) + ' ∠ ' + (rho < 1e-9 ? '0.0' : angDeg(B).toFixed(1)) + '°'));
      const pts = [{ p: A, t: 'zL', c: 'e' }, { p: Y, t: 'yL', c: 'h' }];
      if (lenMod > 1e-6) pts.push({ p: B, t: 'zin', c: 'w' });
      let note = '';
      if (rho < 1e-6) {
        note = 'This load is already matched: Γ = 0, nothing to do.';
      } else if (rho > 0.9999) {
        note = 'This load reflects everything (|Γ| = 1), so a single shunt stub cannot match it.';
      } else {
        const b = 2 * rho / Math.sqrt(1 - rho * rho);
        [1, -1].forEach(function (sg, i) {
          const D = zp(1, sg * b), S = zp(0, -sg * b);
          let d = (wtg(D) - wtg(Y)) % 0.5; if (d < 0) d += 0.5;
          let ls = (wtg(S) - 0.25) % 0.5; if (ls < 0) ls += 0.5;
          const lo = wtg(S);
          cells.push(cell('Shunt match ' + (i + 1), 'y_d = 1 ' + (sg > 0 ? '+' : '−') + ' j' + b.toFixed(3) + ' at WTG ' + wtg(D).toFixed(3)));
          cells.push(cell('d (solution ' + (i + 1) + ')', d.toFixed(3) + 'λ'));
          cells.push(cell('stub y_s, WTG', (sg > 0 ? '−j' : '+j') + b.toFixed(3) + ', ' + wtg(S).toFixed(3)));
          cells.push(cell('short stub / open stub', ls.toFixed(3) + 'λ / ' + lo.toFixed(3) + 'λ'));
          pts.push({ p: D, t: 'd' + (i + 1), c: 'a' });
        });
        const S = (1 + rho) / (1 - rho);
        let dmax = (angDeg(A) / 720) % 0.5; if (dmax < 0) dmax += 0.5;
        let dmin = ((angDeg(A) + 180) / 720) % 0.5; if (dmin < 0) dmin += 0.5;
        cells.push(cell('Quarter-wave at V max', 'd = ' + dmax.toFixed(3) + 'λ, Z₁ = ' + (Z0 * Math.sqrt(S)).toFixed(1) + ' Ω'));
        cells.push(cell('Quarter-wave at V min', 'd = ' + dmin.toFixed(3) + 'λ, Z₁ = ' + (Z0 / Math.sqrt(S)).toFixed(1) + ' Ω'));
        note = 'Green circle: g = 1. Dashed circle: constant SWR. Points d1 and d2 are where the admittance lands on g = 1.';
      }
      out.innerHTML = cells.join('');
      msg.textContent = note;
      fig.innerHTML = chart({ hi: true, swr: rho > 1e-6 ? Math.min(rho, 1) : null, pts: pts, al: 'Live Smith chart for the load you typed' });
    }
    ['smith-in-z0', 'smith-in-rl', 'smith-in-xl', 'smith-in-len'].forEach(function (id) { $(id).addEventListener('input', upd); });
    upd();
  }

  /* ---------------------------------------------------------- */
  /* Content                                                     */
  /* ---------------------------------------------------------- */
  EE370.register({
    id: 'smith',
    title: 'Smith chart',
    blurb: R`<p>He promised this one. You get a load and a line, and you answer on the paper chart with a ruler and a compass: plot the load, read $\Gamma$ and the SWR, walk toward the generator to get $Z_{in}$, then match with a shunt stub or a quarter-wave section. Answers worked only by formula get no credit on chart problems, so the formula is your check, never your method.</p><p>There are only three procedures. Learn each one as a fixed list of moves and the 25 points are yours to bank first.</p>`,

    procedures: [
      {
        title: 'Analyze a line (Γ, SWR, Zin, Y)',
        steps: [
          {
            title: 'Normalize, then check it',
            body: R`<p>The chart only knows numbers relative to the line, so divide the load by $Z_0$ before anything else. The running example here is $Z_0 = 50\ \Omega$ and $Z_L = 100 + j50\ \Omega$. Do the division twice. A wrong $z_L$ puts every later reading in the wrong place and you will not notice until the end.</p>`,
            tex: R`z_L = \frac{Z_L}{Z_0} = \frac{100 + j50}{50} = 2 + j1`
          },
          {
            title: 'Plot the point, mind the sign of x',
            body: R`<p>Find the circle labeled $r = 2$ (the circles all touch the right end). Then find the arc labeled $x = 1$. Positive $x$ is the top half, negative $x$ is the bottom half. The point where they cross is $z_L$. Mark it A. If your point is in the wrong half, the angle of $\Gamma$ flips sign and so does every reactance after it.</p>`,
            fig: () => chart({ pts: [{ p: EX.A, t: 'A: zL = 2 + j1' }], al: 'Impedance chart with the load point A at 2 plus j1 in the upper half' })
          },
          {
            title: 'Draw the constant-SWR circle',
            body: R`<p>Put the compass needle on the center of the chart (the point $z = 1$) and the pencil on A. Draw the full circle. A lossless line keeps $|\Gamma|$ the same everywhere, so every impedance you will ever see on this line sits somewhere on this circle. All the remaining steps are walks around it.</p>`,
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'A' }], al: 'The constant SWR circle drawn through point A' })
          },
          {
            title: 'Read SWR and |Γ| off the circle',
            body: R`<p>Where the circle crosses the real axis on the right side, read the $r$ value. That number is the SWR, here about 2.62. It must be a real number that is at least 1. For $|\Gamma|$, measure center to A with the ruler and divide by the chart radius, or use the scale at the bottom of the paper chart. It can never be more than 1.</p>`,
            tex: [R`S = 2.62 \qquad |\Gamma| = \frac{S-1}{S+1} = \frac{1.62}{3.62} = 0.447`],
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'A' }, { p: [EX.rho, 0], t: 'r = SWR = 2.62', c: 'h', dx: 8, dy: 16 }], al: 'The SWR is read where the circle crosses the right side of the real axis' })
          },
          {
            title: 'Draw a ray to the rim, read the angle and the WTG number',
            body: R`<p>Lay the ruler from the center through A and extend the line to the rim. The rim has two scales you need. The angle scale gives the angle of $\Gamma$, here $26.6^\circ$. The scale marked wavelengths toward generator gives A's starting position, here 0.213. Write both numbers next to the ray so you do not have to find them again.</p>`,
            tex: R`\Gamma_L = 0.447\angle 26.6^\circ \qquad \text{WTG}(A) = 0.213`,
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'A', dx: -12, dy: -12 }], rays: [{ p: EX.A, t: '0.213' }], al: 'Ray from the center through A to the rim reading 0.213 wavelengths toward generator' })
          },
          {
            title: 'Walk clockwise by the line length',
            body: R`<p>Moving from the load toward the generator is always clockwise. Add the length in wavelengths to the starting WTG number. For a point $0.1\lambda$ from the load that is $0.213 + 0.100 = 0.313$. Find 0.313 on the rim, draw a ray from the center to it, and mark where the ray cuts the SWR circle. Call it B. If the sum goes past 0.5, subtract 0.5, because one full turn of the chart is half a wavelength.</p>`,
            tex: R`\text{WTG}(B) = 0.213 + 0.100 = 0.313`,
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'A', dx: -12, dy: -12 }, { p: EX.B, t: 'B', c: 'w', dx: -14, dy: 14 }], rays: [{ p: EX.A, t: '0.213' }, { p: EX.B, t: '0.313', c: 'w' }], arcs: [{ from: EX.A, to: EX.B }], al: 'Clockwise walk along the SWR circle from A at 0.213 to B at 0.313' })
          },
          {
            title: 'Read z_in at B and denormalize',
            body: R`<p>Read the $r$ circle and the $x$ arc through B the same way you plotted A, backwards. B is in the bottom half, so the reactance is negative. Then multiply by $Z_0$ to get ohms. Stopping at the normalized value is the most common way to lose the last points, so always finish with the multiplication.</p>`,
            tex: [R`z_{in} = 1.40 - j1.11`, R`Z_{in} = 50\,(1.40 - j1.11) = 69.9 - j55.7\ \Omega`],
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'A' }, { p: EX.B, t: 'B: zin = 1.40 − j1.11', c: 'w', dx: -14, dy: 16 }], arcs: [{ from: EX.A, to: EX.B }], al: 'Point B read as 1.40 minus j1.11' })
          },
          {
            title: 'Admittance is the point straight across',
            body: R`<p>To turn any impedance on the chart into its admittance, draw a line from the point through the center and continue the same distance on the other side. That is half a turn. Read the new point on the same grid, but now the circles mean $g$ and the arcs mean $b$. Multiply by $Y_0 = 1/Z_0$ to get siemens.</p>`,
            tex: [R`y_L = 0.40 - j0.20`, R`Y_L = \frac{y_L}{Z_0} = \frac{0.40 - j0.20}{50} = 0.008 - j0.004\ \text{S}`],
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'A: zL' }, { p: EX.Y, t: 'yL = 0.40 − j0.20', c: 'h', dx: -8, dy: 18 }], rays: [{ p: EX.A }, { p: EX.Y, c: 'h' }], al: 'The admittance point is diametrically opposite the impedance point' })
          },
          {
            title: 'Validate with the formula',
            body: R`<p>You have a calculator, so spend one minute on a check. Here $\beta l = 2\pi(0.1) = 36^\circ$ and $\tan 36^\circ = 0.7265$. The formula gives the same $Z_{in}$ as the chart. If the two disagree by more than a small reading error, something went wrong on the chart: usually the wrong half, the wrong direction, or a bad normalization.</p>`,
            tex: R`Z_{in} = Z_0\,\frac{Z_L + jZ_0\tan\beta l}{Z_0 + jZ_L\tan\beta l} = 50\,\frac{100 + j50 + j36.3}{50 + j(100 + j50)(0.7265)} = 69.9 - j55.7\ \Omega`
          }
        ]
      },
      {
        title: 'Shunt stub match (the ten steps)',
        steps: [
          {
            title: '1. Shunt means admittance, all the way',
            body: R`<p>Things connected in parallel add as admittances. So for a shunt stub you convert to admittance once, near the start, and never go back. A series stub is the opposite: stay in impedance. Mixing the two in the middle of a problem is the first trap on his list.</p>`
          },
          {
            title: '2. Normalize and double-check',
            body: R`<p>Same example: $Z_0 = 50\ \Omega$, $Z_L = 100 + j50\ \Omega$. Divide and check the division. You normalize the impedance first because that is what the problem hands you.</p>`,
            tex: R`z_L = 2 + j1`
          },
          {
            title: '3. Plot z_L and draw the SWR circle',
            body: R`<p>Plot the point in the top half because $x$ is positive. Draw the circle through it with the compass on the center. Also draw the straight line from the point through the center, because you need it in the next step.</p>`,
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'zL = 2 + j1' }], al: 'Load impedance plotted with its SWR circle' })
          },
          {
            title: '4. Cross the center to get y_L',
            body: R`<p>Continue the line to the far side of the circle. That point is $y_L = 0.40 - j0.20$. From here on, read the chart as an admittance chart. Extend the ray to the rim and write down its WTG number, 0.463. This is your starting position for the walk.</p>`,
            tex: R`y_L = 0.40 - j0.20 \qquad \text{WTG}(y_L) = 0.463`,
            fig: () => chart({ y: true, swr: EX.rho, pts: [{ p: EX.A, t: 'zL', c: 'm' }, { p: EX.Y, t: 'yL', c: 'h', dx: 10, dy: 16 }], rays: [{ p: EX.Y, t: '0.463', c: 'h' }], al: 'The admittance point with its rim reading 0.463' })
          },
          {
            title: '5. Walk clockwise to the g = 1 circle',
            body: R`<p>The stub can only add susceptance. It cannot change the real part. So you slide along the line until the real part is already 1, and that happens where the SWR circle crosses the circle $g = 1$. There are two crossings. Going clockwise from $y_L$ you reach the top one first, $y_d = 1 + j1.00$, at WTG 0.162. Take the first one unless the problem asks for a specific element.</p>`,
            fig: () => chart({ y: true, hi: true, swr: EX.rho, pts: [{ p: EX.Y, t: 'yL', c: 'h', dx: 10, dy: 16 }, { p: EX.D1, t: 'yd = 1 + j1', c: 'a', dx: 6, dy: -14 }, { p: EX.D2, t: '1 − j1', c: 'm', dx: 6, dy: 18 }], rays: [{ p: EX.Y, t: '0.463', c: 'h' }, { p: EX.D1, t: '0.162', c: 'a' }], arcs: [{ from: EX.Y, to: EX.D1 }], al: 'Clockwise walk from the load admittance to the first crossing with the g equals 1 circle' })
          },
          {
            title: '6. d is the difference of the two rim readings',
            body: R`<p>Subtract the starting reading from the ending reading. Here the walk passes the 0.5 mark on the left, so the plain difference comes out negative. Add 0.5 to fix it. A distance on the chart is never more than $0.5\lambda$, and never negative.</p>`,
            tex: R`d = 0.1619 - 0.4631 + 0.5 = 0.199\lambda`
          },
          {
            title: '7. The stub cancels what is left',
            body: R`<p>At that spot the line shows $1 + j1.00$. You want $1 + j0$. So the stub has to bring the opposite susceptance. In admittance, a negative susceptance is an inductor and a positive one is a capacitor, which is the reverse of the impedance rule.</p>`,
            tex: R`y_s = -j1.00 \qquad Y_s = \frac{y_s}{Z_0} = -j0.020\ \text{S}`
          },
          {
            title: '8. The stub length is its own small problem on the rim',
            body: R`<p>A stub has no resistance, so its admittance lives on the outer rim. On an admittance chart a short circuit is at the right end (WTG 0.250) and an open circuit is at the left end (WTG 0). Start there, go clockwise along the rim until you reach $-j1.00$ at WTG 0.375, and subtract. For a short-circuited stub that is $0.375 - 0.250$. For an open-circuited stub it would be $0.375 - 0 = 0.375\lambda$.</p>`,
            tex: R`l_{short} = 0.375 - 0.250 = 0.125\lambda`,
            fig: () => chart({ y: true, pts: [{ p: RIGHT, t: 'short', c: 'i', dx: -10, dy: -14 }, { p: EX.S1, t: 'ys = −j1', c: 'a', dx: 10, dy: -16 }], rays: [{ p: EX.S1, t: '0.375', c: 'a' }, { p: RIGHT, t: '0.250' }], rim: [{ from: 0.25, to: 0.375 }], al: 'Stub length measured on the rim from the short circuit at 0.25 to minus j1 at 0.375' })
          },
          {
            title: '9. Assemble the answer and name the other solution',
            body: R`<p>Write both lengths together with a small sketch: stub at $d$ from the load, stub length $l$, short-circuited end. If he asks for both solutions, the second crossing is $1 - j1.00$ at WTG 0.338. That gives $d = 0.338 - 0.463 + 0.5 = 0.375\lambda$, and the stub must supply $+j1.00$, a short-circuited length of $0.375\lambda$.</p>`,
            tex: [R`\text{Solution 1: } d = 0.199\lambda,\ l = 0.125\lambda`, R`\text{Solution 2: } d = 0.375\lambda,\ l = 0.375\lambda`]
          },
          {
            title: '10. Verify that Γ is zero',
            body: R`<p>Add the two admittances at the junction. If you get exactly $1 + j0$, the point sits at the center of the chart, and the center is $\Gamma = 0$. Write this line on your paper. It shows the grader the match is complete and it catches a stub with the wrong sign.</p>`,
            tex: R`y_{in} = y_d + y_s = (1 + j1.00) + (-j1.00) = 1 \;\Rightarrow\; \Gamma = 0`
          }
        ]
      },
      {
        title: 'Quarter-wave transformer with a complex load',
        steps: [
          {
            title: 'Why you cannot plug the load straight in',
            body: R`<p>The quarter-wave rule is $Z_1 = \sqrt{Z_0 Z_{in}}$. A real, lossless line has a real $Z_1$, so the thing you match has to be purely real. A complex load is not. If you put $Z_L = 100 + j50$ under the square root you get a complex $Z_1$, which is not a line anyone can build. He said this in the review: walk to a real $Z_{in}$ first.</p>`
          },
          {
            title: 'Plot the load and draw the SWR circle',
            body: R`<p>Start exactly like the analysis recipe. Same example: $z_L = 2 + j1$, WTG 0.213, SWR 2.62. The SWR circle crosses the real axis in two places, and those are the only two kinds of places on the line where the impedance is purely real.</p>`,
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'zL', dx: -12, dy: -12 }], rays: [{ p: EX.A, t: '0.213' }], al: 'Load point and SWR circle for the quarter-wave problem' })
          },
          {
            title: 'Walk clockwise to the first real-axis crossing',
            body: R`<p>A load in the top half reaches the right-hand crossing first. That is a voltage maximum, at WTG 0.250, and the impedance there is $r = S$. A load in the bottom half reaches the left-hand crossing first, a voltage minimum at WTG 0.5, with $r = 1/S$. Here the distance is $0.250 - 0.213$.</p>`,
            tex: [R`d = 0.2500 - 0.2131 = 0.037\lambda`, R`Z_{in} = Z_0 S = 50(2.618) = 130.9\ \Omega`],
            fig: () => chart({ swr: EX.rho, pts: [{ p: EX.A, t: 'zL', dx: -12, dy: -12 }, { p: [EX.rho, 0], t: 'r = 2.62', c: 'a', dx: 8, dy: 16 }], rays: [{ p: EX.A, t: '0.213' }, { p: RIGHT, t: '0.250', c: 'a' }], arcs: [{ from: EX.A, to: [EX.rho, 0] }], al: 'Walk from the load to the right hand real axis crossing' })
          },
          {
            title: 'Now use the square root',
            body: R`<p>At that spot the line looks like a plain resistor of $130.9\ \Omega$. Insert the quarter-wave section there. Its length is a quarter of the wavelength inside that section, and its impedance is the geometric mean of what is on its two sides.</p>`,
            tex: R`Z_1 = \sqrt{Z_0 Z_{in}} = \sqrt{50 \times 130.9} = 80.9\ \Omega`
          },
          {
            title: 'The other option, and the check',
            body: R`<p>You may also keep walking to the left-hand crossing, a quarter wavelength further at $d = 0.287\lambda$. There $Z_{in} = Z_0/S = 19.1\ \Omega$ and $Z_1 = 30.9\ \Omega$. Both are correct answers. Check either one with $Z_1^2/Z_{in} = Z_0$. One more rule: if the problem changes $Z_0$ partway down the line, stop, turn your point back into ohms, divide by the new $Z_0$, and replot before you continue.</p>`,
            tex: R`\frac{Z_1^2}{Z_{in}} = \frac{80.9^2}{130.9} = 50\ \Omega \ \checkmark`
          }
        ]
      }
    ],

    traps: [
      R`<b>Mixing Z and Y.</b> Shunt stub: flip to admittance once (straight across the center) and stay there. Series element: stay in impedance. Write a big Y or Z at the top of the page.`,
      R`<b>Wrong normalization.</b> Divide by $Z_0$, then do it again. For admittance multiply by $Z_0$ (or divide by $Y_0$). A $75\ \Omega$ line divided by 50 ruins everything after.`,
      R`<b>Wrong half of the chart.</b> $-j$ goes in the bottom half. Typical slips here: $+j1.5$ written for $-j1.1$, $+j0.22$ for $-j0.22$, and an angle that should have been $-29.7^\circ$. A point in the bottom half has a negative $\Gamma$ angle.`,
      R`<b>SWR that is complex or below 1, or $|\Gamma|$ above 1.</b> SWR is the real number at the right-hand crossing. If you get anything else you read the wrong crossing or the wrong scale.`,
      R`<b>Distances over $0.5\lambda$ or negative.</b> If end reading minus start reading is negative, add 0.5. If a sum passes 0.5, subtract 0.5. Always clockwise when moving toward the generator.`,
      R`<b>Wrong element for the sign.</b> Impedance: $+jx$ is an inductor, $-jx$ a capacitor. Admittance: $+jb$ is a capacitor, $-jb$ an inductor. The stub supplies the opposite of what the line shows.`,
      R`<b>Wrong starting end for the stub.</b> On the admittance chart the short is at the right end (0.250) and the open is at the left end (0). On the impedance chart it is the other way around.`,
      R`<b>Carrying on after $Z_0$ changes.</b> A new section means: denormalize to ohms, renormalize with the new $Z_0$, replot. A quarter-wave transformer needs a real $Z_{in}$, so walk to the real axis first.`,
      R`<b>Stopping one move early.</b> You stopped HW 2.63 before the last step and left 2.68 and 2.72 blank. Every part ends in a number with units: ohms, siemens, or a length in $\lambda$. Then one line that shows $\Gamma = 0$ or a formula check.`
    ],

    sheet: [
      { label: 'Reflection coefficient', tex: R`\Gamma = \frac{z_L - 1}{z_L + 1} = \frac{Z_L - Z_0}{Z_L + Z_0}, \qquad z = \frac{1+\Gamma}{1-\Gamma}`, note: 'z = Z/Z0, y = Y·Z0 = 1/z' },
      { label: 'SWR', tex: R`S = \frac{1+|\Gamma|}{1-|\Gamma|}, \qquad |\Gamma| = \frac{S-1}{S+1}`, note: 'S is the r value where the circle crosses the right real axis. Left crossing is 1/S.' },
      { label: 'Moving on the line', tex: R`\Gamma(l) = \Gamma_L\,e^{-j2\beta l}, \qquad 2\beta l = 720^\circ \times \frac{l}{\lambda}`, note: 'toward generator = clockwise = add l/λ to the WTG reading; one full turn = 0.5λ' },
      { label: 'Zin, to validate the chart', tex: R`Z_{in} = Z_0\,\frac{Z_L + jZ_0\tan\beta l}{Z_0 + jZ_L\tan\beta l}, \qquad \beta l = 360^\circ \times \frac{l}{\lambda}` },
      { label: 'Quarter-wave line', tex: R`Z_{in} = \frac{Z_1^2}{Z_L}\ \ (\lambda/4\ \text{section of impedance}\ Z_1), \qquad Z_1 = \sqrt{Z_0\,Z_{in}}\ \ (Z_{in}\ \text{real})`, note: 'complex load: walk to the real axis first. V max: Zin = Z0·S. V min: Zin = Z0/S.' },
      { label: 'Stub input values', tex: R`\text{short: } Z = jZ_0\tan\beta l,\ \ y = -j\cot\beta l \qquad \text{open: } Z = -jZ_0\cot\beta l,\ \ y = +j\tan\beta l` },
      { label: 'Where short and open sit', tex: R`\text{Z chart: short left }(0),\ \text{open right }(0.25) \qquad \text{Y chart: open left }(0),\ \text{short right }(0.25)` },
      { label: 'Shunt stub in ten moves', tex: R`\begin{aligned} &1.\ \text{shunt} \Rightarrow \text{work in } y \quad 2.\ z_L = Z_L/Z_0 \quad 3.\ \text{plot, SWR circle} \quad 4.\ y_L \text{ straight across, read WTG} \\ &5.\ \text{clockwise to } g = 1:\ y_d = 1 + jb \quad 6.\ d = \text{WTG}(y_d) - \text{WTG}(y_L)\ (+0.5 \text{ if negative}) \\ &7.\ y_s = -jb \quad 8.\ l = \text{WTG}(y_s) - 0.25 \text{ (short) or } - 0 \text{ (open)},\ +0.5 \text{ if negative} \\ &9.\ \text{denormalize, sketch} \quad 10.\ y_d + y_s = 1 \Rightarrow \Gamma = 0 \end{aligned}` },
      { label: 'Lumped shunt element', tex: R`Y_s = \frac{y_s}{Z_0}: \quad B < 0 \Rightarrow L = \frac{1}{\omega |B|}, \qquad B > 0 \Rightarrow C = \frac{B}{\omega}` }
    ],

    lookup: [
      { label: 'Smith Chart Basics (seven short pieces, live chart)', url: '../smith-chart-basics/' },
      { label: 'Stub Matching (animated shunt stub walkthrough)', url: '../stub-matching/' },
      { label: 'Midterm 2 Playbook (his ten steps, trap list)', url: '../midterm-2-playbook/' },
      { label: 'EE 370 Smith Chart Cheat Sheet', url: '../smith-chart-cheat-sheet/' }
    ],

    tools: [
      { id: 'smith-checker', title: 'Smith number checker', mount: mountChecker }
    ],

    problems: [
      /* ---------------- Midterm 2 P2 ---------------- */
      {
        id: 'smith-mt2p2',
        kind: 'homework',
        source: 'Midterm 2 P2 (reconstructed)',
        title: 'Analyze a 75 Ω line',
        minutes: 15,
        priority: 'core',
        statement: R`<p>The givens here are rebuilt from the answers he walked through in class in Week 12, so the wording is mine. They reproduce his numbers.</p><p>A lossless line with $Z_0 = 75\ \Omega$ ends in a load $Z_L = 150 - j25\ \Omega$. Use the Smith chart.</p><ol type="a"><li>Find $z_L$ and plot it.</li><li>Find the SWR and $|\Gamma|$.</li><li>Find the normalized load admittance $y_L$.</li><li>Find $Z_{in}$ a distance $0.25\lambda$ from the load.</li><li>Find $\Gamma$ (magnitude and angle) at that same point.</li></ol>`,
        steps: [
          {
            title: 'Normalize the load',
            body: R`<p>Divide by 75, not 50. Then check: $2 \times 75 = 150$ and $0.333 \times 75 = 25$. The minus sign stays with the reactance, so this is a capacitive load.</p>`,
            tex: R`z_L = \frac{150 - j25}{75} = 2 - j0.333`
          },
          {
            title: 'Plot it in the bottom half',
            body: R`<p>Follow the $r = 2$ circle downward until you are two thirds of the way from the real axis to the $x = -0.5$ arc. The reactance is small, so the point sits just under the real axis. Mark it A.</p>`,
            fig: () => chart({ pts: [{ p: M.A, t: 'A: zL = 2 − j0.33', dx: 8, dy: 18 }], al: 'Load 2 minus j0.33 plotted just below the real axis' })
          },
          {
            title: 'Draw the circle, read SWR and |Γ|',
            body: R`<p>Compass on the center, pencil on A, full circle. It crosses the right side of the real axis at about $r = 2.07$, and that is the SWR. Then $|\Gamma| = (S-1)/(S+1)$. In class he rounded these to about 2 and about 0.33. A reading that close is full credit.</p>`,
            tex: R`S = 2.07 \qquad |\Gamma| = \frac{2.07 - 1}{2.07 + 1} = 0.349`,
            fig: () => chart({ swr: M.rho, pts: [{ p: M.A, t: 'A', dx: 8, dy: 18 }, { p: [M.rho, 0], t: 'SWR = 2.07', c: 'h', dx: 8, dy: -12 }], al: 'SWR circle through A crossing the real axis at 2.07' })
          },
          {
            title: 'Ray through A: angle and WTG',
            body: R`<p>Extend a line from the center through A to the rim. A is below the axis, so the angle of $\Gamma$ is negative, about $-12.1^\circ$. On the wavelengths toward generator scale the ray reads 0.267. You need that number for part (d).</p>`,
            tex: R`\Gamma_L = 0.349\angle{-12.1^\circ} \qquad \text{WTG}(A) = 0.267`,
            fig: () => chart({ swr: M.rho, pts: [{ p: M.A, t: 'A', dx: -4, dy: 18 }], rays: [{ p: M.A, t: '0.267' }], al: 'Ray through A reads 0.267 on the rim' })
          },
          {
            title: 'Admittance: straight across',
            body: R`<p>Continue the ray backwards through the center to the far side of the circle and mark B. Read B on the same grid. It lands just above the real axis near the $0.5$ circle.</p>`,
            tex: R`y_L = 0.486 + j0.081`,
            fig: () => chart({ swr: M.rho, pts: [{ p: M.A, t: 'A: zL', dx: -4, dy: 18 }, { p: M.Y, t: 'B: yL = 0.49 + j0.08', c: 'h', dx: 0, dy: -16 }], rays: [{ p: M.A }, { p: M.Y, t: '0.017', c: 'h' }], al: 'Admittance point B opposite A, at 0.017 on the rim' })
          },
          {
            title: 'Move 0.25λ toward the generator',
            body: R`<p>Add the length to the WTG reading of A. The sum passes 0.5, so subtract 0.5. A quarter wavelength is exactly half a turn, so you land on the point straight across from A. That is the same spot as B. This always happens: a quarter-wave line turns $z$ into $1/z$.</p>`,
            tex: R`0.267 + 0.250 = 0.517 \;\to\; 0.517 - 0.5 = 0.017`,
            fig: () => chart({ swr: M.rho, pts: [{ p: M.A, t: 'A', dx: -4, dy: 18 }, { p: M.Y, t: 'zin', c: 'w', dx: 0, dy: -16 }], rays: [{ p: M.A, t: '0.267' }, { p: M.Y, t: '0.017', c: 'w' }], arcs: [{ from: M.A, to: M.Y }], al: 'Half turn clockwise from A to the input point' })
          },
          {
            title: 'Read z_in and turn it into ohms',
            body: R`<p>The point reads $0.486 + j0.081$, the same digits as $y_L$. Multiply by 75 to finish. His chart reading in class was about $37.5 + j6\ \Omega$. The exact value is a little lower on the real part because the exact $r$ is 0.486 and he read 0.5.</p>`,
            tex: R`Z_{in} = 75\,(0.486 + j0.081) = 36.5 + j6.1\ \Omega`
          },
          {
            title: 'Γ at that point',
            body: R`<p>The magnitude does not change along a lossless line, so it is still 0.349. The angle drops by $720^\circ \times 0.25 = 180^\circ$. Starting from $-12.1^\circ$ that is $-192.1^\circ$, which is the same direction as $+167.9^\circ$. You can also read it straight from the angle scale where the new ray hits the rim.</p>`,
            tex: R`\Gamma(0.25\lambda) = 0.349\angle 167.9^\circ`
          },
          {
            title: 'Twenty-second check',
            body: R`<p>For a quarter-wave line $Z_{in} Z_L$ must equal $Z_0^2$. Multiply your answer by the load. The imaginary parts cancel and the real part comes out to $75^2 = 5625$. Also look at the signs: capacitive load, inductive input, which is what half a turn does.</p>`,
            tex: R`(36.49 + j6.08)(150 - j25) = 5625 + j0 = 75^2 \ \checkmark`
          }
        ],
        answers: [
          { label: R`(a) $z_L$`, value: R`$2 - j0.333$, bottom half` },
          { label: R`(b) SWR, $|\Gamma|$`, value: R`$S = 2.07$, $|\Gamma| = 0.349$ (he read about 2 and 0.33)` },
          { label: R`(c) $y_L$`, value: R`$0.486 + j0.081$` },
          { label: R`(d) $Z_{in}$ at $0.25\lambda$`, value: R`$36.5 + j6.1\ \Omega$ (chart reading in class: about $37.5 + j6\ \Omega$)` },
          { label: R`(e) $\Gamma$ there`, value: R`$0.349\angle 167.9^\circ$ (he read 0.33 at $168^\circ$)` }
        ],
        yourWork: R`<p>These are the values from his Week 12 walkthrough, so put your own attempt next to them and find which of the nine steps differs. Common slips on this type are a flipped sign on the reactance and a flipped sign on the $\Gamma$ angle.</p>`
      },

      /* ---------------- Midterm 2 P3 ---------------- */
      {
        id: 'smith-mt2p3',
        kind: 'homework',
        source: 'Midterm 2 P3 (reconstructed)',
        title: 'Shunt stub match, plus the quarter-wave bonus',
        minutes: 20,
        priority: 'core',
        statement: R`<p>Same line and load as the previous problem, rebuilt from his Week 12 walkthrough answers: $Z_0 = 75\ \Omega$, $Z_L = 150 - j25\ \Omega$.</p><ol type="a"><li>Match the load with a short-circuited shunt stub. Find the distance $d$ from the load to the stub and the susceptance the stub must supply. Use the solution closest to the load.</li><li>Find the stub length $l$.</li><li>Bonus: match the same load with a quarter-wave transformer instead. Find where to put it and its $Z_1$.</li></ol>`,
        steps: [
          {
            title: 'Start from y_L',
            body: R`<p>A shunt stub adds in parallel, so work in admittance from the first line. You already have $y_L = 0.486 + j0.081$ from the last problem: plot $z_L$, go straight across. Its ray reads 0.017 on the WTG scale. Write that down as the start of the walk.</p>`,
            tex: R`y_L = 0.486 + j0.081 \qquad \text{WTG}(y_L) = 0.017`,
            fig: () => chart({ y: true, swr: M.rho, pts: [{ p: M.A, t: 'zL', c: 'm', dx: -4, dy: 18 }, { p: M.Y, t: 'yL', c: 'h', dx: 0, dy: -16 }], rays: [{ p: M.Y, t: '0.017', c: 'h' }], al: 'Load admittance on the admittance chart at rim reading 0.017' })
          },
          {
            title: 'Walk clockwise to g = 1',
            body: R`<p>Go clockwise around the SWR circle until it meets the $g = 1$ circle. The first meeting is in the top half at $y_d = 1 + j0.745$, where the ray reads 0.153. On paper you will read about $1 + j0.75$, which is what he wrote.</p>`,
            fig: () => chart({ y: true, hi: true, swr: M.rho, pts: [{ p: M.Y, t: 'yL', c: 'h', dx: 0, dy: 20 }, { p: M.D1, t: 'yd = 1 + j0.745', c: 'a', dx: 8, dy: -14 }], rays: [{ p: M.Y, t: '0.017', c: 'h' }, { p: M.D1, t: '0.153', c: 'a' }], arcs: [{ from: M.Y, to: M.D1 }], al: 'Walk from the load admittance to the top crossing of the g equals 1 circle' })
          },
          {
            title: 'Subtract the rim readings to get d',
            body: R`<p>End minus start. The answer is positive and under 0.5, so there is nothing to fix. His class answer was $0.136\lambda$. The exact one is $0.137\lambda$. That difference is smaller than the width of a pencil line.</p>`,
            tex: R`d = 0.1534 - 0.0168 = 0.137\lambda`
          },
          {
            title: 'The stub supplies the opposite susceptance',
            body: R`<p>The line shows $+j0.745$ at the junction, so the stub must be $-j0.745$. Convert to siemens by dividing by $Z_0$. He rounded this to $-j0.01$ S.</p>`,
            tex: R`y_s = -j0.745 \qquad Y_s = \frac{-j0.745}{75} = -j0.00994\ \text{S}`
          },
          {
            title: 'Stub length on the rim',
            body: R`<p>Find $-j0.745$ on the rim: bottom half, between the $-j0.5$ and $-j1$ arcs. Its WTG reading is 0.398. A short circuit on the admittance chart is the right end, at 0.250. Walk clockwise from the short to the stub point and subtract.</p>`,
            tex: R`l = 0.3981 - 0.2500 = 0.148\lambda`,
            fig: () => chart({ y: true, pts: [{ p: RIGHT, t: 'short', c: 'i', dx: -10, dy: -14 }, { p: M.S1, t: 'ys = −j0.745', c: 'a', dx: 12, dy: -16 }], rays: [{ p: RIGHT, t: '0.250' }, { p: M.S1, t: '0.398', c: 'a' }], rim: [{ from: 0.25, to: 0.3981 }], al: 'Stub length from the short at 0.25 clockwise to minus j0.745 at 0.398' })
          },
          {
            title: 'Verify the match',
            body: R`<p>Add the line and the stub at the junction. The imaginary parts cancel and you are left with 1, the center of the chart. For the record, the second solution uses the bottom crossing $1 - j0.745$ at WTG 0.347: $d = 0.330\lambda$ and a short-circuited stub of $0.352\lambda$.</p>`,
            tex: R`y_{in} = (1 + j0.745) + (-j0.745) = 1 \;\Rightarrow\; \Gamma = 0`
          },
          {
            title: 'Bonus: go back to impedance and find a real Zin',
            body: R`<p>A transformer goes in series with the line, so use the impedance point A at WTG 0.267. Walk clockwise to the real axis. A is in the bottom half, so the first crossing is on the left side, at WTG 0.5. That is a voltage minimum, where $r = 1/S$.</p>`,
            tex: [R`d = 0.5000 - 0.2668 = 0.233\lambda`, R`Z_{in} = \frac{Z_0}{S} = \frac{75}{2.073} = 36.2\ \Omega`],
            fig: () => chart({ swr: M.rho, pts: [{ p: M.A, t: 'zL', dx: -4, dy: 18 }, { p: [-M.rho, 0], t: 'r = 1/S = 0.48', c: 'a', dx: -8, dy: -12 }], rays: [{ p: M.A, t: '0.267' }, { p: LEFT, t: '0.500', c: 'a' }], arcs: [{ from: M.A, to: [-M.rho, 0] }], al: 'Walk from the load impedance clockwise to the left real axis crossing' })
          },
          {
            title: 'Bonus: the transformer impedance',
            body: R`<p>Now the load seen at that spot is a pure $36.2\ \Omega$ and the square-root rule is allowed. He accepted about $52\ \Omega$ at $0.232\lambda$.</p>`,
            tex: R`Z_1 = \sqrt{75 \times 36.2} = 52.1\ \Omega`
          },
          {
            title: 'Bonus: the second accepted answer',
            body: R`<p>Keep walking another quarter wavelength to the right-hand crossing. The distance is $0.233 + 0.250 = 0.483\lambda$. There $Z_{in} = Z_0 S = 155.5\ \Omega$ and the transformer is $108.0\ \Omega$. He accepted both this and the previous one.</p>`,
            tex: R`Z_1 = \sqrt{75 \times 155.5} = 108.0\ \Omega \quad \text{at } d = 0.483\lambda`
          },
          {
            title: 'Twenty-second check',
            body: R`<p>Three quick things. Both distances are under $0.5\lambda$. The stub sign is opposite to the susceptance on the line. And for the transformer, $Z_1^2/Z_{in}$ gives back 75: $52.1^2/36.2 = 75$.</p>`
          }
        ],
        answers: [
          { label: R`(a) $d$ and stub susceptance`, value: R`$d = 0.137\lambda$ (class: 0.136), $y_s = -j0.745$, $Y_s = -j0.0099$ S` },
          { label: R`(b) stub length`, value: R`$l = 0.148\lambda$, short-circuited` },
          { label: R`(c) bonus`, value: R`$Z_1 = 52.1\ \Omega$ at $0.233\lambda$ from the load, or $Z_1 = 108.0\ \Omega$ at $0.483\lambda$` }
        ],
        yourWork: R`<p>Compare with the official solution. The two places people lose points on this problem are measuring the stub from the wrong end of the chart and stopping at $y_s$ without giving a length.</p>`
      },

      /* ---------------- 2014 P4 ---------------- */
      {
        id: 'smith-2014p4',
        kind: 'homework',
        source: 'Spring 2014 Midterm 1, P4',
        title: 'Start from a measured Γ',
        minutes: 15,
        priority: 'core',
        statement: R`<p>At the load of a $Z_0 = 50\ \Omega$ line the measured reflection coefficient is $\Gamma = 0.5j$. Chart parts must be done on the chart.</p><ol type="a"><li>Find $z_L$ and mark it A on the chart.</li><li>Draw the curve on which $|\Gamma|$ is constant.</li><li>Mark the point B that gives the SWR and read its value.</li><li>With the chart, find $\Gamma$ (magnitude and phase) and $Z_{in}$ at $0.15\lambda$ from the load.</li><li>Repeat (d) with the formulas.</li></ol>`,
        steps: [
          {
            title: 'Plot Γ directly',
            body: R`<p>The Smith chart is a picture of the $\Gamma$ plane, so you can plot a reflection coefficient with no conversion. $0.5j$ has magnitude 0.5 and angle $90^\circ$. Go straight up from the center, halfway to the rim. Then read the grid at that point to get $z_L$.</p>`,
            tex: R`z_L = \frac{1 + \Gamma}{1 - \Gamma} = \frac{1 + 0.5j}{1 - 0.5j} = 0.6 + j0.8`,
            fig: () => chart({ pts: [{ p: F.A, t: 'A: zL = 0.6 + j0.8', dx: -10, dy: -14 }], rays: [{ p: F.A, t: '0.125' }], al: 'Point A halfway up the vertical radius, reading 0.6 plus j0.8' })
          },
          {
            title: 'Constant |Γ| circle',
            body: R`<p>Compass on the center, opened to A. Every point on this circle has $|\Gamma| = 0.5$. This is the same circle you call the SWR circle in other problems.</p>`,
            fig: () => chart({ swr: 0.5, pts: [{ p: F.A, t: 'A', dx: -10, dy: -14 }], al: 'Circle of radius 0.5 about the center' })
          },
          {
            title: 'Point B and the SWR',
            body: R`<p>B is where the circle crosses the real axis on the right. Read the $r$ value there: 3. Check it against the formula, since $|\Gamma|$ is given exactly.</p>`,
            tex: R`S = \frac{1 + 0.5}{1 - 0.5} = 3`,
            fig: () => chart({ swr: 0.5, pts: [{ p: F.A, t: 'A', dx: -10, dy: -14 }, { p: [0.5, 0], t: 'B: r = 3', c: 'h', dx: 8, dy: -12 }], al: 'Point B on the right real axis where r equals 3' })
          },
          {
            title: 'Move 0.15λ toward the generator',
            body: R`<p>A sits at the top, where the WTG scale reads 0.125. Add the distance and draw a ray to the new rim reading. Mark C where the ray cuts the circle. You have gone clockwise past the right-hand end, so C is in the bottom half.</p>`,
            tex: R`\text{WTG}(C) = 0.125 + 0.150 = 0.275`,
            fig: () => chart({ swr: 0.5, pts: [{ p: F.A, t: 'A', dx: -10, dy: -14 }, { p: F.C, t: 'C', c: 'w', dx: -12, dy: 16 }], rays: [{ p: F.A, t: '0.125' }, { p: F.C, t: '0.275', c: 'w' }], arcs: [{ from: F.A, to: F.C }], al: 'Clockwise walk from A at 0.125 to C at 0.275' })
          },
          {
            title: 'Read Γ at C',
            body: R`<p>The magnitude is still 0.5 because C is on the same circle. For the angle, read the angle scale where the ray meets the rim, or subtract: every $0.5\lambda$ is $360^\circ$, so $0.15\lambda$ takes away $108^\circ$.</p>`,
            tex: R`\angle\Gamma = 90^\circ - 720^\circ(0.15) = -18^\circ \qquad \Gamma = 0.5\angle{-18^\circ}`
          },
          {
            title: 'Read z_in at C and denormalize',
            body: R`<p>C sits between the $r = 2$ and $r = 5$ circles and just past the $x = -1$ arc. The grid is crowded on this side, so readings spread out. The key read $2.6 - j1.0$, giving $130 - j50\ \Omega$. The exact point is $2.51 - j1.03$. Either one earns the credit.</p>`,
            tex: R`Z_{in} = 50\,(2.51 - j1.03) = 125.4 - j51.7\ \Omega`,
            fig: () => chart({ swr: 0.5, pts: [{ p: F.A, t: 'A', dx: -10, dy: -14 }, { p: F.C, t: 'C: zin = 2.51 − j1.03', c: 'w', dx: -14, dy: 18 }], al: 'Point C read as 2.51 minus j1.03' })
          },
          {
            title: 'Part (e): the same thing by formula',
            body: R`<p>Rotate $\Gamma_L$ by $-2\beta l$, then convert to impedance. Show $\beta l$ as its own line, because he takes points off when you jump from the formula to the number. In rectangular form $\Gamma = 0.4755 - j0.1545$.</p>`,
            tex: [R`2\beta l = 2\cdot\frac{2\pi}{\lambda}(0.15\lambda) = 0.6\pi = 108^\circ`, R`\Gamma = 0.5\,e^{j90^\circ}e^{-j108^\circ} = 0.5\,e^{-j18^\circ}`, R`Z_{in} = 50\,\frac{1 + \Gamma}{1 - \Gamma} = 50\,\frac{1.4755 - j0.1545}{0.5245 + j0.1545} = 125.4 - j51.7\ \Omega`]
          },
          {
            title: 'Twenty-second check',
            body: R`<p>The chart answer and the formula answer agree, which is the validation he asked for. Also: $|\Gamma|$ stayed 0.5, C is in the bottom half and the reactance is negative, and the SWR of 3 is real and above 1.</p>`
          }
        ],
        answers: [
          { label: R`(a) $z_L$`, value: R`$0.6 + j0.8$ (so $Z_L = 30 + j40\ \Omega$)` },
          { label: R`(b) curve`, value: R`circle about the center through A, $|\Gamma| = 0.5$` },
          { label: R`(c) SWR`, value: R`$3$, at the right-hand real-axis crossing` },
          { label: R`(d) at $0.15\lambda$`, value: R`$\Gamma = 0.5\angle{-18^\circ}$, $Z_{in} \approx 125 - j52\ \Omega$ (key's reading: $130 - j50$)` },
          { label: R`(e) by formula`, value: R`$\Gamma = 0.5e^{-j18^\circ}$, $Z_{in} = 125.4 - j51.7\ \Omega$` }
        ]
      },

      /* ---------------- 2018 P3 ---------------- */
      {
        id: 'smith-2018p3',
        kind: 'homework',
        source: 'Spring 2018 Midterm 1, P3',
        title: 'Full analysis, transformer, shunt element',
        minutes: 25,
        priority: 'core',
        statement: R`<p>A lossless line with $Z_0 = 75\ \Omega$ ends in $Z_L = 100 - j50\ \Omega$. On your final, do this on the chart.</p><ol type="a"><li>Find $z_L$ and $y_L$.</li><li>Find $\Gamma$ at the load.</li><li>Find the SWR.</li><li>Find $Z_{in}$ at $0.3\lambda$ from the load.</li><li>Match with a quarter-wave section of impedance $Z_1$. Find $Z_1$ and where it goes.</li><li>Match with a single shunt lumped element a distance $d$ from the load. Find $d$ and the element impedance $Z_s$.</li></ol>`,
        steps: [
          {
            title: 'Normalize, plot, and flip',
            body: R`<p>Divide by 75. The point A is in the bottom half between the $r = 1$ and $r = 2$ circles. Draw the SWR circle and go straight across for the admittance point B. The numbers for B come out clean, which is a good sign you divided correctly.</p>`,
            tex: [R`z_L = \frac{100 - j50}{75} = 1.333 - j0.667`, R`y_L = 0.6 + j0.3`],
            fig: () => chart({ swr: E8.rho, pts: [{ p: E8.A, t: 'A: zL', dx: 8, dy: 18 }, { p: E8.Y, t: 'B: yL = 0.6 + j0.3', c: 'h', dx: -6, dy: -14 }], rays: [{ p: E8.A, t: '0.316' }, { p: E8.Y, t: '0.066', c: 'h' }], al: 'Load impedance A and admittance B with their rim readings' })
          },
          {
            title: 'Γ at the load',
            body: R`<p>Magnitude: ruler distance from center to A divided by the chart radius. Angle: where the ray through A meets the angle scale. A is below the axis, so the angle is negative. The key writes $47.4^\circ$ and the exact value is $47.5^\circ$.</p>`,
            tex: R`\Gamma_L = \frac{z_L - 1}{z_L + 1} = 0.307\angle{-47.5^\circ}`
          },
          {
            title: 'SWR',
            body: R`<p>Read the right-hand real-axis crossing of the circle, a little under 1.9. Or compute it from $|\Gamma|$ as a check.</p>`,
            tex: R`S = \frac{1 + 0.307}{1 - 0.307} = 1.89`
          },
          {
            title: 'Z_in at 0.3λ',
            body: R`<p>Start at A's reading 0.316 and add 0.3. The sum is over 0.5, so subtract 0.5. Draw the ray to 0.116 and mark C on the circle. C is in the top half, so the reactance turned positive. The key read $0.75 + j0.53$ and got $56.25 + j39.75\ \Omega$. The exact value is below.</p>`,
            tex: [R`0.316 + 0.300 = 0.616 \;\to\; 0.116`, R`z_{in} = 0.778 + j0.524 \quad\Rightarrow\quad Z_{in} = 58.4 + j39.3\ \Omega`],
            fig: () => chart({ swr: E8.rho, pts: [{ p: E8.A, t: 'A', dx: 8, dy: 18 }, { p: E8.C, t: 'C: zin', c: 'w', dx: -10, dy: -14 }], rays: [{ p: E8.A, t: '0.316' }, { p: E8.C, t: '0.116', c: 'w' }], arcs: [{ from: E8.A, to: E8.C }], al: 'Walk of 0.3 wavelengths clockwise from A to C' })
          },
          {
            title: 'Transformer: the posted key is not buildable',
            body: R`<p>The key put the section right at the load and wrote $Z_1 = \sqrt{Z_0 Z_L} = 89.1 - j21.0\ \Omega$. That is a complex characteristic impedance, and a lossless line cannot have one. The physical answer follows his review rule: walk to a place where $Z_{in}$ is real, and put the section there.</p>`,
            tex: R`\sqrt{75\,(100 - j50)} = 89.1 - j21.0\ \Omega \quad \text{(complex, so not a real line)}`
          },
          {
            title: 'Transformer: walk to the real axis',
            body: R`<p>From A at 0.316, clockwise, the first real-axis crossing is the left one at 0.5. That is a voltage minimum, where $Z_{in} = Z_0/S$. Then the square-root rule works. The other choice is the right-hand crossing, $0.434\lambda$ from the load, where $Z_{in} = 141.5\ \Omega$ and $Z_1 = 103.0\ \Omega$.</p>`,
            tex: [R`d = 0.5000 - 0.3160 = 0.184\lambda \qquad Z_{in} = \frac{75}{1.887} = 39.8\ \Omega`, R`Z_1 = \sqrt{75 \times 39.8} = 54.6\ \Omega`],
            fig: () => chart({ swr: E8.rho, pts: [{ p: E8.A, t: 'A', dx: 8, dy: 18 }, { p: [-E8.rho, 0], t: 'r = 0.53', c: 'a', dx: -8, dy: -12 }], rays: [{ p: E8.A, t: '0.316' }, { p: LEFT, t: '0.500', c: 'a' }], arcs: [{ from: E8.A, to: [-E8.rho, 0] }], al: 'Walk from A to the left real axis crossing, a voltage minimum' })
          },
          {
            title: 'Shunt element: walk y_L to g = 1',
            body: R`<p>Shunt means admittance. Start at B, WTG 0.066, and go clockwise to the $g = 1$ circle. The first crossing is $y_d = 1 + j0.646$ at WTG 0.150. The key read this as $1 + j0.7$.</p>`,
            tex: R`d = 0.1498 - 0.0660 = 0.084\lambda`,
            fig: () => chart({ y: true, hi: true, swr: E8.rho, pts: [{ p: E8.Y, t: 'yL', c: 'h', dx: -10, dy: 16 }, { p: E8.D1, t: 'yd = 1 + j0.646', c: 'a', dx: 8, dy: -14 }], rays: [{ p: E8.Y, t: '0.066', c: 'h' }, { p: E8.D1, t: '0.150', c: 'a' }], arcs: [{ from: E8.Y, to: E8.D1 }], al: 'Walk from the load admittance to the g equals 1 circle' })
          },
          {
            title: 'Shunt element: its value',
            body: R`<p>The element must supply $-j0.646$. Turn it into siemens, then invert to get the impedance the problem asks for. A negative susceptance is a positive reactance, so this is an inductor. With the key's reading of $-j0.7$ you get $j107\ \Omega$, which is why the two numbers differ.</p>`,
            tex: [R`Y_s = \frac{-j0.646}{75} = -j0.00861\ \text{S}`, R`Z_s = \frac{1}{Y_s} = +j116.2\ \Omega`]
          },
          {
            title: 'The second shunt solution',
            body: R`<p>The bottom crossing is $1 - j0.646$ at WTG 0.350. That is $d = 0.350 - 0.066 = 0.284\lambda$ with an element of $+j0.646$, which is $Z_s = -j116.2\ \Omega$, a capacitor. Give it if he asks for both or asks for a capacitor.</p>`
          },
          {
            title: 'Twenty-second check',
            body: R`<p>Add at the junction: $(1 + j0.646) + (-j0.646) = 1$. Check the transformer: $54.6^2/39.8 = 75$. And look back at part (d): moving past the voltage minimum at $0.184\lambda$ put you in the top half, so a positive reactance makes sense.</p>`
          }
        ],
        answers: [
          { label: R`(a) $z_L$, $y_L$`, value: R`$1.333 - j0.667$, $\ 0.6 + j0.3$` },
          { label: R`(b) $\Gamma$`, value: R`$0.307\angle{-47.5^\circ}$` },
          { label: R`(c) SWR`, value: R`$1.89$` },
          { label: R`(d) $Z_{in}$ at $0.3\lambda$`, value: R`$58.4 + j39.3\ \Omega$ (key's reading: $56.25 + j39.75$)` },
          { label: R`(e) transformer`, value: R`$Z_1 = 54.6\ \Omega$, placed $0.184\lambda$ from the load (or $103.0\ \Omega$ at $0.434\lambda$). The key's $89.1 - j21.0\ \Omega$ is not physical.` },
          { label: R`(f) shunt element`, value: R`$d = 0.084\lambda$, $Z_s = +j116\ \Omega$ (key: $0.0835\lambda$, $j107\ \Omega$). Other solution: $0.284\lambda$, $-j116\ \Omega$` }
        ]
      },

      /* ---------------- 2019 P4 ---------------- */
      {
        id: 'smith-2019p4',
        kind: 'homework',
        source: 'Spring 2019 Midterm 1, P4',
        title: 'Shunt element at 1 GHz',
        minutes: 18,
        priority: 'core',
        statement: R`<p>A line with $Z_0 = 50\ \Omega$ feeds a load $Z_L = 75 + j125\ \Omega$ at 1 GHz. A shunt element with admittance $Y_s$ sits a distance $d$ from the load and matches the load to the line.</p><ol type="a"><li>Find the load admittance $Y_L$.</li><li>With the chart, find the distance $d$ where the real part of the line admittance equals $Y_0$.</li><li>With the chart, find $Y_s$ in siemens.</li><li>Find the inductance or capacitance that gives this $Y_s$.</li></ol>`,
        steps: [
          {
            title: 'Normalize and plot',
            body: R`<p>Divide by 50. The point is far out in the top right, between the $r = 1$ and $r = 2$ circles and between the $x = 2$ and $x = 5$ arcs. Loads this reactive sit close to the rim, so the SWR circle is big.</p>`,
            tex: R`z_L = \frac{75 + j125}{50} = 1.5 + j2.5`,
            fig: () => chart({ swr: N9.rho, pts: [{ p: N9.A, t: 'A: zL = 1.5 + j2.5', dx: -10, dy: -12 }], rays: [{ p: N9.A, t: '0.203' }], al: 'Load point A in the upper right near the rim' })
          },
          {
            title: 'Flip to admittance and denormalize',
            body: R`<p>Straight across the center to B. Read it as $g$ and $b$: it is in the bottom left. Then part (a) wants siemens, so divide by $Z_0$ (same as multiplying by $Y_0 = 0.02$ S). The key read $0.175 - j0.29$ from the chart.</p>`,
            tex: [R`y_L = 0.176 - j0.294`, R`Y_L = \frac{0.176 - j0.294}{50} = 0.00353 - j0.00588\ \text{S}`],
            fig: () => chart({ y: true, swr: N9.rho, pts: [{ p: N9.A, t: 'zL', c: 'm', dx: -10, dy: -12 }, { p: N9.Y, t: 'B: yL', c: 'h', dx: 10, dy: 18 }], rays: [{ p: N9.Y, t: '0.453', c: 'h' }], al: 'Admittance point B opposite A, at rim reading 0.453' })
          },
          {
            title: 'Walk clockwise to g = 1',
            body: R`<p>Start at B, WTG 0.453. Going clockwise you pass the left end of the chart, where the scale resets from 0.5 to 0, and continue up to the top crossing with the $g = 1$ circle. That crossing is $y_d = 1 + j2.08$ at WTG 0.189.</p>`,
            fig: () => chart({ y: true, hi: true, swr: N9.rho, pts: [{ p: N9.Y, t: 'yL', c: 'h', dx: 10, dy: 18 }, { p: N9.D1, t: 'yd = 1 + j2.08', c: 'a', dx: -12, dy: -12 }], rays: [{ p: N9.Y, t: '0.453', c: 'h' }, { p: N9.D1, t: '0.189', c: 'a' }], arcs: [{ from: N9.Y, to: N9.D1 }], al: 'Walk from 0.453 past the left end to the g equals 1 crossing at 0.189' })
          },
          {
            title: 'd, with the wrap past 0.5',
            body: R`<p>End minus start is negative here, so add 0.5. You can also think of it in two pieces, which is how the key wrote it: from 0.453 up to 0.5, then from 0 to 0.189. The key got $0.239\lambda$ from slightly different readings.</p>`,
            tex: R`d = 0.1891 - 0.4532 + 0.5 = (0.5 - 0.4532) + 0.1891 = 0.236\lambda`
          },
          {
            title: 'Y_s in siemens',
            body: R`<p>At the junction the line shows $1 + j2.08$. The element cancels the imaginary part, so $y_s = -j2.08$. Part (c) asks for the real value, so divide by 50.</p>`,
            tex: R`Y_s = \frac{-j2.08}{50} = -j0.0416\ \text{S}`
          },
          {
            title: 'Which element, and how big',
            body: R`<p>An inductor has admittance $1/(j\omega L) = -j/(\omega L)$, which is negative imaginary. So a negative susceptance means inductor. Set the sizes equal and solve. Use $\omega = 2\pi f$, not $f$.</p>`,
            tex: [R`\omega = 2\pi(10^9) = 6.283\times10^9\ \text{rad/s}`, R`L = \frac{1}{\omega\,|B|} = \frac{1}{(6.283\times10^9)(0.0416)} = 3.82\ \text{nH}`]
          },
          {
            title: 'The capacitor version',
            body: R`<p>The other crossing is $1 - j2.08$ at WTG 0.311, so $d = 0.311 - 0.453 + 0.5 = 0.358\lambda$. Now the element supplies $+j0.0416$ S, and a positive susceptance is a capacitor with $B = \omega C$.</p>`,
            tex: R`C = \frac{B}{\omega} = \frac{0.0416}{6.283\times10^9} = 6.63\ \text{pF}`
          },
          {
            title: 'Twenty-second check',
            body: R`<p>The match line: $(1 + j2.08) + (-j2.08) = 1$. Units: nanohenries and picofarads are the normal sizes at 1 GHz, so an answer in henries or farads means a dropped power of ten. And $d$ is between 0 and $0.5\lambda$.</p>`
          }
        ],
        answers: [
          { label: R`(a) $Y_L$`, value: R`$0.00353 - j0.00588$ S ($y_L = 0.176 - j0.294$)` },
          { label: R`(b) $d$`, value: R`$0.236\lambda$ (key's reading: $0.239\lambda$)` },
          { label: R`(c) $Y_s$`, value: R`$-j0.0416$ S (key: $-j0.042$)` },
          { label: R`(d) element`, value: R`inductor, $L = 3.82$ nH. Other solution: $d = 0.358\lambda$ with $C = 6.63$ pF` }
        ]
      },

      /* ---------------- Variant 1 ---------------- */
      {
        id: 'smith-v1',
        kind: 'variant',
        source: 'Like Midterm 2 P2, inductive load',
        title: 'Inductive load on a 100 Ω line',
        minutes: 15,
        priority: 'core',
        statement: R`<p>A lossless $Z_0 = 100\ \Omega$ line is $0.2\lambda$ long and ends in $Z_L = 60 + j120\ \Omega$. Work on the chart. Readings within about $0.01\lambda$ and $0.05$ of the values here are fine.</p><ol type="a"><li>Find $z_L$ and plot it.</li><li>Find $\Gamma$ at the load, magnitude and angle.</li><li>Find the SWR.</li><li>Find $Z_{in}$ at the input of the line.</li><li>Find $Y_L$ in siemens.</li><li>How far from the load is the first voltage maximum, and what is the impedance there?</li></ol>`,
        steps: [
          {
            title: 'Normalize and plot in the top half',
            body: R`<p>Divide by 100. Positive reactance, so the point is above the real axis: a little right of the $r = 0.5$ circle and a little above the $x = 1$ arc.</p>`,
            tex: R`z_L = \frac{60 + j120}{100} = 0.6 + j1.2`,
            fig: () => chart({ pts: [{ p: V1.A, t: 'A: zL = 0.6 + j1.2', dx: -8, dy: -14 }], al: 'Load 0.6 plus j1.2 plotted in the upper half' })
          },
          {
            title: 'Circle, ray, and Γ',
            body: R`<p>Draw the SWR circle through A and the ray from the center through A to the rim. The ruler ratio gives $|\Gamma|$ and the angle scale gives the angle, positive because A is above the axis. The WTG reading is 0.151.</p>`,
            tex: R`\Gamma_L = 0.632\angle 71.6^\circ \qquad \text{WTG}(A) = 0.151`,
            fig: () => chart({ swr: V1.rho, pts: [{ p: V1.A, t: 'A', dx: -12, dy: -10 }], rays: [{ p: V1.A, t: '0.151' }], al: 'SWR circle and ray through A reading 0.151' })
          },
          {
            title: 'SWR',
            body: R`<p>Read the $r$ value at the right-hand crossing, between 2 and 5. The grid is tight there, so confirm with the formula.</p>`,
            tex: R`S = \frac{1 + 0.632}{1 - 0.632} = 4.44`
          },
          {
            title: 'Walk 0.2λ to the input',
            body: R`<p>Add the line length to A's reading and draw the ray to 0.351. The walk goes clockwise past the right-hand end, so the input point B is in the bottom half.</p>`,
            tex: R`\text{WTG}(B) = 0.151 + 0.200 = 0.351`,
            fig: () => chart({ swr: V1.rho, pts: [{ p: V1.A, t: 'A', dx: -12, dy: -10 }, { p: V1.B, t: 'B: zin', c: 'w', dx: -12, dy: 16 }], rays: [{ p: V1.A, t: '0.151' }, { p: V1.B, t: '0.351', c: 'w' }], arcs: [{ from: V1.A, to: V1.B }], al: 'Clockwise walk of 0.2 wavelengths from A to B' })
          },
          {
            title: 'Read and denormalize Z_in',
            body: R`<p>B reads $0.589 - j1.184$. Multiply by 100. It looks a lot like the load with the sign of the reactance flipped, which is a coincidence of these numbers. Do not expect it in general.</p>`,
            tex: R`Z_{in} = 100\,(0.589 - j1.184) = 58.9 - j118.4\ \Omega`
          },
          {
            title: 'Y_L',
            body: R`<p>Straight across from A through the center. Read $g$ and $b$, then divide by $Z_0$ for siemens. The admittance of an inductive load has a negative imaginary part.</p>`,
            tex: [R`y_L = 0.333 - j0.667`, R`Y_L = \frac{0.333 - j0.667}{100} = 0.00333 - j0.00667\ \text{S}`],
            fig: () => chart({ swr: V1.rho, pts: [{ p: V1.A, t: 'A: zL', dx: -12, dy: -10 }, { p: V1.Y, t: 'yL = 0.33 − j0.67', c: 'h', dx: 10, dy: 18 }], rays: [{ p: V1.A }, { p: V1.Y, c: 'h' }], al: 'Admittance point opposite A' })
          },
          {
            title: 'First voltage maximum',
            body: R`<p>The voltage is largest where the impedance is real and biggest, which is the right-hand real-axis crossing at WTG 0.250. From an inductive load that crossing comes first. The impedance there is $Z_0 S$.</p>`,
            tex: [R`d_{max} = 0.2500 - 0.1506 = 0.099\lambda`, R`Z = Z_0 S = 100(4.44) = 444\ \Omega`],
            fig: () => chart({ swr: V1.rho, pts: [{ p: V1.A, t: 'A', dx: -12, dy: -10 }, { p: [V1.rho, 0], t: 'V max, r = 4.44', c: 'a', dx: -8, dy: 18 }], rays: [{ p: V1.A, t: '0.151' }, { p: RIGHT, t: '0.250', c: 'a' }], arcs: [{ from: V1.A, to: [V1.rho, 0] }], al: 'Walk from A to the right real axis crossing, the voltage maximum' })
          },
          {
            title: 'Twenty-second check',
            body: R`<p>Use the formula for part (d): $\beta l = 72^\circ$, $\tan 72^\circ = 3.078$, and it returns $58.9 - j118.4\ \Omega$. Also $|\Gamma| = 0.632$ is under 1, the SWR is real and above 1, and the first maximum is closer than $0.25\lambda$, as it must be for an inductive load.</p>`,
            tex: R`Z_{in} = 100\,\frac{(60 + j120) + j100(3.078)}{100 + j(60 + j120)(3.078)} = 58.9 - j118.4\ \Omega`
          }
        ],
        answers: [
          { label: R`(a) $z_L$`, value: R`$0.6 + j1.2$, top half` },
          { label: R`(b) $\Gamma_L$`, value: R`$0.632\angle 71.6^\circ$` },
          { label: R`(c) SWR`, value: R`$4.44$` },
          { label: R`(d) $Z_{in}$`, value: R`$58.9 - j118.4\ \Omega$` },
          { label: R`(e) $Y_L$`, value: R`$0.00333 - j0.00667$ S` },
          { label: R`(f) first V max`, value: R`$0.099\lambda$ from the load, $Z = 444\ \Omega$` }
        ]
      },

      /* ---------------- Variant 2 ---------------- */
      {
        id: 'smith-v2',
        kind: 'variant',
        source: 'Like Midterm 2 P3, open-circuited stub',
        title: 'Match with an open stub',
        minutes: 20,
        priority: 'core',
        statement: R`<p>A $Z_0 = 50\ \Omega$ line ends in $Z_L = 25 - j50\ \Omega$. Match it with an <b>open-circuited</b> shunt stub made of the same line. Readings within about $0.01\lambda$ and $0.05$ are fine.</p><ol type="a"><li>Find $y_L$.</li><li>For the solution closest to the load, find $d$ and the stub length $l$.</li><li>Find $d$ and $l$ for the other solution.</li><li>Which solution has the shorter stub?</li></ol>`,
        steps: [
          {
            title: 'Normalize, plot, flip',
            body: R`<p>$z_L = 0.5 - j1$ goes in the bottom half. Draw the SWR circle and cross the center to get the admittance. From this point on you are in admittance, because the stub is in shunt.</p>`,
            tex: [R`z_L = \frac{25 - j50}{50} = 0.5 - j1.0`, R`y_L = 0.4 + j0.8 \qquad \text{WTG}(y_L) = 0.115`],
            fig: () => chart({ y: true, swr: V2.rho, pts: [{ p: V2.A, t: 'zL', c: 'm', dx: 10, dy: 16 }, { p: V2.Y, t: 'yL = 0.4 + j0.8', c: 'h', dx: -10, dy: -12 }], rays: [{ p: V2.Y, t: '0.115', c: 'h' }], al: 'Load admittance 0.4 plus j0.8 at rim reading 0.115' })
          },
          {
            title: 'First crossing with g = 1',
            body: R`<p>Clockwise from $y_L$, the SWR circle meets the $g = 1$ circle almost right away, at $y_d = 1 + j1.58$. Its ray reads 0.178. Subtract the readings for $d$.</p>`,
            tex: R`d_1 = 0.1782 - 0.1151 = 0.063\lambda`,
            fig: () => chart({ y: true, hi: true, swr: V2.rho, pts: [{ p: V2.Y, t: 'yL', c: 'h', dx: -12, dy: -8 }, { p: V2.D1, t: '1 + j1.58', c: 'a', dx: 12, dy: -8 }, { p: V2.D2, t: '1 − j1.58', c: 'w', dx: 12, dy: 14 }], rays: [{ p: V2.Y, t: '0.115', c: 'h' }, { p: V2.D1, t: '0.178', c: 'a' }, { p: V2.D2, t: '0.322', c: 'w' }], arcs: [{ from: V2.Y, to: V2.D1 }], al: 'Both crossings of the g equals 1 circle, with the walk to the first one' })
          },
          {
            title: 'Open stub for solution 1',
            body: R`<p>The stub must supply $y_s = -j1.58$, found on the rim at WTG 0.340. An open circuit has $y = 0$, which on the admittance chart is the left end, where the scale reads 0. So an open stub's length is just the WTG reading of its target. If you started from the right end by habit you would get $0.090\lambda$, the short-circuited answer, and it would be wrong here.</p>`,
            tex: R`l_1 = 0.3398 - 0 = 0.340\lambda`,
            fig: () => chart({ y: true, pts: [{ p: LEFT, t: 'open', c: 'i', dx: 12, dy: -14 }, { p: V2.S1, t: 'ys = −j1.58', c: 'a', dx: -8, dy: -18 }], rays: [{ p: LEFT, t: '0.000' }, { p: V2.S1, t: '0.340', c: 'a' }], rim: [{ from: 0, to: 0.3398 }], al: 'Open stub length from the left end clockwise to minus j1.58 at 0.340' })
          },
          {
            title: 'Second crossing',
            body: R`<p>Keep going clockwise to the bottom crossing, $y_d = 1 - j1.58$ at WTG 0.322. Same subtraction for $d$.</p>`,
            tex: R`d_2 = 0.3218 - 0.1151 = 0.207\lambda`
          },
          {
            title: 'Open stub for solution 2',
            body: R`<p>Now the stub supplies $+j1.58$, which is in the top half of the rim at WTG 0.160. Start from the open end at 0 again. This stub is much shorter, because a short piece of open-circuited line looks like a capacitor, and a positive susceptance is what you need.</p>`,
            tex: R`l_2 = 0.1602 - 0 = 0.160\lambda`,
            fig: () => chart({ y: true, pts: [{ p: LEFT, t: 'open', c: 'i', dx: 12, dy: 20 }, { p: V2.S2, t: 'ys = +j1.58', c: 'w', dx: -8, dy: 22 }], rays: [{ p: LEFT, t: '0.000' }, { p: V2.S2, t: '0.160', c: 'w' }], rim: [{ from: 0, to: 0.1602, c: 'w' }], al: 'Open stub length from the left end clockwise to plus j1.58 at 0.160' })
          },
          {
            title: 'Compare and answer part (d)',
            body: R`<p>Solution 1 has the stub closer to the load but the stub itself is long. Solution 2 is further out with a short stub. Read the question to see which one he wants. If it says shortest stub, give solution 2.</p>`,
            tex: [R`\text{Solution 1: } d = 0.063\lambda,\ l = 0.340\lambda`, R`\text{Solution 2: } d = 0.207\lambda,\ l = 0.160\lambda`]
          },
          {
            title: 'Twenty-second check',
            body: R`<p>Use the open-stub formula $y = +j\tan\beta l$. For solution 2, $\beta l = 360^\circ \times 0.160 = 57.7^\circ$ and $\tan 57.7^\circ = 1.58$. That is the $+j1.58$ you needed. For solution 1, $\tan(122.3^\circ) = -1.58$. Both junction sums give $y_{in} = 1$.</p>`,
            tex: R`y_s = j\tan(57.7^\circ) = +j1.58 \ \checkmark \qquad y_s = j\tan(122.3^\circ) = -j1.58 \ \checkmark`
          }
        ],
        answers: [
          { label: R`(a) $y_L$`, value: R`$0.4 + j0.8$` },
          { label: R`(b) closest to the load`, value: R`$d = 0.063\lambda$, open stub $l = 0.340\lambda$ (stub supplies $-j1.58$)` },
          { label: R`(c) other solution`, value: R`$d = 0.207\lambda$, open stub $l = 0.160\lambda$ (stub supplies $+j1.58$)` },
          { label: R`(d) shorter stub`, value: R`the second solution, $0.160\lambda$` }
        ]
      },

      /* ---------------- Variant 3 ---------------- */
      {
        id: 'smith-v3',
        kind: 'variant',
        source: 'Like the Midterm 2 bonus and 2018 P3(e)',
        title: 'Quarter-wave match, complex load',
        minutes: 12,
        priority: 'core',
        statement: R`<p>A $Z_0 = 50\ \Omega$ line ends in $Z_L = 100 + j75\ \Omega$. You will match it with a quarter-wave section of impedance $Z_1$ inserted somewhere along the line. Readings within about $0.01\lambda$ and $0.05$ are fine.</p><ol type="a"><li>Find the SWR on the line.</li><li>Find the shortest distance from the load to a point where the line impedance is purely real, and give that impedance.</li><li>Find $Z_1$ for a section inserted there.</li><li>Give the second possible position and its $Z_1$.</li></ol>`,
        steps: [
          {
            title: 'Normalize, plot, circle',
            body: R`<p>$z_L = 2 + j1.5$ is in the top half. Draw the SWR circle and the ray to the rim. The ray reads 0.209 on the WTG scale, and the right-hand crossing of the circle gives the SWR.</p>`,
            tex: [R`z_L = \frac{100 + j75}{50} = 2 + j1.5 \qquad |\Gamma| = 0.537`, R`S = \frac{1 + 0.537}{1 - 0.537} = 3.32`],
            fig: () => chart({ swr: V3.rho, pts: [{ p: V3.A, t: 'zL = 2 + j1.5', dx: -10, dy: -14 }, { p: [V3.rho, 0], t: 'SWR = 3.32', c: 'h', dx: -6, dy: 18 }], rays: [{ p: V3.A, t: '0.209' }], al: 'Load point with its SWR circle crossing the real axis at 3.32' })
          },
          {
            title: 'Why not at the load',
            body: R`<p>The load has a reactance. A quarter-wave section needs a pure resistance on its far side, or its own impedance would have to be complex. So first move along the 50 Ω line until the reactance is gone. That happens only where the circle crosses the real axis.</p>`
          },
          {
            title: 'Walk to the nearest real point',
            body: R`<p>From the top half, clockwise, the first real-axis crossing is on the right at WTG 0.250. It is close, because the load is already near that side. The impedance there is the biggest real value on the line, $Z_0 S$.</p>`,
            tex: [R`d = 0.2500 - 0.2087 = 0.041\lambda`, R`Z_{in} = Z_0 S = 50(3.324) = 166.2\ \Omega`],
            fig: () => chart({ swr: V3.rho, pts: [{ p: V3.A, t: 'zL', dx: -10, dy: -14 }, { p: [V3.rho, 0], t: 'real: r = 3.32', c: 'a', dx: -6, dy: 18 }], rays: [{ p: V3.A, t: '0.209' }, { p: RIGHT, t: '0.250', c: 'a' }], arcs: [{ from: V3.A, to: [V3.rho, 0] }], al: 'Short walk from the load to the right hand real axis crossing' })
          },
          {
            title: 'Size the section',
            body: R`<p>The section has $50\ \Omega$ on the generator side and $166.2\ \Omega$ on the load side. Its impedance is the geometric mean, which always lands between the two.</p>`,
            tex: R`Z_1 = \sqrt{50 \times 166.2} = 91.2\ \Omega`
          },
          {
            title: 'The second position',
            body: R`<p>A quarter wavelength further along is the left-hand crossing, a voltage minimum, where $Z_{in} = Z_0/S$. Add 0.25 to the first distance.</p>`,
            tex: [R`d = 0.041 + 0.250 = 0.291\lambda \qquad Z_{in} = \frac{50}{3.324} = 15.0\ \Omega`, R`Z_1 = \sqrt{50 \times 15.04} = 27.4\ \Omega`],
            fig: () => chart({ swr: V3.rho, pts: [{ p: V3.A, t: 'zL', dx: -10, dy: -14 }, { p: [V3.rho, 0], t: '166 Ω', c: 'a', dx: -6, dy: 18 }, { p: [-V3.rho, 0], t: '15.0 Ω', c: 'w', dx: 8, dy: 18 }], arcs: [{ from: [V3.rho, 0], to: [-V3.rho, 0], c: 'w' }], al: 'The two real axis crossings where a quarter wave section can go' })
          },
          {
            title: 'Twenty-second check',
            body: R`<p>For each answer, $Z_1^2/Z_{in}$ must return 50. $91.2^2/166.2 = 50$ and $27.4^2/15.04 = 50$. Also notice the two $Z_1$ values multiply to $Z_0^2 = 2500$, which is a nice way to get the second from the first.</p>`,
            tex: R`91.16 \times 27.42 = 2500 = 50^2 \ \checkmark`
          }
        ],
        answers: [
          { label: R`(a) SWR`, value: R`$3.32$` },
          { label: R`(b) nearest real point`, value: R`$0.041\lambda$ from the load, $Z_{in} = 166\ \Omega$` },
          { label: R`(c) $Z_1$`, value: R`$91.2\ \Omega$` },
          { label: R`(d) second position`, value: R`$0.291\lambda$ from the load, $Z_{in} = 15.0\ \Omega$, $Z_1 = 27.4\ \Omega$` }
        ]
      },

      /* ---------------- Mock ---------------- */
      {
        id: 'smith-mock',
        kind: 'mock',
        mockOrder: 2,
        source: 'Made-up, in the style of Midterm 2 P2 and P3',
        title: 'Analyze and match a 50 Ω line',
        minutes: 30,
        priority: 'core',
        statement: R`<p>(25 points) A lossless line with $Z_0 = 50\ \Omega$ ends in a load $Z_L = 35 - j45\ \Omega$. Solve on the Smith chart and show your construction. Formula-only answers get no credit.</p><ol type="a"><li>Find $z_L$ and plot it. (3)</li><li>Find $\Gamma$ at the load, magnitude and angle. (4)</li><li>Find the SWR. (3)</li><li>Find $Z_{in}$ at a distance $0.18\lambda$ from the load. (5)</li><li>Find the load admittance $Y_L$ in siemens. (3)</li><li>Match the load with a short-circuited shunt stub. Find the distance $d$ from the load and the stub length $l$. Give the solution with the smaller $d$. (7)</li></ol>`,
        steps: [
          {
            title: '(a) Normalize and plot',
            body: R`<p>Divide by 50 and check. The reactance is negative, so A goes in the bottom half, between the $r = 0.5$ and $r = 1$ circles and just above the $x = -1$ arc.</p>`,
            tex: R`z_L = \frac{35 - j45}{50} = 0.7 - j0.9`,
            fig: () => chart({ pts: [{ p: K.A, t: 'A: zL = 0.7 − j0.9', dx: 10, dy: 18 }], al: 'Load 0.7 minus j0.9 plotted in the lower half' })
          },
          {
            title: '(b) Circle, ray, Γ',
            body: R`<p>Draw the SWR circle through A and the ray from the center through A to the rim. Ruler ratio for the magnitude, angle scale for the angle. The angle is negative because A is in the bottom half. Note the WTG reading 0.362 for later.</p>`,
            tex: R`\Gamma_L = 0.493\angle{-80.5^\circ} \qquad \text{WTG}(A) = 0.362`,
            fig: () => chart({ swr: K.rho, pts: [{ p: K.A, t: 'A', dx: -12, dy: 14 }], rays: [{ p: K.A, t: '0.362' }], al: 'SWR circle and ray through A reading 0.362' })
          },
          {
            title: '(c) SWR',
            body: R`<p>Read the right-hand real-axis crossing of the circle, just under 3. Check with the formula.</p>`,
            tex: R`S = \frac{1 + 0.493}{1 - 0.493} = 2.95`
          },
          {
            title: '(d) Walk 0.18λ',
            body: R`<p>Add 0.18 to A's reading. The sum is past 0.5, so subtract 0.5. Draw the ray to 0.042 and mark B on the circle. You went clockwise past the left end, so B is in the top half, close to the left side.</p>`,
            tex: R`0.362 + 0.180 = 0.542 \;\to\; 0.042`,
            fig: () => chart({ swr: K.rho, pts: [{ p: K.A, t: 'A', dx: -12, dy: 14 }, { p: K.B, t: 'B: zin', c: 'w', dx: 10, dy: -12 }], rays: [{ p: K.A, t: '0.362' }, { p: K.B, t: '0.042', c: 'w' }], arcs: [{ from: K.A, to: K.B }], al: 'Clockwise walk of 0.18 wavelengths from A past the left end to B' })
          },
          {
            title: '(d) Read and denormalize',
            body: R`<p>B reads about $0.36 + j0.24$. Multiply by 50. The reactance is positive now, which matches B being above the axis.</p>`,
            tex: R`Z_{in} = 50\,(0.361 + j0.236) = 18.1 + j11.8\ \Omega`
          },
          {
            title: '(e) Admittance',
            body: R`<p>Straight across from A through the center. Read the far point as $g + jb$, then divide by 50 for siemens. This point is also the start of the stub problem, so read its WTG value now: 0.112.</p>`,
            tex: [R`y_L = 0.538 + j0.692`, R`Y_L = \frac{0.538 + j0.692}{50} = 0.0108 + j0.0138\ \text{S}`],
            fig: () => chart({ y: true, swr: K.rho, pts: [{ p: K.A, t: 'zL', c: 'm', dx: -12, dy: 14 }, { p: K.Y, t: 'yL = 0.54 + j0.69', c: 'h', dx: -10, dy: -12 }], rays: [{ p: K.Y, t: '0.112', c: 'h' }], al: 'Load admittance opposite A at rim reading 0.112' })
          },
          {
            title: '(f) Walk to g = 1 and get d',
            body: R`<p>Stay in admittance. Clockwise from $y_L$, the first crossing with the $g = 1$ circle is $y_d = 1 + j1.13$ at WTG 0.166. This is the smaller $d$, so it is the one he asked for.</p>`,
            tex: R`d = 0.1660 - 0.1119 = 0.054\lambda`,
            fig: () => chart({ y: true, hi: true, swr: K.rho, pts: [{ p: K.Y, t: 'yL', c: 'h', dx: -12, dy: -8 }, { p: K.D1, t: 'yd = 1 + j1.13', c: 'a', dx: 12, dy: -10 }], rays: [{ p: K.Y, t: '0.112', c: 'h' }, { p: K.D1, t: '0.166', c: 'a' }], arcs: [{ from: K.Y, to: K.D1 }], al: 'Short walk from the load admittance to the g equals 1 circle' })
          },
          {
            title: '(f) Stub length',
            body: R`<p>The stub supplies $y_s = -j1.13$, on the bottom of the rim at WTG 0.365. It is short-circuited, and on the admittance chart the short is the right end at 0.250. Walk clockwise from there and subtract.</p>`,
            tex: R`l = 0.3650 - 0.2500 = 0.115\lambda`,
            fig: () => chart({ y: true, pts: [{ p: RIGHT, t: 'short', c: 'i', dx: -10, dy: -14 }, { p: K.S1, t: 'ys = −j1.13', c: 'a', dx: 10, dy: -18 }], rays: [{ p: RIGHT, t: '0.250' }, { p: K.S1, t: '0.365', c: 'a' }], rim: [{ from: 0.25, to: 0.365 }], al: 'Stub length from the short at 0.25 clockwise to minus j1.13 at 0.365' })
          },
          {
            title: 'Verify and box the answers',
            body: R`<p>Junction sum: $(1 + j1.13) + (-j1.13) = 1$, so $\Gamma = 0$. Formula check on the stub: a short-circuited stub has $y = -j\cot\beta l$, and $\cot(360^\circ \times 0.115) = \cot 41.4^\circ = 1.13$. Formula check on (d): $\beta l = 64.8^\circ$, $\tan = 2.125$, and the $Z_{in}$ formula returns $18.1 + j11.8\ \Omega$. For reference, the other match is $d = 0.222\lambda$ with $l = 0.385\lambda$.</p>`,
            tex: R`y_s = -j\cot(41.4^\circ) = -j1.13 \ \checkmark`
          }
        ],
        answers: [
          { label: R`(a) $z_L$`, value: R`$0.7 - j0.9$, bottom half` },
          { label: R`(b) $\Gamma_L$`, value: R`$0.493\angle{-80.5^\circ}$` },
          { label: R`(c) SWR`, value: R`$2.95$` },
          { label: R`(d) $Z_{in}$ at $0.18\lambda$`, value: R`$18.1 + j11.8\ \Omega$` },
          { label: R`(e) $Y_L$`, value: R`$0.0108 + j0.0138$ S ($y_L = 0.538 + j0.692$)` },
          { label: R`(f) stub match`, value: R`$d = 0.054\lambda$, short-circuited stub $l = 0.115\lambda$ (stub supplies $-j1.13$, or $-j0.0227$ S)` }
        ]
      }
    ]
  });
})();
