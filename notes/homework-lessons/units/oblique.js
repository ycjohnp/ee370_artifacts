// units/oblique.js  (EE 370 Learn the Homework: oblique incidence)
// Every number here comes from checks/oblique_check.py.
(function () {
  const R = String.raw;

  /* ---------- figure helpers ---------- */
  const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const K = 'var(--accent)', E = 'var(--e)', H = 'var(--h)', M = 'var(--muted)', INK = 'var(--ink)';
  function arrow(x1, y1, x2, y2, col, w, dash) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10, s = 0.42;
    const bx = x2 - 6 * Math.cos(a), by = y2 - 6 * Math.sin(a);
    const p = [[x2, y2], [x2 - L * Math.cos(a - s), y2 - L * Math.sin(a - s)], [x2 - L * Math.cos(a + s), y2 - L * Math.sin(a + s)]];
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="' + dash + '"' : ''}/>` +
      `<polygon points="${p.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ')}" fill="${col}"/>`;
  }
  function centered(cx, cy, dx, dy, len, col) {
    return arrow(cx - dx * len / 2, cy - dy * len / 2, cx + dx * len / 2, cy + dy * len / 2, col, 3);
  }
  function outSym(x, y, col) {
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="var(--card)" stroke="${col}" stroke-width="2.5"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.8" fill="${col}"/>`;
  }
  function inSym(x, y, col) {
    const d = 5;
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="var(--card)" stroke="${col}" stroke-width="2.5"/>` +
      `<line x1="${f1(x - d)}" y1="${f1(y - d)}" x2="${f1(x + d)}" y2="${f1(y + d)}" stroke="${col}" stroke-width="2.2"/>` +
      `<line x1="${f1(x - d)}" y1="${f1(y + d)}" x2="${f1(x + d)}" y2="${f1(y - d)}" stroke="${col}" stroke-width="2.2"/>`;
  }
  function lab(x, y, base, sup, col, anchor) {
    return `<text x="${f1(x)}" y="${f1(y)}" fill="${col}" font-size="14" font-weight="600" text-anchor="${anchor || 'middle'}">${base}<tspan dy="-6" font-size="10.5">${sup}</tspan></text>`;
  }
  function sub(x, y, base, s, col, anchor) {
    return `<text x="${f1(x)}" y="${f1(y)}" fill="${col}" font-size="13" text-anchor="${anchor || 'middle'}">${base}<tspan dy="4" font-size="10">${s}</tspan></text>`;
  }

  // Plane of incidence: z to the right (the normal), x up (along the boundary), y out of the page.
  // o.rays: any of 'i','r','t'. o.pol: 'perp' | 'par' | undefined (no fields). o.brewster: mark the missing reflected ray.
  function poi(o) {
    const ti = o.ti * Math.PI / 180, tt = o.tt * Math.PI / 180;
    const ox = 260, oy = 165, L = 140;
    const ci = Math.cos(ti), si = Math.sin(ti), ct = Math.cos(tt), st = Math.sin(tt);
    const has = (c) => (o.rays || 'irt').indexOf(c) >= 0;
    const pI = (f) => [ox - f * L * ci, oy + f * L * si];
    const pR = (f) => [ox - f * L * ci, oy - f * L * si];
    const pT = (f) => [ox + f * L * ct, oy - f * L * st];
    let s = `<svg viewBox="0 0 520 340" role="img" aria-label="${o.aria}">`;
    s += `<rect x="260" y="14" width="246" height="298" fill="var(--accent)" fill-opacity="0.09"/>`;
    s += `<line x1="40" y1="${oy}" x2="486" y2="${oy}" stroke="${M}" stroke-width="1.3" stroke-dasharray="5 5"/>`;
    s += arrow(486, oy, 498, oy, M, 1.3);
    s += `<text x="500" y="${oy - 8}" fill="${M}" font-size="13" text-anchor="end">z (normal)</text>`;
    s += `<line x1="260" y1="312" x2="260" y2="22" stroke="${INK}" stroke-width="2.2"/>`;
    s += arrow(260, 30, 260, 14, INK, 2.2);
    s += `<text x="268" y="26" fill="${M}" font-size="13">x</text>`;
    s += `<text x="268" y="306" fill="${M}" font-size="12">boundary, z = 0</text>`;
    s += `<text x="16" y="28" fill="${INK}" font-size="13">${o.m1 || 'Medium 1, z &lt; 0'}</text>`;
    s += `<text x="504" y="28" fill="${INK}" font-size="13" text-anchor="end">${o.m2 || 'Medium 2, z &gt; 0'}</text>`;
    const a = pI(1), b = pR(1), c = pT(1), r = 40, rl = r + 17;
    if (has('i')) {
      s += arrow(a[0], a[1], ox, oy, K, 2.4) + sub(a[0] - 12, a[1] + 14, 'k', 'i', K);
      s += `<path d="M ${ox - r} ${oy} A ${r} ${r} 0 0 0 ${f1(ox - r * ci)} ${f1(oy + r * si)}" fill="none" stroke="${M}" stroke-width="1.4"/>`;
      s += sub(ox - rl * Math.cos(ti / 2), oy + rl * Math.sin(ti / 2) + 4, 'θ', 'i', M);
    }
    if (has('r')) {
      s += arrow(ox, oy, b[0], b[1], K, 2.4) + sub(b[0] - 12, b[1] - 6, 'k', 'r', K);
      s += `<path d="M ${ox - r} ${oy} A ${r} ${r} 0 0 1 ${f1(ox - r * ci)} ${f1(oy - r * si)}" fill="none" stroke="${M}" stroke-width="1.4"/>`;
      s += sub(ox - rl * Math.cos(ti / 2), oy - rl * Math.sin(ti / 2) + 4, 'θ', 'r', M);
    }
    if (has('t')) {
      s += arrow(ox, oy, c[0], c[1], K, 2.4) + sub(c[0] + 12, c[1] - 6, 'k', 't', K);
      s += `<path d="M ${ox + r} ${oy} A ${r} ${r} 0 0 0 ${f1(ox + r * ct)} ${f1(oy - r * st)}" fill="none" stroke="${M}" stroke-width="1.4"/>`;
      s += sub(ox + rl * Math.cos(tt / 2), oy - rl * Math.sin(tt / 2) + 4, 'θ', 't', M);
    }
    if (o.brewster) {
      // where the reflected ray would be, and the right angle it makes with the transmitted ray
      s += `<line x1="${ox}" y1="${oy}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${M}" stroke-width="1.6" stroke-dasharray="3 6"/>`;
      s += `<text x="${f1(b[0] + 4)}" y="${f1(b[1] - 8)}" fill="${M}" font-size="12.5" text-anchor="middle">no reflected ray</text>`;
      const q = 16, u = [-ci, -si], v = [ct, -st];
      s += `<path d="M ${f1(ox + q * u[0])} ${f1(oy + q * u[1])} L ${f1(ox + q * (u[0] + v[0]))} ${f1(oy + q * (u[1] + v[1]))} L ${f1(ox + q * v[0])} ${f1(oy + q * v[1])}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
      s += `<text x="${ox + 10}" y="${oy - 44}" fill="${INK}" font-size="12.5">90°</text>`;
    }
    const mI = pI(0.62), mR = pR(0.62), mT = pT(0.62), sI = pI(0.86), sR = pR(0.86), sT = pT(0.86), len = 40;
    function vec(m, dx, dy, col, base, sup, side) {
      const tx = m[0] + side * dx * (len / 2 + 13), ty = m[1] + side * dy * (len / 2 + 13) + 5;
      return centered(m[0], m[1], dx, dy, len, col) + lab(tx, ty, base, sup, col);
    }
    const sideFor = (m, dx) => (m[0] + dx * (len / 2 + 13) > ox - 24 ? -1 : 1);
    if (o.pol === 'perp') {
      if (has('i')) s += vec(mI, si, ci, H, 'H', 'i', sideFor(mI, si)) + outSym(sI[0], sI[1], E) + lab(sI[0] - 14, sI[1] + 5, 'E', 'i', E, 'end');
      if (has('r')) s += vec(mR, si, -ci, H, 'H', 'r', sideFor(mR, si)) + outSym(sR[0], sR[1], E) + lab(sR[0] - 14, sR[1] + 5, 'E', 'r', E, 'end');
      if (has('t')) s += vec(mT, st, ct, H, 'H', 't', -1) + outSym(sT[0], sT[1], E) + lab(sT[0] + 6, sT[1] + 26, 'E', 't', E, 'middle');
    } else if (o.pol === 'par') {
      if (has('i')) s += vec(mI, -si, -ci, E, 'E', 'i', 1) + outSym(sI[0], sI[1], H) + lab(sI[0] - 14, sI[1] + 5, 'H', 'i', H, 'end');
      if (has('r')) s += vec(mR, si, -ci, E, 'E', 'r', sideFor(mR, si)) + inSym(sR[0], sR[1], H) + lab(sR[0] - 14, sR[1] + 5, 'H', 'r', H, 'end');
      if (has('t')) s += vec(mT, -st, -ct, E, 'E', 't', 1) + outSym(sT[0], sT[1], H) + lab(sT[0] + 6, sT[1] + 26, 'H', 't', H, 'middle');
    }
    if (o.caption) s += `<text x="16" y="332" fill="${M}" font-size="12">${o.caption}</text>`;
    return s + '</svg>';
  }

  const CAP_PERP = 'Dot in a circle: out of the page (+y). Drawn for positive amplitudes.';
  const CAP_PAR = 'Dot: out of the page (+y). Cross: into the page (−y). Drawn for positive amplitudes.';

  const figSetup = poi({ ti: 35, tt: 20, rays: 'i', m1: 'Medium 1, z &lt; 0', m2: 'Medium 2, z &gt; 0',
    caption: 'The page is the x-z plane, which is the plane of incidence. y points out of the page.',
    aria: 'The boundary is a vertical line at z equals 0. Medium 1 is on the left, medium 2 on the right. The z axis is the normal. One ray comes in from the lower left and meets the boundary. The angle theta i is drawn between the ray and the normal.' });
  const figSnell1 = poi({ ti: 45, tt: 30, rays: 'irt', m1: 'Air, n = 1', m2: 'εr = 2, n = 1.414',
    caption: 'θi = 45°, θr = 45°, θt = 30°. The transmitted ray is closer to the normal.',
    aria: 'A ray in air hits the boundary at 45 degrees from the normal. The reflected ray leaves at 45 degrees. The transmitted ray in the denser medium is at 30 degrees, closer to the normal.' });
  const figPerp = poi({ pol: 'perp', ti: 40, tt: 24, rays: 'irt', m1: 'Medium 1 (η₁)', m2: 'Medium 2 (η₂)', caption: CAP_PERP,
    aria: 'Perpendicular polarization. All three electric fields point out of the page along y. Each magnetic field lies in the page at a right angle to its ray.' });
  const figPerpI = poi({ pol: 'perp', ti: 40, tt: 24, rays: 'i', m1: 'Medium 1 (η₁)', m2: 'Medium 2 (η₂)', caption: CAP_PERP,
    aria: 'Perpendicular polarization, incident wave only. The electric field points out of the page along y. The magnetic field lies in the page, pointing down and to the right, at a right angle to the ray.' });
  const figPerpIR = poi({ pol: 'perp', ti: 40, tt: 24, rays: 'ir', m1: 'Medium 1 (η₁)', m2: 'Medium 2 (η₂)', caption: CAP_PERP,
    aria: 'Perpendicular polarization, incident and reflected waves. Both electric fields point out of the page. The reflected magnetic field lies in the page, pointing up and to the right for a positive amplitude.' });
  const figPar = poi({ pol: 'par', ti: 40, tt: 24, rays: 'irt', m1: 'Medium 1 (η₁)', m2: 'Medium 2 (η₂)', caption: CAP_PAR,
    aria: 'Parallel polarization. The electric fields lie in the page at right angles to their rays. The incident and transmitted magnetic fields point out of the page and the reflected magnetic field points into the page.' });
  const figParI = poi({ pol: 'par', ti: 40, tt: 24, rays: 'i', m1: 'Medium 1 (η₁)', m2: 'Medium 2 (η₂)', caption: CAP_PAR,
    aria: 'Parallel polarization, incident wave only. The magnetic field points out of the page along y. The electric field lies in the page, pointing up and to the left, at a right angle to the ray.' });
  const figBrew = poi({ ti: 60, tt: 30, rays: 'it', brewster: true, m1: 'Air', m2: 'εr = 3',
    caption: 'Parallel polarization at θi = θB = 60°. Everything goes through, at θt = 30°.',
    aria: 'A parallel polarized ray hits the boundary at the Brewster angle of 60 degrees. There is no reflected ray. The transmitted ray is at 30 degrees and makes a right angle with the direction the reflected ray would have had.' });

  // Lesson 1: the wave vector as a right triangle sitting on the incident ray.
  function figKTri(numbers) {
    const ox = 300, oy = 150, th = 22.62 * Math.PI / 180, L = 230, ax = ox - L * Math.cos(th), ay = oy + L * Math.sin(th);
    const kl = 130, tx = ax + kl * Math.cos(th), ty = ay - kl * Math.sin(th);
    let s = `<svg viewBox="0 0 520 292" role="img" aria-label="The wave vector k drawn along the incident ray as the long side of a right triangle. The side along z is k z equals 12, the side along x is k x equals 5, the long side is k 1 equals 13. The angle between k and the z direction is theta i.">`;
    s += `<rect x="${ox}" y="14" width="206" height="246" fill="var(--accent)" fill-opacity="0.09"/>`;
    s += `<line x1="40" y1="${oy}" x2="490" y2="${oy}" stroke="${M}" stroke-width="1.3" stroke-dasharray="5 5"/>`;
    s += `<text x="500" y="${oy - 8}" fill="${M}" font-size="13" text-anchor="end">z (normal)</text>`;
    s += `<line x1="${ox}" y1="260" x2="${ox}" y2="22" stroke="${INK}" stroke-width="2.2"/>` + arrow(ox, 30, ox, 14, INK, 2.2);
    s += `<text x="${ox + 8}" y="26" fill="${M}" font-size="13">x</text>`;
    s += `<line x1="${f1(ax)}" y1="${f1(ay)}" x2="${ox}" y2="${oy}" stroke="${M}" stroke-width="1.4"/>`;
    // components first, then k on top
    s += arrow(ax, ay, tx, ay, E, 2.4) + arrow(tx, ay, tx, ty, H, 2.4) + arrow(ax, ay, tx, ty, K, 3.2);
    s += `<path d="M ${f1(ax + 52)} ${f1(ay)} A 52 52 0 0 0 ${f1(ax + 52 * Math.cos(th))} ${f1(ay - 52 * Math.sin(th))}" fill="none" stroke="${M}" stroke-width="1.4"/>`;
    s += sub(ax + 70, ay - 8, 'θ', 'i', M);
    if (numbers) {
      s += `<text x="${f1((ax + tx) / 2)}" y="${f1(ay + 20)}" fill="${E}" font-size="13" text-anchor="middle">k<tspan dy="4" font-size="10">z</tspan><tspan dy="-4"> = 12 (the number next to z)</tspan></text>`;
      s += `<text x="${f1(tx + 8)}" y="${f1((ay + ty) / 2 + 12)}" fill="${H}" font-size="13">k<tspan dy="4" font-size="10">x</tspan><tspan dy="-4"> = 5</tspan></text>`;
      s += `<text x="40" y="${f1(ty - 8)}" fill="${K}" font-size="14" font-weight="600">k₁ = √(5² + 12²) = 13</text>`;
    } else {
      s += sub((ax + tx) / 2, ay + 20, 'k', 'z', E) + sub(tx + 16, (ay + ty) / 2 + 6, 'k', 'x', H);
      s += `<text x="${f1((ax + tx) / 2 - 14)}" y="${f1((ay + ty) / 2 - 12)}" fill="${K}" font-size="14" font-weight="600" text-anchor="end">k₁</text>`;
    }
    s += `<text x="16" y="282" fill="${M}" font-size="12">Example: exponent −j(5x + 12z). The triangle sits on the incident ray.</text>`;
    return s + '</svg>';
  }

  // Lesson 2: two stacked layers, drawn like the homework figure (boundaries horizontal, normal vertical).
  function figLayers(showShift) {
    const x0 = 150, yT = 58, h1 = 88, h2 = 66, t1 = Math.PI / 4, t2 = Math.PI / 6, t3 = 24.0948 * Math.PI / 180;
    const yM = yT + h1, yB = yM + h2, x1 = x0 + h1 * Math.tan(t2), x2 = x1 + h2 * Math.tan(t3);
    let s = `<svg viewBox="0 0 520 300" role="img" aria-label="A ray comes down through air at 45 degrees from the vertical normal, enters a 4 centimeter layer with relative permittivity 2 where it travels at 30 degrees, then a 3 centimeter layer with relative permittivity 3 where it travels at 24.1 degrees, and leaves into air at 45 degrees.${showShift ? ' The sideways shift is 2.31 centimeters in the first layer and 1.34 centimeters in the second, 3.65 centimeters in total.' : ''}">`;
    s += `<rect x="20" y="${yT}" width="480" height="${h1}" fill="var(--accent)" fill-opacity="0.13"/>`;
    s += `<rect x="20" y="${yM}" width="480" height="${h2}" fill="var(--warn)" fill-opacity="0.14"/>`;
    [yT, yM, yB].forEach((y) => { s += `<line x1="20" y1="${y}" x2="500" y2="${y}" stroke="${INK}" stroke-width="1.6"/>`; });
    s += `<text x="492" y="38" fill="${INK}" font-size="13" text-anchor="end">Air, n = 1</text>`;
    s += `<text x="492" y="${yT + 48}" fill="${INK}" font-size="13" text-anchor="end">εr = 2, 4 cm thick</text>`;
    s += `<text x="492" y="${yM + 38}" fill="${INK}" font-size="13" text-anchor="end">εr = 3, 3 cm thick</text>`;
    s += `<text x="492" y="${yB + 24}" fill="${INK}" font-size="13" text-anchor="end">Air</text>`;
    s += `<line x1="${x0}" y1="12" x2="${x0}" y2="${yB + 30}" stroke="${M}" stroke-width="1.2" stroke-dasharray="5 5"/>`;
    s += arrow(x0 - 44, yT - 44, x0, yT, K, 2.6) + arrow(x0, yT, x1, yM, K, 2.6) + arrow(x1, yM, x2, yB, K, 2.6) + arrow(x2, yB, x2 + 30, yB + 30, K, 2.6);
    s += `<text x="${x0 - 50}" y="30" fill="${M}" font-size="13" text-anchor="end">θ₁ = 45°</text>`;
    s += `<text x="${f1(x0 + 44)}" y="${yT + 30}" fill="${M}" font-size="13">θ₂ = 30°</text>`;
    s += `<text x="${f1(x1 + 34)}" y="${yM + 24}" fill="${M}" font-size="13">θ₃ = 24.1°</text>`;
    s += `<text x="${f1(x2 + 40)}" y="${yB + 22}" fill="${M}" font-size="13">θ₄ = 45°</text>`;
    if (showShift) {
      const yD = yB + 44;
      s += `<line x1="${f1(x1)}" y1="${yM}" x2="${f1(x1)}" y2="${yD + 6}" stroke="${M}" stroke-width="1.1" stroke-dasharray="3 4"/>`;
      s += `<line x1="${f1(x2)}" y1="${yB}" x2="${f1(x2)}" y2="${yD + 6}" stroke="${M}" stroke-width="1.1" stroke-dasharray="3 4"/>`;
      s += `<line x1="${x0}" y1="${yD}" x2="${f1(x2)}" y2="${yD}" stroke="${INK}" stroke-width="1.6"/>`;
      [x0, x1, x2].forEach((x) => { s += `<line x1="${f1(x)}" y1="${yD - 6}" x2="${f1(x)}" y2="${yD + 6}" stroke="${INK}" stroke-width="1.6"/>`; });
      s += `<text x="${f1((x0 + x1) / 2)}" y="${yD - 9}" fill="${INK}" font-size="12" text-anchor="middle">2.31</text>`;
      s += `<text x="${f1((x1 + x2) / 2)}" y="${yD - 9}" fill="${INK}" font-size="12" text-anchor="middle">1.34</text>`;
      s += `<text x="${f1((x0 + x2) / 2)}" y="${yD + 24}" fill="${INK}" font-size="13" font-weight="600" text-anchor="middle">total shift = 3.65 cm</text>`;
    } else {
      s += `<text x="20" y="${yB + 62}" fill="${M}" font-size="12">The normal is vertical here, the way the homework draws it.</text>`;
    }
    return s + '</svg>';
  }

  /* ---------- labs ---------- */
  const fx = (v, n) => (Math.abs(v) < 0.5 * Math.pow(10, -n) ? 0 : v).toFixed(n);
  function row(k, v) { return '<div><b style="text-transform:none">' + k + '</b><span>' + v + '</span></div>'; }

  function mountSnell(el) {
    el.innerHTML =
      '<div class="btnrow"><span class="muted small">The wave starts in</span>' +
      '<button type="button" class="btn small" id="oblique-sn-air" aria-pressed="true">air</button>' +
      '<button type="button" class="btn small" id="oblique-sn-dense" aria-pressed="false">the dense side</button></div>' +
      '<div id="oblique-sn-fig"></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>Angle of incidence θi</span><output id="oblique-sn-ti-o"></output><input type="range" id="oblique-sn-ti" min="0" max="89" step="1" value="40"></label>' +
      '<label class="ctrl"><span>εr of the dense side</span><output id="oblique-sn-er-o"></output><input type="range" id="oblique-sn-er" min="1.2" max="9" step="0.05" value="2.25"></label>' +
      '</div><div class="readout" id="oblique-sn-out"></div>';
    const $ = (id) => el.querySelector('#oblique-sn-' + id);
    let fromAir = true;
    function draw() {
      const tiDeg = Number($('ti').value), er = Number($('er').value), ti = tiDeg * Math.PI / 180;
      const nd = Math.sqrt(er), n1 = fromAir ? 1 : nd, n2 = fromAir ? nd : 1;
      const sT = n1 * Math.sin(ti) / n2, ok = sT <= 1, tt = ok ? Math.asin(sT) : 0;
      const ox = 260, oy = 150, L = 122, ci = Math.cos(ti), si = Math.sin(ti);
      let s = '<svg viewBox="0 0 520 300" role="img" aria-label="Incident, reflected and transmitted rays at a flat boundary for the chosen angle and permittivity">';
      s += `<rect x="${fromAir ? 260 : 14}" y="14" width="246" height="272" fill="var(--accent)" fill-opacity="0.11"/>`;
      s += `<line x1="30" y1="${oy}" x2="490" y2="${oy}" stroke="${M}" stroke-width="1.3" stroke-dasharray="5 5"/>`;
      s += `<text x="500" y="${oy - 8}" fill="${M}" font-size="15" text-anchor="end">z (normal)</text>`;
      s += `<line x1="260" y1="286" x2="260" y2="14" stroke="${INK}" stroke-width="2.2"/>`;
      s += `<text x="20" y="32" fill="${INK}" font-size="15">Medium 1: ${fromAir ? 'air' : 'εr = ' + fx(er, 2)}, n = ${fx(n1, 3)}</text>`;
      s += `<text x="500" y="32" fill="${INK}" font-size="15" text-anchor="end">Medium 2: ${fromAir ? 'εr = ' + fx(er, 2) : 'air'}, n = ${fx(n2, 3)}</text>`;
      s += arrow(ox - L * ci, oy + L * si, ox, oy, K, 2.6);
      s += arrow(ox, oy, ox - L * ci, oy - L * si, M, 1.8);
      const r = 38;
      if (tiDeg > 3) {
        s += `<path d="M ${ox - r} ${oy} A ${r} ${r} 0 0 0 ${f1(ox - r * ci)} ${f1(oy + r * si)}" fill="none" stroke="${M}" stroke-width="1.4"/>`;
        s += sub(ox - (r + 16) * Math.cos(ti / 2), oy + (r + 16) * Math.sin(ti / 2) + 4, 'θ', 'i', M);
      }
      if (ok) {
        const ct = Math.cos(tt), st = Math.sin(tt);
        s += arrow(ox, oy, ox + L * ct, oy - L * st, K, 2.6);
        if (tt > 0.06) {
          s += `<path d="M ${ox + r} ${oy} A ${r} ${r} 0 0 0 ${f1(ox + r * ct)} ${f1(oy - r * st)}" fill="none" stroke="${M}" stroke-width="1.4"/>`;
          s += sub(ox + (r + 16) * Math.cos(tt / 2), oy - (r + 16) * Math.sin(tt / 2) + 4, 'θ', 't', M);
        }
      } else {
        s += `<text x="383" y="${oy - 40}" fill="var(--bad)" font-size="16" font-weight="600" text-anchor="middle">No transmitted ray</text>`;
        s += `<text x="383" y="${oy - 22}" fill="${M}" font-size="14" text-anchor="middle">sin θt would be ${fx(sT, 2)}, bigger than 1</text>`;
      }
      s += `<text x="20" y="282" fill="${M}" font-size="14">Thin gray ray: the reflection, always at θr = θi.</text>`;
      $('fig').innerHTML = s + '</svg>';
      $('ti-o').textContent = tiDeg + '°';
      $('er-o').textContent = fx(er, 2);
      const bend = !ok ? 'all reflected' : tiDeg === 0 ? 'straight through' : fromAir ? 'toward the normal' : 'away from the normal';
      $('out').innerHTML =
        row('n₁ sin θi', fx(n1, 3) + ' × ' + fx(si, 3) + ' = ' + fx(n1 * si, 3)) +
        row('sin θt = n₁ sin θi / n₂', ok ? fx(sT, 3) : fx(sT, 3) + ' (not allowed)') +
        row('θt', ok ? fx(tt * 180 / Math.PI, 1) + '°' : 'none') +
        row('The ray bends', bend) +
        row('Critical angle', fromAir ? 'none on this side' : fx(Math.asin(1 / nd) * 180 / Math.PI, 1) + '°');
    }
    function side(a) { fromAir = a; $('air').setAttribute('aria-pressed', String(a)); $('dense').setAttribute('aria-pressed', String(!a)); draw(); }
    $('air').addEventListener('click', function () { side(true); });
    $('dense').addEventListener('click', function () { side(false); });
    $('ti').addEventListener('input', draw); $('er').addEventListener('input', draw);
    draw();
  }

  function gammas(ti, er) {
    const e1 = 377, e2 = 377 / Math.sqrt(er), ci = Math.cos(ti), st = Math.sin(ti) / Math.sqrt(er), ct = Math.sqrt(1 - st * st);
    const gp = (e2 * ci - e1 * ct) / (e2 * ci + e1 * ct), gl = (e2 * ct - e1 * ci) / (e2 * ct + e1 * ci);
    return { tt: Math.asin(st), gp: gp, tp: 1 + gp, gl: gl, tl: (1 + gl) * ci / ct };
  }
  function mountGamma(el) {
    el.innerHTML =
      '<div id="oblique-gm-fig"></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>Angle of incidence θi</span><output id="oblique-gm-ti-o"></output><input type="range" id="oblique-gm-ti" min="0" max="89" step="1" value="40"></label>' +
      '<label class="ctrl"><span>εr of medium 2 (medium 1 is air)</span><output id="oblique-gm-er-o"></output><input type="range" id="oblique-gm-er" min="1.2" max="10" step="0.1" value="4"></label>' +
      '</div><div class="readout" id="oblique-gm-out"></div>';
    const $ = (id) => el.querySelector('#oblique-gm-' + id);
    const X0 = 48, X1 = 500, Y0 = 22, Y1 = 250;
    const px = (deg) => X0 + (X1 - X0) * deg / 90, py = (g) => Y0 + (Y1 - Y0) * (1 - g) / 2;
    function draw() {
      const tiDeg = Number($('ti').value), er = Number($('er').value);
      const cur = gammas(tiDeg * Math.PI / 180, er), tb = Math.atan(Math.sqrt(er)) * 180 / Math.PI;
      let s = '<svg viewBox="0 0 520 300" role="img" aria-label="Reflection coefficients for perpendicular and parallel polarization plotted against the angle of incidence, with the chosen angle and the Brewster angle marked">';
      [-1, -0.5, 0, 0.5, 1].forEach(function (g) {
        s += `<line x1="${X0}" y1="${f1(py(g))}" x2="${X1}" y2="${f1(py(g))}" stroke="${g === 0 ? M : 'var(--rule)'}" stroke-width="${g === 0 ? 1.4 : 1}"/>`;
        s += `<text x="${X0 - 8}" y="${f1(py(g) + 4)}" fill="${M}" font-size="14" text-anchor="end">${g}</text>`;
      });
      [0, 30, 60, 90].forEach(function (d) {
        s += `<line x1="${f1(px(d))}" y1="${Y1}" x2="${f1(px(d))}" y2="${Y1 + 5}" stroke="${M}" stroke-width="1"/>`;
        s += `<text x="${f1(px(d))}" y="${Y1 + 19}" fill="${M}" font-size="14" text-anchor="middle">${d}°</text>`;
      });
      s += `<text x="${(X0 + X1) / 2}" y="${Y1 + 38}" fill="${M}" font-size="14" text-anchor="middle">angle of incidence θi</text>`;
      let dp = '', dl = '';
      for (let d = 0; d <= 90; d += 1) {
        const g = gammas(d * Math.PI / 180, er);
        dp += (d ? ' L ' : 'M ') + f1(px(d)) + ' ' + f1(py(g.gp)); dl += (d ? ' L ' : 'M ') + f1(px(d)) + ' ' + f1(py(g.gl));
      }
      s += `<line x1="${f1(px(tb))}" y1="${Y0}" x2="${f1(px(tb))}" y2="${Y1}" stroke="var(--warn)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      s += `<text x="${f1(px(tb))}" y="15" fill="var(--warn)" font-size="14" text-anchor="middle">Brewster ${fx(tb, 1)}°</text>`;
      s += `<path d="${dp}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
      s += `<path d="${dl}" fill="none" stroke="${K}" stroke-width="2.6" stroke-dasharray="8 5"/>`;
      s += `<text x="${X0 + 8}" y="${f1(py(-1) - 9)}" fill="${INK}" font-size="15" font-weight="600">Γ⊥ perpendicular (solid)</text>`;
      s += `<text x="${X0 + 8}" y="${f1(py(1) + 18)}" fill="${K}" font-size="15" font-weight="600">Γ∥ parallel (dashed)</text>`;
      s += `<line x1="${f1(px(tiDeg))}" y1="${Y0}" x2="${f1(px(tiDeg))}" y2="${Y1}" stroke="${M}" stroke-width="1"/>`;
      s += `<circle cx="${f1(px(tiDeg))}" cy="${f1(py(cur.gp))}" r="5.5" fill="${INK}" stroke="var(--card)" stroke-width="1.5"/>`;
      s += `<circle cx="${f1(px(tiDeg))}" cy="${f1(py(cur.gl))}" r="5.5" fill="${K}" stroke="var(--card)" stroke-width="1.5"/>`;
      $('fig').innerHTML = s + '</svg>';
      $('ti-o').textContent = tiDeg + '°';
      $('er-o').textContent = fx(er, 1);
      $('out').innerHTML =
        row('θt', fx(cur.tt * 180 / Math.PI, 1) + '°') +
        row('Γ⊥', fx(cur.gp, 3)) + row('τ⊥ = 1 + Γ⊥', fx(cur.tp, 3)) +
        row('Γ∥', fx(cur.gl, 3)) + row('τ∥', fx(cur.tl, 3)) +
        row('Brewster angle', fx(tb, 1) + '°');
    }
    $('ti').addEventListener('input', draw); $('er').addEventListener('input', draw);
    draw();
  }

  /* ---------- the unit ---------- */
  LEARN.register({
    id: 'oblique',
    title: 'Hitting at an angle',
    unlocks: 'HW6 8.20 · HW7 8.29, 8.33, 8.35',
    intro: R`<p>These homework problems all start the same way: a plane wave hits a flat boundary at an angle, and you are asked where the reflected and transmitted waves go and how big they are. Hold one picture in your head. A ray comes in, one ray bounces off at the same angle, one ray bends into the second medium. Six short lessons build that picture one piece at a time, and each one ends by naming the homework part it lets you do.</p>`,
    lessons: [

      /* ================= 1 ================= */
      {
        id: 'oblique-1',
        title: 'The picture, and reading the exponent',
        minutes: 8,
        idea: R`The two numbers in the exponent are the sides of a right triangle, and that triangle hands you the wavenumber, the angle of incidence and the frequency.`,
        recall: [
          R`$e^{-jkz}$ is a wave traveling in $+z$ with wavenumber $k$`,
          R`$k=\omega\sqrt{\varepsilon_r}/c$ in a lossless, non-magnetic medium`
        ],
        steps: [
          { title: 'Set up the picture once',
            body: R`<p>Every problem in this unit uses the same drawing, so learn it once. The boundary is the flat plane $z=0$. Medium 1 is on the $z\lt 0$ side and the wave arrives from there. Medium 2 fills $z\gt 0$. The ray travels in the $x$-$z$ plane, which is called the plane of incidence. That leaves $y$ as the one direction that sticks out of the page.</p>`,
            fig: figSetup },
          { title: 'Angles are measured from the normal',
            body: R`<p>The normal is the line that pokes straight through the boundary. Here it is the $z$ axis. The angle of incidence $\theta_i$ is the angle between the ray and that normal. A wave coming straight in has $\theta_i=0$. A wave skimming along the surface has $\theta_i$ close to $90^\circ$. Every formula in this unit is written with the angle from the normal, so if you measure from the surface by mistake, every later answer is off.</p>`,
            fig: figSetup },
          { title: 'A tilted wave has two numbers in its exponent',
            body: R`<p>You already know $e^{-jkz}$: a wave moving in $+z$, with $k$ telling you how fast the phase turns per meter. A tilted wave moves partly along $x$ and partly along $z$, so it gets one phase number for each direction. The number next to $x$ is called $k_x$ and the number next to $z$ is called $k_z$. For the example on the right of the equation, $k_x=5$ and $k_z=12$, both in rad/m.</p>`,
            tex: R`e^{-j(k_x x+k_z z)}\qquad\text{example: }\ \tilde{\mathbf{E}}^i=\hat{\mathbf{y}}\,10\,e^{-j(5x+12z)}\ \text{V/m}` },
          { title: 'The long side is the wavenumber',
            body: R`<p>Those two numbers are the $x$ and $z$ parts of one arrow, the wave vector, which points the way the wave travels. Draw them as the two short sides of a right triangle. The long side is the ordinary wavenumber of medium 1, the same $k_1=2\pi/\lambda_1$ you have used all semester. So you get it with the Pythagorean theorem.</p>`,
            tex: R`k_1=\sqrt{k_x^2+k_z^2}=\sqrt{5^2+12^2}=13\ \text{rad/m}`,
            fig: function () { return figKTri(true); } },
          { title: 'The angle comes from the same triangle',
            body: R`<p>The angle $\theta_i$ sits between the wave vector and the $z$ direction. In the triangle, $k_x$ is the side across from that angle and $k_z$ is the side next to it. So the tangent is $k_x$ over $k_z$. Write the sine and cosine down at the same time. You will need both in the next lessons, and here they are clean fractions.</p>`,
            tex: [R`\tan\theta_i=\frac{k_x}{k_z}=\frac{5}{12}\ \Rightarrow\ \theta_i=22.62^\circ`, R`\sin\theta_i=\frac{k_x}{k_1}=\frac{5}{13}=0.3846,\qquad \cos\theta_i=\frac{k_z}{k_1}=\frac{12}{13}=0.9231`],
            fig: function () { return figKTri(true); } },
          { title: 'The frequency hides in the wavenumber',
            body: R`<p>The wavenumber of a medium is tied to the frequency by $k_1=\omega\sqrt{\varepsilon_{r1}}/c$. Turn it around and you have $\omega$. In this example medium 1 is air, so $\sqrt{\varepsilon_{r1}}=1$ and $\omega$ is $k_1$ times $c$. If medium 1 were a dielectric you would have to divide by $\sqrt{\varepsilon_{r1}}$. This one $\omega$ goes inside every cosine when a later part asks for time-domain fields.</p>`,
            tex: [R`\omega=\frac{k_1c}{\sqrt{\varepsilon_{r1}}}=13\,(3\times10^{8})=3.9\times10^{9}\ \text{rad/s}`, R`f=\frac{\omega}{2\pi}=621\ \text{MHz}`] },
          { title: 'What you can write before doing any physics',
            body: R`<p>Look at how much came out of the exponent alone: the wavenumber, the angle, its sine and cosine, and the frequency. On a homework or exam problem these are the first lines of your solution and they are usually worth points by themselves. Some problems run it backward. They give you the angle and the frequency, and you build $k_1=\omega/c$ and then $k_x=k_1\sin\theta_i$ and $k_z=k_1\cos\theta_i$.</p>`,
            tex: R`k_1=13\ \text{rad/m},\quad \theta_i=22.62^\circ,\quad \sin\theta_i=0.3846,\quad \cos\theta_i=0.9231,\quad \omega=3.9\times10^{9}\ \text{rad/s}` }
        ],
        checks: [
          { type: 'mc',
            q: R`A wave in medium 1 has the exponent $e^{-j(12x+5z)}$, with the boundary at $z=0$. What is the angle of incidence?`,
            options: [R`$22.6^\circ$`, R`$67.4^\circ$`, R`$45^\circ$`],
            answer: 1,
            why: R`$\tan\theta_i=k_x/k_z=12/5$, so $\theta_i=67.4^\circ$. The number next to $x$ goes on top. $22.6^\circ$ is $\tan^{-1}(5/12)$, which is the angle measured from the surface.` },
          { type: 'num',
            q: R`A wave has the exponent $e^{-j(8x+15z)}$. Find $\theta_i$ in degrees.`,
            answer: 28.07, abs: 0.5, unit: '°',
            why: R`$\theta_i=\tan^{-1}(8/15)=28.07^\circ$. As a side check, $k_1=\sqrt{8^2+15^2}=17$ rad/m.` },
          { type: 'mc',
            q: R`Same triangle as the lesson, $k_1=13$ rad/m, but now medium 1 is a dielectric with $\varepsilon_{r1}=4$. What is $\omega$?`,
            options: [R`$3.9\times10^{9}$ rad/s`, R`$1.95\times10^{9}$ rad/s`, R`$7.8\times10^{9}$ rad/s`],
            answer: 1,
            why: R`$\omega=k_1c/\sqrt{\varepsilon_{r1}}=13(3\times10^{8})/2=1.95\times10^{9}$ rad/s. The first option forgets the $\sqrt{\varepsilon_{r1}}$, which is only allowed when medium 1 is air. The last one multiplies where it should divide.` }
        ],
        unlock: [
          { label: 'HW7 8.29', tab: 'oblique', note: R`Part (b), the angle of incidence, plus the $k_1$ and $\omega$ lines you need for the later parts.` },
          { label: 'HW7 8.35', tab: 'oblique', note: R`The opening lines. That problem gives you the angle and the frequency, so you run this lesson backward to get $k_1$.` }
        ]
      },

      /* ================= 2 ================= */
      {
        id: 'oblique-2',
        title: "Snell's law",
        minutes: 10,
        idea: R`The wave pattern along the boundary has to match on both sides, and that one fact fixes the reflected angle and the transmitted angle.`,
        recall: [
          R`$k_x=k_1\sin\theta_i$, from the triangle in the last lesson`,
          R`$k=\omega\sqrt{\varepsilon_r}/c$, so a bigger $\varepsilon_r$ means a bigger $k$`
        ],
        steps: [
          { title: 'The ripple along the boundary must match',
            body: R`<p>Stand on the boundary and look along $x$. The incident wave makes a ripple of crests marching along the surface, and its spacing is set by $k_x$. The reflected and transmitted waves are produced by that ripple, so along the surface they have to keep step with it. That means all three waves share the same $k_x$. Everything else in this lesson is that sentence written with sines.</p>`,
            tex: R`k_1\sin\theta_i=k_1\sin\theta_r=k_2\sin\theta_t` },
          { title: 'Reflection: same angle out as in',
            body: R`<p>The reflected wave lives in medium 1, so it has the same wavenumber $k_1$ as the incident wave. If the two share $k_x$ and share $k_1$, their sines are equal, and so are their angles. This is the rule you know from mirrors. It holds for any pair of materials and for both polarizations.</p>`,
            tex: R`\theta_r=\theta_i`,
            fig: figSnell1 },
          { title: "Transmission: Snell's law",
            body: R`<p>The transmitted wave lives in medium 2, where the wavenumber is different. Since $k$ grows with $\sqrt{\varepsilon_r}$, it is handy to give that square root a name: the index of refraction $n$. Air has $n=1$. Put $k_1$ and $k_2$ into the matching rule, cancel the common $\omega/c$, and you get Snell's law. It is the only formula you need to find $\theta_t$.</p>`,
            tex: [R`n=\sqrt{\varepsilon_r}\quad(\text{non-magnetic})`, R`n_1\sin\theta_i=n_2\sin\theta_t\quad\Longrightarrow\quad \sin\theta_t=\frac{n_1}{n_2}\sin\theta_i`] },
          { title: 'Use it once with easy numbers',
            body: R`<p>A wave in air hits a material with $\varepsilon_r=2$ at $45^\circ$. The index of the material is $\sqrt2=1.414$. Always compute the sine first and the angle second. The answer, $30^\circ$, is smaller than $45^\circ$. Going into the denser medium, the ray bends toward the normal. If your transmitted angle comes out bigger when entering a denser material, you divided the wrong way.</p>`,
            tex: R`\sin\theta_t=\frac{1}{1.414}\sin45^\circ=\frac{0.7071}{1.414}=0.5\ \Rightarrow\ \theta_t=30^\circ`,
            fig: figSnell1 },
          { title: 'Coming back out bends the other way',
            body: R`<p>Run the same ray backward. Inside the $\varepsilon_r=2$ material at $30^\circ$, it leaves into air at $45^\circ$. Leaving a denser medium, the ray bends away from the normal. Push the inside angle high enough and Snell asks for a sine bigger than 1, which no angle has. Past that point there is no transmitted ray at all. Your homework does not need that case, but the lab below lets you see it happen.</p>`,
            tex: R`\sin\theta_t=\frac{1.414}{1}\sin30^\circ=0.7071\ \Rightarrow\ \theta_t=45^\circ` },
          { title: 'Layers: one boundary at a time',
            body: R`<p>With several flat layers stacked up, apply Snell at each boundary in turn. A shortcut falls out: the product $n\sin\theta$ is the same number in every layer. So if the ray starts in air, the sine in any layer is the starting sine divided by that layer's $n$. You never need the layers in between. When the ray finally exits into air again, it leaves at the angle it came in with.</p>`,
            tex: [R`\sin\theta_2=\frac{\sin45^\circ}{\sqrt2}=0.5\ \Rightarrow\ \theta_2=30^\circ`, R`\sin\theta_3=\frac{\sin45^\circ}{\sqrt3}=0.4082\ \Rightarrow\ \theta_3=24.09^\circ,\qquad \theta_4=45^\circ`],
            fig: function () { return figLayers(false); } },
          { title: 'How far sideways the ray moves',
            body: R`<p>Inside a layer the ray makes a right triangle. The layer thickness is the side next to the angle and the sideways travel is the side across from it. So the sideways shift in a layer is its thickness times the tangent of the angle in that layer. Do each layer with its own angle and add them up. Using sine here instead of tangent is the common slip.</p>`,
            tex: [R`d_2=4\tan30^\circ=2.31\ \text{cm},\qquad d_3=3\tan24.09^\circ=1.34\ \text{cm}`, R`d=2.31+1.34=3.65\ \text{cm}`],
            fig: function () { return figLayers(true); } }
        ],
        lab: {
          title: 'Bend a ray yourself',
          hint: R`Start in air and raise the angle: the transmitted ray always stays closer to the normal. Then switch to the dense side and raise the angle until the transmitted ray lies flat and disappears.`,
          mount: mountSnell
        },
        checks: [
          { type: 'num',
            q: R`A wave in air hits a dielectric with $\varepsilon_r=4$ at $\theta_i=60^\circ$. Find $\theta_t$ in degrees.`,
            answer: 25.66, abs: 0.5, unit: '°',
            why: R`$n_2=\sqrt4=2$, so $\sin\theta_t=\sin60^\circ/2=0.433$ and $\theta_t=25.66^\circ$. If you got $12.5^\circ$ you divided by $\varepsilon_r$ and skipped the square root.` },
          { type: 'mc',
            q: R`A material has $\varepsilon_r=2.25$ and is non-magnetic. What is its index of refraction?`,
            options: [R`$2.25$`, R`$1.5$`, R`$0.667$`, R`$5.06$`],
            answer: 1,
            why: R`$n=\sqrt{\varepsilon_r}=\sqrt{2.25}=1.5$. The index is the square root of the relative permittivity, never the permittivity itself.` },
          { type: 'num',
            q: R`That same ray ($60^\circ$ in air, $\varepsilon_r=4$) crosses a slab 6 cm thick. How far sideways does it move inside the slab, in cm?`,
            answer: 2.882, tol: 0.03, unit: 'cm',
            why: R`Shift $=$ thickness $\times\tan\theta_t=6\tan25.66^\circ=2.88$ cm. Use the angle inside the slab, and use the tangent. $6\sin25.66^\circ=2.60$ cm is the sine slip.` },
          { type: 'mc',
            q: R`A ray in air enters a stack of two flat dielectric layers at $40^\circ$ and comes out into air on the far side. At what angle does it leave?`,
            options: [R`Less than $40^\circ$, because it bent toward the normal twice`, R`Exactly $40^\circ$`, R`It depends on the two permittivities`],
            answer: 1,
            why: R`$n\sin\theta$ is the same in every layer. Air on both ends means the same $n$, so the same angle. The layers only move the ray sideways.` }
        ],
        unlock: [
          { label: 'HW6 8.20', tab: 'oblique', note: R`All of it: the three angles in part (a) and the sideways distance in part (b).` },
          { label: 'HW7 8.29 and 8.35', tab: 'oblique', note: R`The $\theta_t$ line in each. You need $\cos\theta_t$ next, so compute it right after the sine.` }
        ]
      },

      /* ================= 3 ================= */
      {
        id: 'oblique-3',
        title: 'Two polarizations, two formulas',
        minutes: 10,
        idea: R`Look at which field points along $y$: that names the polarization, and the polarization picks which $\Gamma$ and $\tau$ formulas you use.`,
        recall: [
          R`$\eta=\eta_0/\sqrt{\varepsilon_r}$, with $\eta_0=377\ \Omega$: the size of $E$ over $H$ in a medium`,
          R`On a line, $\Gamma=(Z_L-Z_0)/(Z_L+Z_0)$. A boundary works the same way with $\eta$ in place of $Z_0$`,
          R`The running example: air onto $\varepsilon_r=2.25$, with $\sin\theta_i=0.3846$ and $\cos\theta_i=0.9231$`
        ],
        steps: [
          { title: 'One field has to stick out of the page',
            body: R`<p>In any plane wave, $\mathbf{E}$, $\mathbf{H}$ and the direction of travel are all at right angles to each other. The direction of travel lies in the page. So one of the two fields points out of the page, along $y$, and the other one lies in the page. When $\mathbf{E}$ is the one along $y$, the wave is called perpendicular polarized, or TE. The name says what $\mathbf{E}$ does relative to the plane of incidence.</p>`,
            fig: figPerp },
          { title: 'The other case is parallel',
            body: R`<p>When $\mathbf{H}$ is the field along $y$, then $\mathbf{E}$ has to lie inside the $x$-$z$ plane. That wave is called parallel polarized, or TM. On a problem you can tell in two seconds: look at the unit vector on the field you were given. $\hat{\mathbf{y}}$ on $\mathbf{E}$ means perpendicular. $\hat{\mathbf{y}}$ on $\mathbf{H}$ means parallel. Write the word on your paper before you pick a formula.</p>`,
            tex: R`\mathbf{E}\ \text{along}\ \hat{\mathbf{y}}\ \Rightarrow\ \text{perpendicular (TE)}\qquad\qquad \mathbf{H}\ \text{along}\ \hat{\mathbf{y}}\ \Rightarrow\ \text{parallel (TM)}`,
            fig: figPar },
          { title: 'Collect four numbers first',
            body: R`<p>Both sets of formulas use the same four ingredients: the impedance of each side and the cosine of the angle on each side. Get all four before touching a formula. For the running example, air onto $\varepsilon_r=2.25$, Snell gives the transmitted angle, and then you take its cosine. Label $\sin\theta_t$ and $\cos\theta_t$ on separate lines so you do not mix them up later.</p>`,
            tex: [R`\eta_1=377\ \Omega,\qquad \eta_2=\frac{377}{\sqrt{2.25}}=251.3\ \Omega`, R`\sin\theta_t=\frac{0.3846}{1.5}=0.2564\ \Rightarrow\ \theta_t=14.86^\circ,\qquad \cos\theta_t=0.9666`, R`\cos\theta_i=0.9231`] },
          { title: 'The perpendicular pair',
            body: R`<p>This has the shape of the line formula, load minus line over load plus line, with a cosine attached to each impedance. For perpendicular polarization each $\eta$ takes the cosine from the other side: $\eta_2$ goes with $\cos\theta_i$ and $\eta_1$ goes with $\cos\theta_t$. The transmission coefficient is one plus $\Gamma$, the same as on a line.</p>`,
            tex: [R`\Gamma_\perp=\frac{\eta_2\cos\theta_i-\eta_1\cos\theta_t}{\eta_2\cos\theta_i+\eta_1\cos\theta_t}=\frac{251.3(0.9231)-377(0.9666)}{251.3(0.9231)+377(0.9666)}=\frac{232.0-364.4}{596.4}=-0.222`, R`\tau_\perp=1+\Gamma_\perp=0.778`] },
          { title: 'The parallel pair',
            body: R`<p>For parallel polarization each $\eta$ keeps the cosine of its own side: $\eta_2$ with $\cos\theta_t$ and $\eta_1$ with $\cos\theta_i$. The other difference is in $\tau$. It is one plus $\Gamma$ times the ratio of the two cosines. If you stop at $1+\Gamma$ for a parallel wave, the transmitted fields come out wrong.</p>`,
            tex: [R`\Gamma_\parallel=\frac{\eta_2\cos\theta_t-\eta_1\cos\theta_i}{\eta_2\cos\theta_t+\eta_1\cos\theta_i}=\frac{251.3(0.9666)-377(0.9231)}{251.3(0.9666)+377(0.9231)}=\frac{242.9-348.0}{590.9}=-0.178`, R`\tau_\parallel=(1+\Gamma_\parallel)\frac{\cos\theta_i}{\cos\theta_t}=(0.822)\frac{0.9231}{0.9666}=0.785`] },
          { title: 'Check against the straight-on case',
            body: R`<p>Set the angle to zero. Both cosines become 1 and both formulas collapse to the same thing, the straight-on reflection coefficient. For this boundary it is $-0.2$. Our angle is small, so both answers should land near $-0.2$, and they do. The minus sign makes sense too: the wave goes into a smaller impedance, like a line ending in a load smaller than $Z_0$.</p>`,
            tex: R`\theta_i=0:\quad \Gamma_\perp=\Gamma_\parallel=\frac{\eta_2-\eta_1}{\eta_2+\eta_1}=\frac{251.3-377}{251.3+377}=-0.2` },
          { title: 'How the two behave as the angle grows',
            body: R`<p>The lab below plots both coefficients against the angle. The perpendicular one gets steadily more negative and reaches $-1$ when the wave skims the surface. The parallel one does something different: it shrinks, passes through zero at one special angle, and then climbs to $+1$. That zero is the Brewster angle, which gets its own lesson. Only the parallel curve has it.</p>` }
        ],
        lab: {
          title: 'Both reflection coefficients against the angle',
          hint: R`Slide the angle and watch the two dots separate. Then change $\varepsilon_r$ and see where the dashed curve crosses zero.`,
          mount: mountGamma
        },
        checks: [
          { type: 'mc',
            q: R`You are given $\tilde{\mathbf{H}}^i=\hat{\mathbf{y}}\,0.1\,e^{-j(3x+2z)}$ A/m. Which polarization is this?`,
            options: [R`Perpendicular, because the given field is along $\hat{\mathbf{y}}$`, R`Parallel, because $\mathbf{H}$ is along $\hat{\mathbf{y}}$ so $\mathbf{E}$ lies in the plane of incidence`, R`You cannot tell without $\varepsilon_r$`],
            answer: 1,
            why: R`The name describes $\mathbf{E}$. With $\mathbf{H}$ out of the page, $\mathbf{E}$ must lie in the $x$-$z$ plane, which is parallel polarization. Seeing $\hat{\mathbf{y}}$ and answering perpendicular without checking which field it is on is the trap.` },
          { type: 'num',
            q: R`A perpendicular polarized wave in air hits $\varepsilon_r=4$ at $\theta_i=60^\circ$. You already found $\cos\theta_t=0.9014$. Find $\Gamma_\perp$.`,
            answer: -0.5657, tol: 0.03, unit: '',
            why: R`$\eta_2=188.5\ \Omega$. $\Gamma_\perp=\dfrac{188.5(0.5)-377(0.9014)}{188.5(0.5)+377(0.9014)}=\dfrac{94.25-339.8}{434.1}=-0.566$. If you got $-0.052$ you used the parallel formula. Do not drop the minus sign.` },
          { type: 'mc',
            q: R`Air onto $\varepsilon_r=4$, parallel polarization. You found $\cos\theta_i=0.6$, $\cos\theta_t=0.917$ and $\Gamma_\parallel=-0.134$. What is $\tau_\parallel$?`,
            options: [R`$0.866$`, R`$0.567$`, R`$1.32$`],
            answer: 1,
            why: R`$\tau_\parallel=(1+\Gamma_\parallel)\cos\theta_i/\cos\theta_t=0.866(0.6/0.917)=0.567$. The answer $0.866$ is $1+\Gamma_\parallel$ alone, which is the perpendicular rule. The answer $1.32$ has the cosine ratio upside down.` }
        ],
        unlock: [
          { label: 'HW7 8.35', tab: 'oblique', note: R`Part (a), both coefficients. It is perpendicular, so $\tau$ is one plus $\Gamma$.` },
          { label: 'HW7 8.29', tab: 'oblique', note: R`Part (a), naming the polarization, and the $\Gamma_\perp$ and $\tau_\perp$ lines inside parts (c) and (d).` }
        ]
      },

      /* ================= 4 ================= */
      {
        id: 'oblique-4',
        title: 'Write the three waves (perpendicular)',
        minutes: 12,
        idea: R`Each wave needs three things, an exponent, a direction and an amplitude, and you fill them in the same order every time.`,
        recall: [
          R`$\mathbf{H}=\dfrac{1}{\eta}\,\hat{\mathbf{k}}\times\mathbf{E}$, with $\hat{\mathbf{k}}$ the unit vector along the direction of travel`,
          R`$\hat{\mathbf{x}}\times\hat{\mathbf{y}}=\hat{\mathbf{z}}$ and $\hat{\mathbf{z}}\times\hat{\mathbf{y}}=-\hat{\mathbf{x}}$`,
          R`From the last lessons: $\Gamma_\perp=-0.222$, $\tau_\perp=0.778$, $\theta_t=14.86^\circ$, $\eta_2=251.3\ \Omega$, $\omega=3.9\times10^{9}$ rad/s`
        ],
        steps: [
          { title: 'Three waves, three blanks each',
            body: R`<p>Keep the running example: $\tilde{\mathbf{E}}^i=\hat{\mathbf{y}}\,10\,e^{-j(5x+12z)}$ V/m in air, hitting $\varepsilon_r=2.25$. There is an incident wave, a reflected wave and a transmitted wave. For each one you need its exponent, the direction its fields point, and its amplitude. Fill the blanks in that order and the problem turns into bookkeeping.</p>`,
            fig: figPerp },
          { title: 'The three exponents',
            body: R`<p>The incident exponent is given. The reflected wave heads back toward $-z$ but keeps moving the same way along $x$, so only the sign of the $z$ term flips. The transmitted wave keeps the same $k_x$ too, since that is what Snell's law said. Its $z$ number is new: $k_2\cos\theta_t$, with $k_2=k_1\sqrt{\varepsilon_{r2}/\varepsilon_{r1}}=19.5$ rad/m. A quick check is that $\sqrt{k_2^2-k_x^2}$ gives the same number.</p>`,
            tex: [R`\text{incident: } e^{-j(5x+12z)}\qquad \text{reflected: } e^{-j(5x-12z)}`, R`k_2\cos\theta_t=19.5(0.9666)=18.85\ \ \Rightarrow\ \ \text{transmitted: } e^{-j(5x+18.85z)}`] },
          { title: 'The electric fields',
            body: R`<p>For perpendicular polarization this part is short. All three electric fields point along $\hat{\mathbf{y}}$. The reflected amplitude is $\Gamma_\perp$ times the incident amplitude and the transmitted one is $\tau_\perp$ times it. Keep the minus sign on the reflected amplitude. It is part of the answer.</p>`,
            tex: [R`\tilde{\mathbf{E}}^r=\hat{\mathbf{y}}\,(-0.222)(10)\,e^{-j(5x-12z)}=-\hat{\mathbf{y}}\,2.22\,e^{-j(5x-12z)}\ \text{V/m}`, R`\tilde{\mathbf{E}}^t=\hat{\mathbf{y}}\,(0.778)(10)\,e^{-j(5x+18.85z)}=\hat{\mathbf{y}}\,7.78\,e^{-j(5x+18.85z)}\ \text{V/m}`] },
          { title: 'Incident H, cross product done slowly',
            body: R`<p>Each magnetic field comes from $\mathbf{H}=\frac{1}{\eta}\hat{\mathbf{k}}\times\mathbf{E}$. The incident wave travels along $\hat{\mathbf{k}}_i=\hat{\mathbf{x}}\sin\theta_i+\hat{\mathbf{z}}\cos\theta_i$. Cross each piece with $\hat{\mathbf{y}}$ separately: $\hat{\mathbf{x}}\times\hat{\mathbf{y}}=\hat{\mathbf{z}}$ and $\hat{\mathbf{z}}\times\hat{\mathbf{y}}=-\hat{\mathbf{x}}$. The size is $E_0/\eta_1$. The result lies in the page, at a right angle to the ray, as in the figure.</p>`,
            tex: [R`\hat{\mathbf{k}}_i\times\hat{\mathbf{y}}=\hat{\mathbf{z}}\sin\theta_i-\hat{\mathbf{x}}\cos\theta_i`, R`\tilde{\mathbf{H}}^i=(-\hat{\mathbf{x}}\,0.9231+\hat{\mathbf{z}}\,0.3846)\frac{10}{377}\,e^{-j(5x+12z)}=(-\hat{\mathbf{x}}\,24.5+\hat{\mathbf{z}}\,10.2)\,e^{-j(5x+12z)}\ \text{mA/m}`],
            fig: figPerpI },
          { title: 'Reflected H',
            body: R`<p>The reflected wave travels along $\hat{\mathbf{k}}_r=\hat{\mathbf{x}}\sin\theta_i-\hat{\mathbf{z}}\cos\theta_i$. Same cross products, but the $\hat{\mathbf{z}}$ piece now has a minus, so the $\hat{\mathbf{x}}$ part of the result comes out positive. The amplitude is $\Gamma_\perp E_0/\eta_1$, which is negative here. Multiply it through both components. Notice it uses $\eta_1$, because the reflected wave is still in medium 1.</p>`,
            tex: [R`\hat{\mathbf{k}}_r\times\hat{\mathbf{y}}=\hat{\mathbf{z}}\sin\theta_i+\hat{\mathbf{x}}\cos\theta_i`, R`\tilde{\mathbf{H}}^r=(\hat{\mathbf{x}}\,0.9231+\hat{\mathbf{z}}\,0.3846)\frac{-2.22}{377}\,e^{-j(5x-12z)}=(-\hat{\mathbf{x}}\,5.44-\hat{\mathbf{z}}\,2.26)\,e^{-j(5x-12z)}\ \text{mA/m}`],
            fig: figPerpIR },
          { title: 'Transmitted H',
            body: R`<p>The transmitted wave has the same form as the incident one, with every medium-1 quantity swapped for its medium-2 version: the angle is $\theta_t$, the impedance is $\eta_2$ and the amplitude is $\tau_\perp E_0$. Using $\eta_1$ here is a common slip. The transmitted wave lives in medium 2, so it gets medium 2's impedance.</p>`,
            tex: [R`\hat{\mathbf{k}}_t\times\hat{\mathbf{y}}=\hat{\mathbf{z}}\sin\theta_t-\hat{\mathbf{x}}\cos\theta_t=-\hat{\mathbf{x}}\,0.9666+\hat{\mathbf{z}}\,0.2564`, R`\tilde{\mathbf{H}}^t=(-\hat{\mathbf{x}}\,0.9666+\hat{\mathbf{z}}\,0.2564)\frac{7.78}{251.3}\,e^{-j(5x+18.85z)}=(-\hat{\mathbf{x}}\,29.9+\hat{\mathbf{z}}\,7.94)\,e^{-j(5x+18.85z)}\ \text{mA/m}`],
            fig: figPerp },
          { title: 'Time domain',
            body: R`<p>When a part asks for time-domain or instantaneous fields, multiply the phasor by $e^{j\omega t}$ and take the real part. With real amplitudes, the exponent turns into the inside of a cosine with every sign carried over. So the reflected wave shows $+12z$ and the others show a minus. The $\omega$ is the one from lesson 1. Finish with units.</p>`,
            tex: [R`\mathbf{E}^r(x,z,t)=-\hat{\mathbf{y}}\,2.22\cos(3.9\times10^{9}t-5x+12z)\ \text{V/m}`, R`\mathbf{E}^t(x,z,t)=\hat{\mathbf{y}}\,7.78\cos(3.9\times10^{9}t-5x-18.85z)\ \text{V/m}`, R`\mathbf{H}^t(x,z,t)=(-\hat{\mathbf{x}}\,29.9+\hat{\mathbf{z}}\,7.94)\cos(3.9\times10^{9}t-5x-18.85z)\ \text{mA/m}`] },
          { title: 'Power in the second medium',
            body: R`<p>The average power density of a plane wave is its electric amplitude squared over twice the impedance of the medium it is in. For the transmitted wave that means $\tau_\perp E_0$ and $\eta_2$. It flows along the transmitted ray. If the problem wants a vector, multiply by $\hat{\mathbf{k}}_t=\hat{\mathbf{x}}\sin\theta_t+\hat{\mathbf{z}}\cos\theta_t$.</p>`,
            tex: [R`S^t_{av}=\frac{|E_0^t|^2}{2\eta_2}=\frac{(7.78)^2}{2(251.3)}=0.120\ \text{W/m}^2`, R`\mathbf{S}^t_{av}=0.120\,(\hat{\mathbf{x}}\,0.2564+\hat{\mathbf{z}}\,0.9666)=\hat{\mathbf{x}}\,0.0309+\hat{\mathbf{z}}\,0.116\ \text{W/m}^2`] },
          { title: 'Twenty second check at the boundary',
            body: R`<p>At $z=0$ the field components that lie along the surface must agree on both sides: incident plus reflected equals transmitted. Along the surface means the $x$ and $y$ components. For $\mathbf{E}$ that is the $y$ amplitude. For $\mathbf{H}$ it is the $x$ component. Both match here, so the signs and coefficients are right. Also glance at the three exponents: the number next to $x$ is 5 in all of them.</p>`,
            tex: R`E_y:\ 10-2.22=7.78\ \checkmark\qquad H_x:\ -24.5-5.44=-29.9\ \text{mA/m}\ \checkmark` }
        ],
        checks: [
          { type: 'mc',
            q: R`The incident wave has exponent $e^{-j(5x+12z)}$. Which exponent belongs to the reflected wave?`,
            options: [R`$e^{-j(-5x-12z)}$`, R`$e^{-j(5x-12z)}$`, R`$e^{-j(-5x+12z)}$`],
            answer: 1,
            why: R`Only the $z$ term flips, because the wave turns around in $z$ and keeps going the same way along $x$. Flipping the $x$ term too would send the wave straight back where it came from.` },
          { type: 'num',
            q: R`A wave in air has exponent $e^{-j(8x+15z)}$ and enters a dielectric with $\varepsilon_r=4$. What number sits next to $z$ in the transmitted exponent (rad/m)?`,
            answer: 33.05, tol: 0.02, unit: 'rad/m',
            why: R`$k_1=17$, so $k_2=17\sqrt4=34$ rad/m. $k_x$ stays 8. Then $k_{2z}=\sqrt{34^2-8^2}=33.05$ rad/m, which is the same as $k_2\cos\theta_t$. Doubling the 15 to get 30 is wrong: the angle changes, so the two components do not scale together.` },
          { type: 'mc',
            q: R`A wave travels along $\hat{\mathbf{k}}=\hat{\mathbf{z}}$ with $\mathbf{E}$ along $+\hat{\mathbf{y}}$. Which way does $\mathbf{H}$ point?`,
            options: [R`$+\hat{\mathbf{x}}$`, R`$-\hat{\mathbf{x}}$`, R`$+\hat{\mathbf{y}}$`],
            answer: 1,
            why: R`$\hat{\mathbf{z}}\times\hat{\mathbf{y}}=-\hat{\mathbf{x}}$. The cycle is $x\to y\to z$, and going against it costs a minus sign. $\mathbf{H}$ can never share a unit vector with $\mathbf{E}$.` },
          { type: 'num',
            q: R`The transmitted electric amplitude is 6 V/m inside a dielectric with $\varepsilon_r=4$. What is the transmitted magnetic amplitude in mA/m?`,
            answer: 31.83, tol: 0.03, unit: 'mA/m',
            why: R`$\eta_2=377/2=188.5\ \Omega$, so $H=6/188.5=31.8$ mA/m. If you got $15.9$ you divided by $\eta_1=377\ \Omega$. Each wave uses the impedance of the medium it is in.` }
        ],
        unlock: [
          { label: 'HW7 8.29', tab: 'oblique', note: R`Parts (c), (d) and (e): reflected and transmitted fields in the time domain and the power density in the dielectric. Write the full $\mathbf{H}^r$ line. Last time you stopped at its amplitude.` },
          { label: 'HW7 8.35', tab: 'oblique', note: R`Part (b), the instantaneous $\mathbf{E}$ and $\mathbf{H}$ in the glass.` }
        ]
      },

      /* ================= 5 ================= */
      {
        id: 'oblique-5',
        title: 'Brewster angle',
        minutes: 6,
        idea: R`For parallel polarization there is one angle where nothing reflects, and at that angle the transmitted angle is 90 degrees minus it.`,
        recall: [
          R`$\Gamma_\parallel=\dfrac{\eta_2\cos\theta_t-\eta_1\cos\theta_i}{\eta_2\cos\theta_t+\eta_1\cos\theta_i}$`,
          R`In the lab, the dashed $\Gamma_\parallel$ curve crossed zero at one angle`
        ],
        steps: [
          { title: 'What the Brewster angle is',
            body: R`<p>In the last lab the parallel curve passed through zero. The angle where that happens is the Brewster angle, $\theta_B$. A parallel polarized wave arriving at exactly that angle is not reflected at all. All of its power goes into the second medium. The perpendicular curve never touches zero, so there is no such angle for perpendicular polarization.</p>`,
            fig: figBrew },
          { title: 'One formula',
            body: R`<p>Setting the top of $\Gamma_\parallel$ to zero and using Snell's law gives a short result for non-magnetic materials. The tangent of the Brewster angle is the square root of the permittivity ratio, with the medium the wave is going into on top. For air onto a material with $\varepsilon_r=3$ the angle is exactly $60^\circ$.</p>`,
            tex: [R`\tan\theta_B=\sqrt{\frac{\varepsilon_2}{\varepsilon_1}}=\frac{n_2}{n_1}`, R`\tan\theta_B=\sqrt{\frac{3}{1}}=1.732\ \Rightarrow\ \theta_B=60^\circ`] },
          { title: 'The refraction angle is a one-liner',
            body: R`<p>Homework 8.33 asks for the transmitted angle when the wave arrives at the Brewster angle. You can run Snell's law as usual. There is also a shortcut worth knowing: at the Brewster angle, $\theta_B$ and $\theta_t$ always add up to $90^\circ$. So here $\theta_t=30^\circ$. Snell agrees, which makes a nice check.</p>`,
            tex: [R`\theta_t=90^\circ-\theta_B=90^\circ-60^\circ=30^\circ`, R`\text{Snell: }\ \sin\theta_t=\frac{\sin60^\circ}{\sqrt3}=0.5\ \Rightarrow\ \theta_t=30^\circ\ \checkmark`],
            fig: figBrew },
          { title: 'See the reflection vanish',
            body: R`<p>Put the numbers into $\Gamma_\parallel$ to see why it is zero. The impedance of the material is $377/\sqrt3=217.7\ \Omega$. The two terms on top are $\eta_2\cos\theta_t$ and $\eta_1\cos\theta_i$, and at this angle they are equal. Their difference is zero, so the reflection coefficient is zero.</p>`,
            tex: R`\eta_2\cos\theta_t=217.7(0.866)=188.5,\qquad \eta_1\cos\theta_i=377(0.5)=188.5\ \ \Rightarrow\ \ \Gamma_\parallel=0` },
          { title: 'A perpendicular wave still reflects',
            body: R`<p>Send a perpendicular polarized wave at the same $60^\circ$ and it reflects strongly. This is why the word parallel matters in the problem statement. If a question mentions the Brewster angle, the wave in it is parallel polarized, and if you find yourself using it on a perpendicular wave, stop and reread.</p>`,
            tex: R`\Gamma_\perp=\frac{217.7(0.5)-377(0.866)}{217.7(0.5)+377(0.866)}=\frac{108.8-326.5}{435.3}=-0.5` }
        ],
        checks: [
          { type: 'num',
            q: R`A parallel polarized wave goes from air into a dielectric with $\varepsilon_r=2.25$. Find the Brewster angle in degrees.`,
            answer: 56.31, abs: 0.5, unit: '°',
            why: R`$\tan\theta_B=\sqrt{2.25}=1.5$, so $\theta_B=56.31^\circ$.` },
          { type: 'num',
            q: R`For that same case, what is the transmitted angle in degrees when the wave arrives at the Brewster angle?`,
            answer: 33.69, abs: 0.5, unit: '°',
            why: R`$\theta_t=90^\circ-56.31^\circ=33.69^\circ$. Snell gives the same: $\sin\theta_t=\sin56.31^\circ/1.5=0.555$.` },
          { type: 'mc',
            q: R`Now the wave starts inside a dielectric with $\varepsilon_r=4$ and heads out into air. What is the Brewster angle?`,
            options: [R`$63.4^\circ$`, R`$26.6^\circ$`, R`There is none going from dense to air`],
            answer: 1,
            why: R`$\tan\theta_B=\sqrt{\varepsilon_2/\varepsilon_1}=\sqrt{1/4}=0.5$, so $\theta_B=26.6^\circ$. The medium the wave is going into goes on top. $63.4^\circ$ has the ratio upside down. It is the Brewster angle for the trip from air into the dielectric.` },
          { type: 'mc',
            q: R`A perpendicular polarized wave hits a boundary at that boundary's Brewster angle. What happens?`,
            options: [R`No reflection`, R`It reflects as usual`, R`Total reflection`],
            answer: 1,
            why: R`The Brewster angle only removes the reflection of a parallel polarized wave. $\Gamma_\perp$ is never zero for two different non-magnetic materials.` }
        ],
        unlock: [
          { label: 'HW7 8.33', tab: 'oblique', note: R`All of it: find $\theta_B$, then the refraction angle with the 90 degree shortcut, and confirm with Snell.` }
        ]
      },

      /* ================= 6 ================= */
      {
        id: 'oblique-6',
        title: 'The parallel case, when H is given',
        minutes: 9,
        idea: R`When $\mathbf{H}$ is the field along $y$, read the exponent the same way, turn $H_0$ into $E_0$, and use the parallel formulas and the parallel direction vectors.`,
        recall: [
          R`$\mathbf{H}$ along $\hat{\mathbf{y}}$ means parallel polarization`,
          R`$\Gamma_\parallel=-0.178$ and $\tau_\parallel=0.785$ for air onto $\varepsilon_r=2.25$ at $\theta_i=22.62^\circ$, from lesson 3`,
          R`$\hat{\mathbf{x}}\times\hat{\mathbf{y}}=\hat{\mathbf{z}}$ and $\hat{\mathbf{z}}\times\hat{\mathbf{y}}=-\hat{\mathbf{x}}$`
        ],
        steps: [
          { title: 'Why this lesson exists',
            body: R`<p>Both oblique problems on your homework were perpendicular: they handed you $\mathbf{E}$ along $\hat{\mathbf{y}}$. The Spring 2020 final handed out $\mathbf{H}$ along $\hat{\mathbf{y}}$ instead, which is the parallel case, and asked for the electric fields. Nothing in it is harder. A few pieces swap roles, and this lesson walks through them once. Example: $\tilde{\mathbf{H}}^i=\hat{\mathbf{y}}\,0.02\,e^{-j(5x+12z)}$ A/m in air, hitting $\varepsilon_r=2.25$.</p>`,
            fig: figPar },
          { title: 'Everything from the exponent is unchanged',
            body: R`<p>The exponent belongs to the wave, and $\mathbf{E}$ and $\mathbf{H}$ share it. So you read it the way lesson 1 showed, no matter which field is in front. This is the same triangle as before: $k_1=13$ rad/m, $\theta_i=22.62^\circ$, $\sin\theta_i=0.3846$, $\cos\theta_i=0.9231$ and $\omega=3.9\times10^{9}$ rad/s. Snell's law does not care about polarization, so $\theta_t=14.86^\circ$ again.</p>`,
            tex: R`k_1=13\ \text{rad/m},\quad \theta_i=22.62^\circ,\quad \theta_t=14.86^\circ,\quad \omega=3.9\times10^{9}\ \text{rad/s}` },
          { title: 'Turn the H amplitude into an E amplitude',
            body: R`<p>The coefficients $\Gamma$ and $\tau$ are defined for electric amplitudes. So the first new move is to convert. In any plane wave the electric amplitude is the impedance of the medium times the magnetic amplitude. The incident wave is in air, so use $377\ \Omega$. Multiply here. Dividing is the usual slip.</p>`,
            tex: R`E_0=\eta_1H_0=377(0.02)=7.54\ \text{V/m}` },
          { title: 'Direction of the incident E',
            body: R`<p>The electric field lies in the page, at a right angle to the ray. Its direction is $\hat{\mathbf{x}}\cos\theta_i-\hat{\mathbf{z}}\sin\theta_i$. Notice the cosine sits on $\hat{\mathbf{x}}$, the opposite of the travel direction, where the sine sits on $\hat{\mathbf{x}}$. If you ever need to rebuild it, use $\mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}$ with the same two cross products as before. The exponent is copied from $\mathbf{H}$.</p>`,
            tex: R`\tilde{\mathbf{E}}^i=(\hat{\mathbf{x}}\,0.9231-\hat{\mathbf{z}}\,0.3846)(7.54)\,e^{-j(5x+12z)}=(\hat{\mathbf{x}}\,6.96-\hat{\mathbf{z}}\,2.90)\,e^{-j(5x+12z)}\ \text{V/m}`,
            fig: figParI },
          { title: 'Reflected E: parallel coefficient, plus sign on z',
            body: R`<p>Use $\Gamma_\parallel$, the parallel one. The reflected electric field points along $\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r$. Compared with the incident direction, the sign in front of $\hat{\mathbf{z}}$ has become a plus. The exponent flips its $z$ sign as always. The amplitude $\Gamma_\parallel E_0$ is negative, so multiply it through both components.</p>`,
            tex: [R`\Gamma_\parallel E_0=(-0.178)(7.54)=-1.34\ \text{V/m}`, R`\tilde{\mathbf{E}}^r=(\hat{\mathbf{x}}\,0.9231+\hat{\mathbf{z}}\,0.3846)(-1.34)\,e^{-j(5x-12z)}=(-\hat{\mathbf{x}}\,1.24-\hat{\mathbf{z}}\,0.516)\,e^{-j(5x-12z)}\ \text{V/m}`],
            fig: figPar },
          { title: 'Reflected and transmitted H',
            body: R`<p>The magnetic fields all lie along $\hat{\mathbf{y}}$. The reflected one carries a minus sign in its formula, $-\hat{\mathbf{y}}\,\Gamma_\parallel E_0/\eta_1$. Here $\Gamma_\parallel E_0$ is negative as well, so the two minus signs cancel and the reflected $\mathbf{H}$ ends up along $+\hat{\mathbf{y}}$. Write both signs down before you cancel them. The transmitted one is $+\hat{\mathbf{y}}\,\tau_\parallel E_0/\eta_2$.</p>`,
            tex: [R`\tilde{\mathbf{H}}^r=-\hat{\mathbf{y}}\,\frac{-1.34}{377}\,e^{-j(5x-12z)}=\hat{\mathbf{y}}\,3.56\,e^{-j(5x-12z)}\ \text{mA/m}`, R`\tau_\parallel E_0=0.785(7.54)=5.92\ \text{V/m},\qquad \tilde{\mathbf{H}}^t=\hat{\mathbf{y}}\,\frac{5.92}{251.3}\,e^{-j(5x+18.85z)}=\hat{\mathbf{y}}\,23.6\,e^{-j(5x+18.85z)}\ \text{mA/m}`] },
          { title: 'Transmitted E, then the boundary check',
            body: R`<p>The transmitted electric field uses the incident pattern with $\theta_t$: direction $\hat{\mathbf{x}}\cos\theta_t-\hat{\mathbf{z}}\sin\theta_t$, amplitude $\tau_\parallel E_0$. Then check the boundary the same way as before. Along the surface, $\mathbf{E}$ has an $x$ component and $\mathbf{H}$ has a $y$ component. Incident plus reflected should equal transmitted for each, and it does.</p>`,
            tex: [R`\tilde{\mathbf{E}}^t=(\hat{\mathbf{x}}\,0.9666-\hat{\mathbf{z}}\,0.2564)(5.92)\,e^{-j(5x+18.85z)}=(\hat{\mathbf{x}}\,5.72-\hat{\mathbf{z}}\,1.52)\,e^{-j(5x+18.85z)}\ \text{V/m}`, R`E_x:\ 6.96-1.24=5.72\ \checkmark\qquad H_y:\ 20+3.56=23.6\ \text{mA/m}\ \checkmark`] }
        ],
        checks: [
          { type: 'num',
            q: R`A wave in air has $\tilde{\mathbf{H}}^i=\hat{\mathbf{y}}\,0.1\,e^{-j(3x+2z)}$ A/m. What is the incident electric amplitude $E_0$ in V/m?`,
            answer: 37.7, tol: 0.02, unit: 'V/m',
            why: R`$E_0=\eta_1H_0=377(0.1)=37.7$ V/m. Multiply by the impedance. Dividing gives a tiny number with the wrong units.` },
          { type: 'mc',
            q: R`A parallel polarized wave has $\sin\theta_i=0.6$ and $\cos\theta_i=0.8$. Which unit direction does the incident $\mathbf{E}$ point along?`,
            options: [R`$0.6\,\hat{\mathbf{x}}-0.8\,\hat{\mathbf{z}}$`, R`$0.8\,\hat{\mathbf{x}}-0.6\,\hat{\mathbf{z}}$`, R`$0.8\,\hat{\mathbf{x}}+0.6\,\hat{\mathbf{z}}$`, R`$\hat{\mathbf{y}}$`],
            answer: 1,
            why: R`Incident: $\hat{\mathbf{x}}\cos\theta_i-\hat{\mathbf{z}}\sin\theta_i=0.8\hat{\mathbf{x}}-0.6\hat{\mathbf{z}}$. The first option has sine and cosine swapped. That is the direction the reflected ray travels, and it is not at a right angle to the incident ray, so $\mathbf{E}$ cannot point there. The third is the reflected wave's direction. $\hat{\mathbf{y}}$ is where $\mathbf{H}$ is.` },
          { type: 'mc',
            q: R`For this kind of problem, which pair of coefficients do you use, and what is $\tau$?`,
            options: [R`$\Gamma_\perp$, with $\tau=1+\Gamma_\perp$`, R`$\Gamma_\parallel$, with $\tau=1+\Gamma_\parallel$`, R`$\Gamma_\parallel$, with $\tau=(1+\Gamma_\parallel)\cos\theta_i/\cos\theta_t$`],
            answer: 2,
            why: R`$\mathbf{H}$ along $\hat{\mathbf{y}}$ is parallel polarization, so it is $\Gamma_\parallel$, and the parallel $\tau$ carries the cosine ratio. Stopping at $1+\Gamma_\parallel$ is the slip that makes the boundary check fail.` }
        ],
        unlock: [
          { label: 'Parallel practice problem', tab: 'oblique', note: R`The made-up problem tagged "Parallel polarization with H given" under Fresh numbers. It is the same routine with different numbers, and it is the closest thing to the 2020 final's oblique problem.` }
        ]
      }
    ]
  });
})();
