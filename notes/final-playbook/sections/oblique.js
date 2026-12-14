// sections/oblique.js  (EE 370 Final Playbook: oblique incidence)
// Every number here comes from checks/oblique_check.py.
(function () {
  const R = String.raw;

  /* ---------- figure helpers ---------- */
  const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  function arrow(x1, y1, x2, y2, col, w) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10, s = 0.42;
    const bx = x2 - 6 * Math.cos(a), by = y2 - 6 * Math.sin(a);
    const p = [[x2, y2], [x2 - L * Math.cos(a - s), y2 - L * Math.sin(a - s)], [x2 - L * Math.cos(a + s), y2 - L * Math.sin(a + s)]];
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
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
  function poi(o) {
    const ti = o.ti * Math.PI / 180, tt = o.tt * Math.PI / 180;
    const ox = 260, oy = 165, L = 140, E = 'var(--e)', H = 'var(--h)', K = 'var(--ink)';
    const ci = Math.cos(ti), si = Math.sin(ti), ct = Math.cos(tt), st = Math.sin(tt);
    const pI = (f) => [ox - f * L * ci, oy + f * L * si];
    const pR = (f) => [ox - f * L * ci, oy - f * L * si];
    const pT = (f) => [ox + f * L * ct, oy - f * L * st];
    let s = `<svg viewBox="0 0 520 340" role="img" aria-label="${o.aria}" class="diagram">`;
    s += `<rect x="260" y="14" width="246" height="298" fill="var(--accent)" fill-opacity="0.09"/>`;
    s += `<line x1="40" y1="${oy}" x2="486" y2="${oy}" stroke="var(--muted)" stroke-width="1.3" stroke-dasharray="5 5"/>`;
    s += arrow(486, oy, 498, oy, 'var(--muted)', 1.3);
    s += `<text x="500" y="${oy - 8}" fill="var(--muted)" font-size="13" text-anchor="end">z (normal)</text>`;
    s += `<line x1="260" y1="312" x2="260" y2="22" stroke="var(--ink)" stroke-width="2.2"/>`;
    s += arrow(260, 30, 260, 14, 'var(--ink)', 2.2);
    s += `<text x="268" y="26" fill="var(--muted)" font-size="13">x</text>`;
    s += `<text x="16" y="28" fill="var(--ink)" font-size="13">${o.m1}</text>`;
    s += `<text x="504" y="28" fill="var(--ink)" font-size="13" text-anchor="end">${o.m2}</text>`;
    // rays
    const a = pI(1), b = pR(1), c = pT(1);
    s += arrow(a[0], a[1], ox, oy, K, 2.4) + arrow(ox, oy, b[0], b[1], K, 2.4) + arrow(ox, oy, c[0], c[1], K, 2.4);
    s += sub(a[0] - 12, a[1] + 14, 'k', 'i', K) + sub(b[0] - 12, b[1] - 6, 'k', 'r', K) + sub(c[0] + 12, c[1] - 6, 'k', 't', K);
    // angle arcs
    const r = 40;
    s += `<path d="M ${ox - r} ${oy} A ${r} ${r} 0 0 0 ${f1(ox - r * ci)} ${f1(oy + r * si)}" fill="none" stroke="var(--muted)" stroke-width="1.4"/>`;
    s += `<path d="M ${ox - r} ${oy} A ${r} ${r} 0 0 1 ${f1(ox - r * ci)} ${f1(oy - r * si)}" fill="none" stroke="var(--muted)" stroke-width="1.4"/>`;
    s += `<path d="M ${ox + r} ${oy} A ${r} ${r} 0 0 0 ${f1(ox + r * ct)} ${f1(oy - r * st)}" fill="none" stroke="var(--muted)" stroke-width="1.4"/>`;
    const rl = r + 17;
    s += sub(ox - rl * Math.cos(ti / 2), oy + rl * Math.sin(ti / 2) + 4, 'θ', 'i', 'var(--muted)');
    s += sub(ox - rl * Math.cos(ti / 2), oy - rl * Math.sin(ti / 2) + 4, 'θ', 'r', 'var(--muted)');
    s += sub(ox + rl * Math.cos(tt / 2), oy - rl * Math.sin(tt / 2) + 4, 'θ', 't', 'var(--muted)');
    // field vectors: in-plane field as an arrow centered on the ray, out-of-plane field as a symbol further out
    const mI = pI(0.62), mR = pR(0.62), mT = pT(0.62), sI = pI(0.86), sR = pR(0.86), sT = pT(0.86), len = 40;
    // side: +1 puts the label past the arrow tip, -1 puts it behind the tail
    function vec(m, dx, dy, col, base, sup, side) {
      const tx = m[0] + side * dx * (len / 2 + 13), ty = m[1] + side * dy * (len / 2 + 13) + 5;
      return centered(m[0], m[1], dx, dy, len, col) + lab(tx, ty, base, sup, col);
    }
    // in medium 1 keep labels clear of the boundary line
    const sideFor = (m, dx) => (m[0] + dx * (len / 2 + 13) > ox - 24 ? -1 : 1);
    if (o.pol === 'perp') {
      s += vec(mI, si, ci, H, 'H', 'i', sideFor(mI, si)) + vec(mR, si, -ci, H, 'H', 'r', sideFor(mR, si)) + vec(mT, st, ct, H, 'H', 't', -1);
      s += outSym(sI[0], sI[1], E) + lab(sI[0] - 14, sI[1] + 5, 'E', 'i', E, 'end');
      s += outSym(sR[0], sR[1], E) + lab(sR[0] - 14, sR[1] + 5, 'E', 'r', E, 'end');
      s += outSym(sT[0], sT[1], E) + lab(sT[0] + 6, sT[1] + 26, 'E', 't', E, 'middle');
    } else {
      s += vec(mI, -si, -ci, E, 'E', 'i', 1) + vec(mR, si, -ci, E, 'E', 'r', sideFor(mR, si)) + vec(mT, -st, -ct, E, 'E', 't', 1);
      s += outSym(sI[0], sI[1], H) + lab(sI[0] - 14, sI[1] + 5, 'H', 'i', H, 'end');
      s += inSym(sR[0], sR[1], H) + lab(sR[0] - 14, sR[1] + 5, 'H', 'r', H, 'end');
      s += outSym(sT[0], sT[1], H) + lab(sT[0] + 6, sT[1] + 26, 'H', 't', H, 'middle');
    }
    s += `<text x="16" y="332" fill="var(--muted)" font-size="12">${o.pol === 'perp'
      ? 'Dot in a circle: out of the page (+y). Drawn for positive amplitudes.'
      : 'Dot: out of the page (+y). Cross: into the page (−y). Drawn for positive amplitudes.'}</text>`;
    return s + '</svg>';
  }

  const figPerp = poi({ pol: 'perp', ti: 40, tt: 24, m1: 'Medium 1 (η₁), z &lt; 0', m2: 'Medium 2 (η₂), z > 0',
    aria: 'Plane of incidence for perpendicular polarization. All three electric fields point out of the page along y. The magnetic fields lie in the page, each at a right angle to its ray.' });
  const figPar = poi({ pol: 'par', ti: 40, tt: 24, m1: 'Medium 1 (η₁), z &lt; 0', m2: 'Medium 2 (η₂), z > 0',
    aria: 'Plane of incidence for parallel polarization. The electric fields lie in the page at right angles to their rays. The incident and transmitted magnetic fields point out of the page and the reflected magnetic field points into the page.' });

  const figK = (function () {
    let s = `<svg viewBox="0 0 520 226" role="img" aria-label="The wave vector k drawn as the long side of a right triangle. The side along z is k z equals 4, the side along x is k x equals 3, the long side is k 1 equals 5, and the angle between k and the z axis is theta i." class="diagram">`;
    s += `<line x1="60" y1="180" x2="400" y2="180" stroke="var(--muted)" stroke-width="1.3" stroke-dasharray="5 5"/>`;
    s += `<text x="408" y="184" fill="var(--muted)" font-size="13">z (normal)</text>`;
    s += arrow(90, 180, 290, 180, 'var(--accent)', 2.6) + arrow(290, 180, 290, 30, 'var(--accent)', 2.6) + arrow(90, 180, 290, 30, 'var(--ink)', 3);
    s += `<text x="190" y="204" fill="var(--accent)" font-size="13" text-anchor="middle">k<tspan dy="4" font-size="10">z</tspan><tspan dy="-4"> = 4 (the number next to z)</tspan></text>`;
    s += `<text x="300" y="108" fill="var(--accent)" font-size="13">k<tspan dy="4" font-size="10">x</tspan><tspan dy="-4"> = 3 (the number next to x)</tspan></text>`;
    s += `<text x="176" y="88" fill="var(--ink)" font-size="14" font-weight="600" text-anchor="end">k₁ = √(3² + 4²) = 5</text>`;
    s += `<path d="M 146 180 A 56 56 0 0 0 134.8 146.4" fill="none" stroke="var(--muted)" stroke-width="1.4"/>`;
    s += sub(162, 168, 'θ', 'i', 'var(--muted)');
    s += `<text x="16" y="24" fill="var(--muted)" font-size="12.5">Example: exponent −j(3x + 4z)</text>`;
    return s + '</svg>';
  })();

  /* ---------- 3D scene of the setup ----------
     One camera model for every 3D picture, so the point of view is always the same.
     World point p = [z, x, y]: z to the right (the normal), x up (along the boundary), y toward the viewer.
     Camera: orthographic, walked to the left by angle a and raised by angle b. a = b = 0 is the flat view
     (looking straight back along y), which is what every later diagram shows. */
  const D2R = Math.PI / 180;
  const CAM_A = 35, CAM_B = 22;
  function cam(u, ox, oy, sc) {
    const a = CAM_A * u * D2R, b = CAM_B * u * D2R;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    return (p) => [ox + sc * (p[0] * ca + p[2] * sa), oy - sc * (p[1] * cb + p[0] * sa * sb - p[2] * ca * sb)];
  }
  const ptStr = (a) => a.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' ');
  function headPts(p1, p2) {
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy);
    if (len < 4) return [p2, p2, p2];
    const a = Math.atan2(dy, dx), L = Math.min(10, len * 0.6), s = 0.42;
    return [p2, [p2[0] - L * Math.cos(a - s), p2[1] - L * Math.sin(a - s)], [p2[0] - L * Math.cos(a + s), p2[1] - L * Math.sin(a + s)]];
  }
  function shaftPts(p1, p2) {
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy);
    if (len < 4) return [p2, p2];
    const k = Math.min(6, len * 0.4) / len;
    return [p1, [p2[0] - dx * k, p2[1] - dy * k]];
  }
  // Draw a list of primitives. us = one camera setting (static) or several (a tap-to-play swing).
  function draw3(prims, us, ox, oy, sc, anim) {
    const cams = us.map((u) => cam(u, ox, oy, sc));
    const many = us.length > 1;
    const an = (attr, vals) => {
      if (!many) return '';
      if (vals.every((v) => v === vals[0])) return '';
      return `<animate attributeName="${attr}" values="${vals.join(';')}" keyTimes="${anim.keyTimes}" dur="${anim.dur}" begin="${anim.trigger}.click" fill="remove"/>`;
    };
    let s = '';
    prims.forEach((q) => {
      const vis = (u) => (q.only === 'flat' ? (u < 0.02 ? 1 : 0) : q.only === '3d' ? Math.min(1, u * 2.5) : 1);
      if (!many && vis(us[0]) === 0) return;
      const op0 = vis(us[0]);
      const opAttr = q.only ? ` opacity="${op0}"` : '';
      const opAn = q.only ? an('opacity', us.map((u) => String(Math.round(vis(u) * 100) / 100))) : '';
      if (q.t === 'poly') {
        const v = cams.map((c) => ptStr(q.pts.map(c)));
        s += `<polygon points="${v[0]}" fill="${q.fill || 'none'}" fill-opacity="${q.fo == null ? 1 : q.fo}" stroke="${q.stroke || 'none'}" stroke-width="${q.sw || 1.2}"${q.dash ? ` stroke-dasharray="${q.dash}"` : ''} stroke-linejoin="round"${opAttr}>${an('points', v)}${opAn}</polygon>`;
      } else if (q.t === 'line') {
        const v = cams.map((c) => ptStr(q.pts.map(c)));
        s += `<polyline points="${v[0]}" fill="none" stroke="${q.stroke}" stroke-width="${q.sw || 1.4}"${q.dash ? ` stroke-dasharray="${q.dash}"` : ''} stroke-linecap="round" stroke-linejoin="round"${opAttr}>${an('points', v)}${opAn}</polyline>`;
      } else if (q.t === 'arrow') {
        const sh = cams.map((c) => ptStr(shaftPts(c(q.a), c(q.b)))), hd = cams.map((c) => ptStr(headPts(c(q.a), c(q.b))));
        s += `<g${opAttr}><polyline points="${sh[0]}" fill="none" stroke="${q.col}" stroke-width="${q.w}" stroke-linecap="round">${an('points', sh)}</polyline>` +
          `<polygon points="${hd[0]}" fill="${q.col}">${an('points', hd)}</polygon>${opAn}</g>`;
      } else if (q.t === 'text') {
        const pos = cams.map((c) => { const p = c(q.at); return [p[0] + (q.dx || 0), p[1] + (q.dy || 0)]; });
        s += `<text x="${f1(pos[0][0])}" y="${f1(pos[0][1])}" fill="${q.fill || 'var(--ink)'}" font-size="${q.size || 13}"${q.bold ? ' font-weight="600"' : ''} text-anchor="${q.anchor || 'start'}"${opAttr}>${q.html}` +
          `${an('x', pos.map((p) => f1(p[0])))}${an('y', pos.map((p) => f1(p[1])))}${opAn}</text>`;
      } else if (q.t === 'raw') {
        s += `<g${opAttr}>${q.html}${opAn}</g>`;
      }
    });
    return s;
  }
  // The scene itself. o.fields: null | 'perp' | 'par'. o.rays: 'all' | 'inc'. o.labels: 'full' | 'min'.
  function scene3(o) {
    const X = 88, Y = 70, ZL = 185, ZR = o.zr || 150, Lr = 120, block = o.block !== false;
    const ti = 40 * D2R, tt = 24 * D2R, ci = Math.cos(ti), si = Math.sin(ti), ct = Math.cos(tt), st = Math.sin(tt);
    const G = 'var(--accent)', A = 'var(--warn)', K = 'var(--ink)', M = 'var(--muted)';
    const P = [];
    // back halves (behind the sheet as seen from the camera)
    P.push({ t: 'poly', pts: [[0, -X, -Y], [0, X, -Y], [0, X, 0], [0, -X, 0]], fill: G, fo: 0.20, stroke: G, sw: 1.4 });
    if (block) P.push({ t: 'poly', pts: [[0, X, -Y], [ZR, X, -Y], [ZR, X, 0], [0, X, 0]], fill: G, fo: 0.07, stroke: G, sw: 0.9 });
    // the plane of incidence: the sheet y = 0
    P.push({ t: 'poly', pts: [[-ZL, -X, 0], [-ZL, X, 0], [ZR, X, 0], [ZR, -X, 0]], fill: A, fo: 0.13, stroke: A, sw: 1.3, dash: '6 4' });
    // normal
    P.push({ t: 'line', pts: [[-ZL - 14, 0, 0], [ZR + 22, 0, 0]], stroke: M, sw: 1.3, dash: '5 5' });
    P.push({ t: 'arrow', a: [ZR + 18, 0, 0], b: [ZR + 36, 0, 0], col: M, w: 1.3 });
    // rays, all inside the sheet
    const pI = [-Lr * ci, -Lr * si, 0], pR = [-Lr * ci, Lr * si, 0], pT = [Lr * ct, Lr * st, 0], O = [0, 0, 0];
    P.push({ t: 'arrow', a: pI, b: O, col: K, w: 2.6 });
    if (o.rays !== 'inc') {
      P.push({ t: 'arrow', a: O, b: pR, col: K, w: 2.2 });
      P.push({ t: 'arrow', a: O, b: pT, col: K, w: 2.2 });
    }
    // angle arcs, drawn in the sheet
    const arc = (r, t0, t1, sx, sz) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = t0 + (t1 - t0) * i / 10; pts.push([sz * r * Math.cos(t), sx * r * Math.sin(t), 0]); } return pts; };
    if (!o.noArc) P.push({ t: 'line', pts: arc(44, 0, ti, -1, -1), stroke: K, sw: 1.6 });
    if (o.rays !== 'inc') {
      P.push({ t: 'line', pts: arc(38, 0, ti, 1, -1), stroke: M, sw: 1.3 });
      P.push({ t: 'line', pts: arc(44, 0, tt, 1, 1), stroke: M, sw: 1.3 });
    }
    // x axis, along the boundary inside the sheet
    P.push({ t: 'arrow', a: [0, -X, 0], b: [0, X + 30, 0], col: K, w: 2 });
    // front halves and the front face of the block
    P.push({ t: 'poly', pts: [[0, -X, 0], [0, X, 0], [0, X, Y], [0, -X, Y]], fill: G, fo: 0.20, stroke: G, sw: 1.4 });
    if (block) {
      P.push({ t: 'poly', pts: [[0, X, 0], [ZR, X, 0], [ZR, X, Y], [0, X, Y]], fill: G, fo: 0.07, stroke: G, sw: 0.9 });
      P.push({ t: 'poly', pts: [[0, -X, Y], [0, X, Y], [ZR, X, Y], [ZR, -X, Y]], fill: G, fo: 0.07, stroke: G, sw: 0.9 });
    }
    // y axis: sticks out of the sheet toward the viewer
    const yEnd = o.eye ? 128 : (o.fields ? 96 : 112);
    P.push({ t: 'arrow', a: O, b: [0, 0, yEnd], col: K, w: 2, only: '3d' });
    // fields on the incident ray
    if (o.fields) {
      // drawn at two spots along the ray, like the flat diagrams do, so the two arrows never sit on top of each other
      const E = 'var(--e)', H = 'var(--h)';
      const cIn = [-0.34 * Lr * ci, -0.34 * Lr * si, 0], cOut = [-0.76 * Lr * ci, -0.76 * Lr * si, 0];
      const inS = o.fields === 'perp' ? [si, -ci, 0] : [-si, ci, 0];        // the field that lies in the sheet
      const colIn = o.fields === 'perp' ? H : E, colOut = o.fields === 'perp' ? E : H;
      const hl = 27, yl = 104, m = 11;
      P.push({ t: 'arrow', a: [cIn[0] - inS[0] * hl, cIn[1] - inS[1] * hl, 0], b: [cIn[0] + inS[0] * hl, cIn[1] + inS[1] * hl, 0], col: colIn, w: 3 });
      // right-angle mark at the foot of the arrow that leaves the sheet
      P.push({ t: 'line', pts: [[cOut[0] + ci * m, cOut[1] + si * m, 0], [cOut[0] + ci * m, cOut[1] + si * m, m], [cOut[0], cOut[1], m]], stroke: colOut, sw: 1.4 });
      P.push({ t: 'arrow', a: cOut, b: [cOut[0], cOut[1], yl], col: colOut, w: 3 });
      const nmIn = o.fields === 'perp' ? 'H' : 'E', nmOut = o.fields === 'perp' ? 'E' : 'H';
      const tipIn = [cIn[0] + inS[0] * hl, cIn[1] + inS[1] * hl, 0];
      P.push({ t: 'text', at: tipIn, dx: o.fields === 'perp' ? 9 : -9, dy: o.fields === 'perp' ? 12 : -5, html: nmIn, fill: colIn, size: 15, bold: true, anchor: o.fields === 'perp' ? 'start' : 'end' });
      P.push({ t: 'text', at: [cOut[0], cOut[1], yl], dx: 8, dy: 14, html: nmOut, fill: colOut, size: 15, bold: true });
    }
    // labels that ride along with the geometry
    const subT = (b, s) => `${b}<tspan dy="4" font-size="10">${s}</tspan>`;
    P.push({ t: 'text', at: pI, dx: -8, dy: 6, html: subT('k', 'i'), fill: K, anchor: 'end' });
    if (o.rays !== 'inc') {
      P.push({ t: 'text', at: pR, dx: 10, dy: 2, html: subT('k', 'r'), fill: K });
      P.push({ t: 'text', at: pT, dx: 10, dy: -4, html: subT('k', 't'), fill: K });
      P.push({ t: 'text', at: [-72 * Math.cos(ti / 2), 72 * Math.sin(ti / 2), 0], dy: 2, html: subT('θ', 'r'), fill: M, anchor: 'middle' });
      P.push({ t: 'text', at: [64 * Math.cos(tt / 2), 64 * Math.sin(tt / 2), 0], dy: 6, html: subT('θ', 't'), fill: M, anchor: 'middle' });
    }
    if (!o.noArc) P.push({ t: 'text', at: [-62 * Math.cos(ti / 2), -62 * Math.sin(ti / 2), 0], dy: 8, html: subT('θ', 'i'), fill: K, anchor: 'middle', bold: true });
    if (o.labels === 'min') {
      P.push({ t: 'text', at: [0, X + 30, 0], dx: 8, dy: 8, html: 'x', fill: K, size: 12 });
      P.push({ t: 'text', at: [ZR + 36, 0, 0], dx: 5, dy: 4, html: 'z', fill: M, size: 12 });
      P.push({ t: 'text', at: [0, 0, yEnd], dx: -3, dy: 16, html: 'y', fill: K, size: 12, anchor: 'end' });
    } else {
      P.push({ t: 'text', at: [0, X + 30, 0], dx: 8, dy: 8, html: 'x', fill: K });
      P.push({ t: 'text', at: [ZR + 36, 0, 0], dx: 6, dy: 4, html: 'z (normal)', fill: M });
      P.push({ t: 'text', at: [0, 0, yEnd], dx: -4, dy: 18, html: 'y', fill: K, only: '3d', anchor: 'end' });
      P.push({ t: 'text', at: [-ZL + 8, X - 20, 0], html: 'Medium 1', fill: K, bold: true, size: 12.5 });
      P.push({ t: 'text', at: [-ZL + 8, X - 35, 0], html: 'z &lt; 0', fill: K, size: 12.5 });
      P.push({ t: 'text', at: [ZR * 0.6, X, -Y * 0.55], dy: -7, html: 'Medium 2 (z &gt; 0)', fill: K, bold: true, size: 12.5, anchor: 'middle' });
    }
    return P;
  }
  function legend3(y) {
    return `<rect x="14" y="${y - 10}" width="14" height="11" rx="2" fill="var(--accent)" fill-opacity="0.28" stroke="var(--accent)" stroke-width="1.4"/>` +
      `<text x="34" y="${y}" fill="var(--accent)" font-size="12.5" font-weight="600">Boundary: the plane z = 0</text>` +
      `<rect x="232" y="${y - 10}" width="14" height="11" rx="2" fill="var(--warn)" fill-opacity="0.2" stroke="var(--warn)" stroke-width="1.3" stroke-dasharray="4 3"/>` +
      `<text x="252" y="${y}" fill="var(--warn)" font-size="12.5" font-weight="600">Plane of incidence: the x-z plane</text>`;
  }
  function eyeAt(p, col) {
    const x = p[0], y = p[1];
    return `<path d="M ${f1(x - 14)} ${f1(y)} Q ${f1(x)} ${f1(y - 11)} ${f1(x + 14)} ${f1(y)} Q ${f1(x)} ${f1(y + 11)} ${f1(x - 14)} ${f1(y)} Z" fill="var(--card)" stroke="${col}" stroke-width="2"/>` +
      `<circle cx="${f1(x)}" cy="${f1(y)}" r="4.4" fill="${col}"/>`;
  }

  // Figure 1: the scene in 3D, with the spot the flat diagrams are drawn from.
  const figSetup3D = (function () {
    const ox = 226, oy = 186, sc = 1.06;
    let s = `<svg viewBox="0 0 520 376" role="img" aria-label="Three dimensional view from the medium 1 side, a little to the left and above. Medium 2 is a block on the right. Its flat left face is the boundary, the plane z equals 0. The z axis is the normal and goes straight into that face. A flat sheet, the x z plane, cuts through the scene and holds the incoming ray, the reflected ray, the transmitted ray and the normal. Theta i is the angle between the incoming ray and the normal. The x axis runs up along the boundary inside the sheet. The y axis sticks out of the sheet toward an eye, which marks where the flat diagrams are drawn from." class="diagram">`;
    s += legend3(20);
    s += draw3(scene3({ eye: true }), [1], ox, oy, sc);
    const e = cam(1, ox, oy, sc)([0, 0, 160]);
    s += eyeAt(e, 'var(--ink)');
    s += `<rect x="${f1(e[0] + 20)}" y="${f1(e[1] - 16)}" width="150" height="36" rx="7" fill="var(--card)" stroke="var(--rule)" stroke-width="1"/>`;
    s += `<text x="${f1(e[0] + 28)}" y="${f1(e[1] - 1)}" fill="var(--ink)" font-size="12" font-weight="600">The flat diagrams are</text>`;
    s += `<text x="${f1(e[0] + 28)}" y="${f1(e[1] + 14)}" fill="var(--ink)" font-size="12" font-weight="600">drawn from here</text>`;
    s += `<text x="14" y="350" fill="var(--muted)" font-size="12">You stand in medium 1 and look at the block. θi is measured from the normal.</text>`;
    s += `<text x="14" y="366" fill="var(--muted)" font-size="12">The rays and the normal lie flat in the amber sheet. Only y sticks out of it.</text>`;
    return s + '</svg>';
  })();

  // Figure 2: the flat view at rest. Tapping the button swings the camera out to the 3D view and back.
  const figSetupFlat = (function () {
    const ox = 232, oy = 172, sc = 1.06;
    const ease = (t) => t * t * (3 - 2 * t), N = 10, us = [], kt = [];
    for (let i = 0; i <= N; i++) { us.push(ease(i / N)); kt.push(0.30 * i / N); }           // swing out
    us.push(1); kt.push(0.68);                                                             // hold
    for (let i = 1; i <= N; i++) { us.push(ease(1 - i / N)); kt.push(0.68 + 0.32 * i / N); } // swing back
    const anim = { keyTimes: kt.map((v) => (Math.round(v * 1000) / 1000)).join(';'), dur: '9s', trigger: 'obqSwing' };
    let s = `<svg viewBox="0 0 520 376" role="img" aria-label="The same scene seen from straight in front, looking back along the y axis. The amber sheet is now the page. The boundary face is seen edge on and is the vertical line, with the x axis running up it. Medium 2 is the shaded right half. The normal is the dashed z axis pointing right. The incoming ray arrives from the lower left, the reflected ray leaves to the upper left and the transmitted ray bends toward the normal on the right. The y axis points out of the page at the viewer. A button swings the camera out to the three dimensional view and back." class="diagram">`;
    s += legend3(20);
    s += draw3(scene3({}), us, ox, oy, sc, anim);
    // y in the flat view: a dot in a circle
    const yOp = us.map((u) => (u < 0.02 ? 1 : 0)).join(';');
    s += `<g>${outSym(26, 306, 'var(--ink)')}<text x="42" y="311" fill="var(--ink)" font-size="13">y points out of the page, at you</text>` +
      `<animate attributeName="opacity" values="${yOp}" keyTimes="${anim.keyTimes}" dur="${anim.dur}" begin="${anim.trigger}.click" fill="remove"/></g>`;
    s += `<g id="obqSwing" style="cursor:pointer" role="button" tabindex="0" aria-label="Swing the camera to the 3D view and back">` +
      `<rect x="330" y="289" width="176" height="34" rx="9" fill="var(--ink)"/>` +
      `<text x="418" y="311" fill="var(--paper)" font-size="13" font-weight="600" text-anchor="middle">▶ Swing the camera</text></g>`;
    s += `<text x="14" y="350" fill="var(--muted)" font-size="12">Flat view: you face the amber sheet. The boundary face is edge-on, so it is a line.</text>`;
    s += `<text x="14" y="366" fill="var(--muted)" font-size="12">Every diagram after this one is drawn this way.</text>`;
    return s + '</svg>';
  })();

  // Figure 3: the two polarizations in the same 3D view.
  const figPol3D = (function () {
    const sc = 0.88, pane = { rays: 'inc', labels: 'min', block: false, zr: 62, noArc: true };
    let s = `<svg viewBox="0 0 520 330" role="img" aria-label="Two three dimensional views of the incoming ray, each with the amber plane of incidence and the green boundary face. Left, perpendicular polarization: the electric field arrow sticks out of the sheet along y, toward the viewer, and the magnetic field lies flat in the sheet. Right, parallel polarization: the electric field lies flat in the sheet at a right angle to the ray, and the magnetic field sticks out of the sheet along y." class="diagram">`;
    s += `<text x="130" y="20" fill="var(--ink)" font-size="13.5" font-weight="600" text-anchor="middle">Perpendicular (TE)</text>`;
    s += `<text x="130" y="37" fill="var(--e)" font-size="12.5" text-anchor="middle">E sticks out of the sheet, along y</text>`;
    s += `<text x="392" y="20" fill="var(--ink)" font-size="13.5" font-weight="600" text-anchor="middle">Parallel (TM)</text>`;
    s += `<text x="392" y="37" fill="var(--e)" font-size="12.5" text-anchor="middle">E lies flat in the sheet</text>`;
    s += draw3(scene3(Object.assign({ fields: 'perp' }, pane)), [1], 148, 152, sc);
    s += draw3(scene3(Object.assign({ fields: 'par' }, pane)), [1], 410, 152, sc);
    s += `<line x1="260" y1="12" x2="260" y2="266" stroke="var(--rule)" stroke-width="1"/>`;
    s += `<text x="14" y="306" fill="var(--muted)" font-size="12">Amber sheet: plane of incidence. Green face: boundary. Same camera as step 1.</text>`;
    s += `<text x="14" y="290" fill="var(--muted)" font-size="12">The small corner mark shows the arrow that leaves the sheet at a right angle.</text>`;
    s += `<text x="14" y="322" fill="var(--muted)" font-size="12">In the flat view, the arrow that sticks out of the sheet becomes a dot in a circle.</text>`;
    return s + '</svg>';
  })();

  function figLayers(showAnswers) {
    const x0 = 150, yT = 60, h = 90, t2 = 11.537 * Math.PI / 180, t3 = 19.471 * Math.PI / 180, t1 = Math.PI / 6;
    const x1 = x0 + h * Math.tan(t2), x2 = x1 + h * Math.tan(t3), yM = yT + h, yB = yM + h;
    let s = `<svg viewBox="0 0 520 322" role="img" aria-label="A ray comes down through air at 30 degrees from the vertical, enters a 5 centimeter layer with relative permittivity 6.25, then a 5 centimeter layer with relative permittivity 2.25, and leaves into air. The sideways distance between the entry point and the exit point is d." class="diagram">`;
    s += `<rect x="20" y="${yT}" width="480" height="${h}" fill="var(--accent)" fill-opacity="0.16"/>`;
    s += `<rect x="20" y="${yM}" width="480" height="${h}" fill="var(--warn)" fill-opacity="0.14"/>`;
    [yT, yM, yB].forEach((y) => { s += `<line x1="20" y1="${y}" x2="500" y2="${y}" stroke="var(--ink)" stroke-width="1.6"/>`; });
    s += `<text x="492" y="40" fill="var(--ink)" font-size="13" text-anchor="end">Air</text>`;
    s += `<text x="492" y="${yT + 50}" fill="var(--ink)" font-size="13" text-anchor="end">εr = 6.25, 5 cm thick</text>`;
    s += `<text x="492" y="${yM + 50}" fill="var(--ink)" font-size="13" text-anchor="end">εr = 2.25, 5 cm thick</text>`;
    s += `<text x="492" y="${yB + 28}" fill="var(--ink)" font-size="13" text-anchor="end">Air</text>`;
    s += `<line x1="${x0}" y1="14" x2="${x0}" y2="${yB + 34}" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="5 5"/>`;
    s += arrow(x0 - 48 * Math.tan(t1), yT - 48, x0, yT, 'var(--e)', 2.6);
    s += arrow(x0, yT, x1, yM, 'var(--e)', 2.6) + arrow(x1, yM, x2, yB, 'var(--e)', 2.6);
    s += arrow(x2, yB, x2 + 34 * Math.tan(t1), yB + 34, 'var(--e)', 2.6);
    s += `<text x="${x0 - 34}" y="30" fill="var(--muted)" font-size="13" text-anchor="end">θi = 30°</text>`;
    s += `<text x="${x0 + 26}" y="${yT + 40}" fill="var(--muted)" font-size="13">${showAnswers ? 'θ₂ = 11.54°' : 'θ₂ = ?'}</text>`;
    s += `<text x="${x1 + 34}" y="${yM + 40}" fill="var(--muted)" font-size="13">${showAnswers ? 'θ₃ = 19.47°' : 'θ₃ = ?'}</text>`;
    s += `<text x="${f1(x2 + 28)}" y="${yB + 18}" fill="var(--muted)" font-size="13">${showAnswers ? 'θ₄ = 30°' : 'θ₄ = ?'}</text>`;
    s += `<line x1="${x0}" y1="${yB + 46}" x2="${f1(x2)}" y2="${yB + 46}" stroke="var(--ink)" stroke-width="1.6"/>`;
    s += `<line x1="${x0}" y1="${yB + 40}" x2="${x0}" y2="${yB + 52}" stroke="var(--ink)" stroke-width="1.6"/>`;
    s += `<line x1="${f1(x2)}" y1="${yB + 34}" x2="${f1(x2)}" y2="${yB + 52}" stroke="var(--ink)" stroke-width="1.6"/>`;
    s += `<text x="${f1((x0 + x2) / 2)}" y="${yB + 68}" fill="var(--ink)" font-size="13" text-anchor="middle" font-weight="600">${showAnswers ? 'd = 2.79 cm' : 'd = ?'}</text>`;
    return s + '</svg>';
  }

  /* ---------- small checker tool ---------- */
  function mountChecker(el) {
    el.innerHTML =
      '<p class="muted" style="font-size:14.5px;margin:0 0 10px">Type any two lossless, non-magnetic media and an angle. Use it to check a problem you made up, after you have worked it on paper.</p>' +
      '<div class="btnrow"><button class="btn small" id="oblique-chk-perp" aria-pressed="true">Perpendicular (E along y)</button>' +
      '<button class="btn small" id="oblique-chk-par" aria-pressed="false">Parallel (H along y)</button></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>ε<sub>r1</sub> (incident side)</span><input type="number" id="oblique-chk-e1" value="1" min="1" step="0.25"></label>' +
      '<label class="ctrl"><span>ε<sub>r2</sub> (far side)</span><input type="number" id="oblique-chk-e2" value="4" min="1" step="0.25"></label>' +
      '<label class="ctrl"><span>θ<sub>i</sub> in degrees</span><input type="number" id="oblique-chk-ti" value="36.87" min="0" max="89.9" step="0.01"></label>' +
      '</div><div class="readout" id="oblique-chk-out"></div>';
    let pol = 'perp';
    const $ = (id) => el.querySelector('#oblique-chk-' + id);
    function row(k, v) { return '<div><b style="text-transform:none">' + k + '</b><span>' + v + '</span></div>'; }
    function run() {
      const e1 = parseFloat($('e1').value), e2 = parseFloat($('e2').value), tid = parseFloat($('ti').value);
      const out = $('out');
      if (!(e1 >= 1) || !(e2 >= 1) || !(tid >= 0) || !(tid < 90)) { out.innerHTML = row('Input', 'Use ε values of at least 1 and an angle from 0 to 90'); return; }
      const n1 = Math.sqrt(e1), n2 = Math.sqrt(e2), ti = tid * Math.PI / 180, st = n1 / n2 * Math.sin(ti);
      const h1 = 120 * Math.PI / n1, h2 = 120 * Math.PI / n2;
      let html = row('η₁, η₂', h1.toFixed(1) + ' Ω, ' + h2.toFixed(1) + ' Ω');
      if (n1 > n2) html += row('Critical angle', (Math.asin(n2 / n1) * 180 / Math.PI).toFixed(2) + '°');
      html += row('Brewster angle (parallel only)', (Math.atan(n2 / n1) * 180 / Math.PI).toFixed(2) + '°');
      if (st > 1) { out.innerHTML = html + row('sin θt', st.toFixed(3) + ', larger than 1') + row('Result', 'Total internal reflection, |Γ| = 1'); return; }
      const tt = Math.asin(st), ci = Math.cos(ti), ct = Math.cos(tt);
      let G, T;
      if (pol === 'perp') { G = (h2 * ci - h1 * ct) / (h2 * ci + h1 * ct); T = 2 * h2 * ci / (h2 * ci + h1 * ct); }
      else { G = (h2 * ct - h1 * ci) / (h2 * ct + h1 * ci); T = 2 * h2 * ci / (h2 * ct + h1 * ci); }
      const Rp = G * G, Tp = T * T * (h1 * ct) / (h2 * ci);
      html += row('θt', (tt * 180 / Math.PI).toFixed(2) + '°') + row('cos θi, cos θt', ci.toFixed(4) + ', ' + ct.toFixed(4));
      html += row(pol === 'perp' ? 'Γ⊥' : 'Γ∥', G.toFixed(4)) + row(pol === 'perp' ? 'τ⊥' : 'τ∥', T.toFixed(4));
      html += row('R (power reflected)', Rp.toFixed(4)) + row('T (power transmitted)', Tp.toFixed(4));
      out.innerHTML = html;
    }
    function setPol(p) { pol = p; $('perp').setAttribute('aria-pressed', p === 'perp'); $('par').setAttribute('aria-pressed', p === 'par'); run(); }
    $('perp').addEventListener('click', function () { setPol('perp'); });
    $('par').addEventListener('click', function () { setPol('par'); });
    ['e1', 'e2', 'ti'].forEach(function (k) { $(k).addEventListener('input', run); });
    run();
  }

  /* ---------- content ---------- */
  EE370.register({
    id: 'oblique',
    title: 'Oblique incidence',
    blurb: R`<p>A plane wave hits a flat boundary at an angle. You are handed one field, such as $\tilde{\mathbf{E}}^i = \hat{\mathbf{y}}\,20e^{-j(3x+4z)}$, and asked for the polarization, the angle, and the reflected and transmitted fields. The whole problem is one fixed routine: read the exponent, use Snell's law, pick the right $\Gamma$ and $\tau$, then write each wave with the right direction vector.</p><p>The points are spread across the parts, so the early parts (polarization, angle, $k$, $\omega$) are quick marks you should always bank. Your homework only drilled perpendicular polarization. The 2020 final asked the parallel case with $\mathbf{H}$ given, so practice both here.</p>`,

    procedures: [
      {
        title: 'Recipe 1: read the wave',
        steps: [
          { title: 'Fix the picture before any math',
            body: R`<p>Picture medium 2 as a block with a flat face. That face (green) is the boundary, the plane $z=0$. You are standing in medium 1, a little to the left and above, looking at the block. The wave travels through medium 1 and hits the face at the origin.</p><p>The normal is the $z$ axis, the dashed line that goes straight into the face. Every angle in this topic is measured from that normal, never from the surface. The incoming ray and the normal together lie in one flat sheet (amber). That sheet is the plane of incidence, and the axes are set up so that it is the $x$-$z$ plane. The reflected and transmitted rays stay in the same sheet. That leaves $y$ as the only direction that sticks out of it.</p>`,
            fig: figSetup3D },
          { title: 'Turn and face the sheet',
            body: R`<p>Nobody draws the 3D scene on an exam. Walk around until you face the amber sheet head-on, which is the spot where the eye sits in the last picture, and look straight back along the $y$ axis. The sheet becomes the page. The boundary face is now seen edge-on, so it shrinks to the vertical line, and medium 2 is the shaded half to its right. The $y$ axis points out of the page at you.</p><p>Press the button in the figure to swing the camera out to the 3D view and back, and watch the green face collapse into the line. Every diagram after this one is the flat view. So a dot in a circle always means a field along $+\hat{\mathbf{y}}$, toward you, and a cross in a circle means $-\hat{\mathbf{y}}$, away from you.</p>`,
            fig: figSetupFlat },
          { title: 'Pull the wave vector out of the exponent',
            body: R`<p>Every plane wave carries $e^{-j(k_x x + k_z z)}$. The number next to $x$ is $k_x$ and the number next to $z$ is $k_z$. Those two are the sides of a right triangle, and the long side is the wavenumber of medium 1. This works whether the field you were given is $\mathbf{E}$ or $\mathbf{H}$, because both share the same exponent.</p>`,
            tex: R`k_1=\sqrt{k_x^2+k_z^2}\qquad\text{example: }\sqrt{3^2+4^2}=5\ \text{rad/m}`,
            fig: figK },
          { title: 'Get the angle of incidence',
            body: R`<p>The angle between the wave vector and the normal is $\theta_i$. In the triangle, $k_x$ is the side opposite that angle and $k_z$ is the side next to it. So the tangent is $k_x$ over $k_z$. Write down $\sin\theta_i = k_x/k_1$ and $\cos\theta_i = k_z/k_1$ right away, since you will use both several times.</p>`,
            tex: R`\tan\theta_i=\frac{k_x}{k_z}\qquad\text{example: }\theta_i=\tan^{-1}\!\left(\tfrac{3}{4}\right)=36.87^\circ,\ \ \sin\theta_i=0.6,\ \ \cos\theta_i=0.8` },
          { title: 'Get the frequency from k',
            body: R`<p>The wavenumber of a lossless medium is $k_1 = \omega\sqrt{\varepsilon_{r1}}/c$. Turn that around to get $\omega$. If medium 1 is air, this is just $\omega = k_1 c$. If medium 1 is a dielectric, you must divide by $\sqrt{\varepsilon_{r1}}$, and forgetting that is a common way to lose a part. The same $\omega$ goes into every time-domain answer in the problem.</p>`,
            tex: [R`\omega=\frac{k_1 c}{\sqrt{\varepsilon_{r1}}}\qquad f=\frac{\omega}{2\pi}`, R`\text{example (air): }\omega = 5\,(3\times10^{8}) = 1.5\times10^{9}\ \text{rad/s}`] },
          { title: 'Name the polarization',
            body: R`<p>Look at the unit vector on the field you were given. If $\mathbf{E}$ points along $\hat{\mathbf{y}}$, the electric field sticks out of the plane of incidence, and the wave is perpendicular polarized (also called TE). If $\mathbf{H}$ points along $\hat{\mathbf{y}}$, then $\mathbf{E}$ must lie inside the $x$-$z$ plane, and the wave is parallel polarized (also called TM). The name always describes what $\mathbf{E}$ does relative to the plane of incidence.</p>`,
            tex: R`\mathbf{E}\parallel\hat{\mathbf{y}}\ \Rightarrow\ \text{perpendicular (TE)}\qquad\qquad \mathbf{H}\parallel\hat{\mathbf{y}}\ \Rightarrow\ \text{parallel (TM)}`,
            fig: figPol3D }
        ]
      },
      {
        title: 'Recipe 2: reflect and transmit',
        steps: [
          { title: 'Find both impedances',
            body: R`<p>The reflection formulas run on the intrinsic impedance of each side. For a lossless, non-magnetic material it is the free-space value divided by $\sqrt{\varepsilon_r}$, which is the same as dividing by the index of refraction $n$. Air is $377\ \Omega$. A bigger $\varepsilon_r$ always means a smaller $\eta$.</p>`,
            tex: R`\eta=\frac{\eta_0}{\sqrt{\varepsilon_r}}=\frac{\eta_0}{n},\qquad \eta_0=120\pi\approx377\ \Omega` },
          { title: 'Use Snell to get the transmitted angle',
            body: R`<p>The reflected angle equals the incident angle. The transmitted angle comes from Snell's law. Compute $\sin\theta_t$ first, then $\theta_t$, then $\cos\theta_t$, and label each number as you write it. The formulas in the next step need $\cos\theta_t$, and writing the sine where the cosine belongs is an easy slip.</p>`,
            tex: [R`\theta_r=\theta_i,\qquad \sin\theta_t=\frac{n_1}{n_2}\sin\theta_i=\sqrt{\frac{\varepsilon_{r1}}{\varepsilon_{r2}}}\,\sin\theta_i`, R`\cos\theta_t=\sqrt{1-\sin^2\theta_t}`] },
          { title: 'Pick the pair that matches the polarization',
            body: R`<p>There are two sets of coefficients and you must use the one that matches the polarization you named. A way to keep them apart: in the perpendicular pair each $\eta$ is multiplied by the cosine of the other side's angle. In the parallel pair each $\eta$ keeps its own angle. At $\theta_i=0$ both pairs collapse to the normal-incidence formula, which is a quick memory check.</p>`,
            tex: [
              R`\Gamma_\perp=\frac{\eta_2\cos\theta_i-\eta_1\cos\theta_t}{\eta_2\cos\theta_i+\eta_1\cos\theta_t},\qquad \tau_\perp=\frac{2\eta_2\cos\theta_i}{\eta_2\cos\theta_i+\eta_1\cos\theta_t}=1+\Gamma_\perp`,
              R`\Gamma_\parallel=\frac{\eta_2\cos\theta_t-\eta_1\cos\theta_i}{\eta_2\cos\theta_t+\eta_1\cos\theta_i},\qquad \tau_\parallel=\frac{2\eta_2\cos\theta_i}{\eta_2\cos\theta_t+\eta_1\cos\theta_i}=(1+\Gamma_\parallel)\frac{\cos\theta_i}{\cos\theta_t}`
            ] },
          { title: 'Get the three amplitudes',
            body: R`<p>Call the incident electric amplitude $E_0$. If you were handed $\mathbf{H}$ with amplitude $H_0$, convert first with $E_0=\eta_1H_0$. The reflected electric amplitude is $\Gamma E_0$ and the transmitted one is $\tau E_0$. Each magnetic amplitude is the electric amplitude divided by the impedance of the medium that wave lives in, so the reflected wave uses $\eta_1$ and the transmitted wave uses $\eta_2$.</p>`,
            tex: R`E_0^r=\Gamma E_0,\qquad E_0^t=\tau E_0,\qquad H_0^i=\frac{E_0}{\eta_1},\quad H_0^r=\frac{\Gamma E_0}{\eta_1},\quad H_0^t=\frac{\tau E_0}{\eta_2}` },
          { title: 'Write the three exponents',
            body: R`<p>The incident wave keeps the exponent you were given. The reflected wave travels back toward $-z$, so only the sign in front of the $z$ term flips. The $x$ term never changes, in any of the three waves. The transmitted wave has the same $k_x$ and a new $z$ number, $k_2\cos\theta_t$, where $k_2=k_1\sqrt{\varepsilon_{r2}/\varepsilon_{r1}}$. Checking that $k_2\sin\theta_t$ equals the original $k_x$ takes ten seconds and catches most Snell mistakes.</p>`,
            tex: [R`\text{incident: } e^{-j(k_x x+k_z z)}\qquad \text{reflected: } e^{-j(k_x x-k_z z)}\qquad \text{transmitted: } e^{-j(k_x x+k_2\cos\theta_t\, z)}`, R`k_x=k_1\sin\theta_i=k_2\sin\theta_t`] },
          { title: 'Perpendicular case: attach the direction vectors',
            body: R`<p>For perpendicular polarization all three electric fields point along $\hat{\mathbf{y}}$, so $\mathbf{E}$ is easy. The magnetic fields lie in the $x$-$z$ plane, at a right angle to each ray. Use the three direction vectors below, with the amplitudes from the previous steps. You can rebuild any of them on the spot from $\mathbf{H}=\frac{1}{\eta}\hat{\mathbf{k}}\times\mathbf{E}$ if your sheet is not in front of you.</p>`,
            tex: [
              R`\tilde{\mathbf{E}}^i=\hat{\mathbf{y}}E_0,\qquad \tilde{\mathbf{E}}^r=\hat{\mathbf{y}}\,\Gamma_\perp E_0,\qquad \tilde{\mathbf{E}}^t=\hat{\mathbf{y}}\,\tau_\perp E_0`,
              R`\tilde{\mathbf{H}}^i=(-\hat{\mathbf{x}}\cos\theta_i+\hat{\mathbf{z}}\sin\theta_i)\frac{E_0}{\eta_1},\quad \tilde{\mathbf{H}}^r=(\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r)\frac{\Gamma_\perp E_0}{\eta_1},\quad \tilde{\mathbf{H}}^t=(-\hat{\mathbf{x}}\cos\theta_t+\hat{\mathbf{z}}\sin\theta_t)\frac{\tau_\perp E_0}{\eta_2}`,
              R`\text{(each one multiplied by its own exponent from the previous step)}`
            ],
            fig: figPerp },
          { title: 'Parallel case: attach the direction vectors',
            body: R`<p>For parallel polarization the roles swap. The magnetic fields point along $\pm\hat{\mathbf{y}}$ and the electric fields lie in the $x$-$z$ plane. Two things to watch. The reflected $\mathbf{H}$ carries a minus sign. And the reflected $\mathbf{E}$ has a plus in front of its $\hat{\mathbf{z}}$ part while the incident and transmitted ones have a minus. If you are given $\mathbf{H}$ and want $\mathbf{E}$ from scratch, use $\mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}$.</p>`,
            tex: [
              R`\tilde{\mathbf{E}}^i=(\hat{\mathbf{x}}\cos\theta_i-\hat{\mathbf{z}}\sin\theta_i)E_0,\quad \tilde{\mathbf{E}}^r=(\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r)\Gamma_\parallel E_0,\quad \tilde{\mathbf{E}}^t=(\hat{\mathbf{x}}\cos\theta_t-\hat{\mathbf{z}}\sin\theta_t)\tau_\parallel E_0`,
              R`\tilde{\mathbf{H}}^i=\hat{\mathbf{y}}\frac{E_0}{\eta_1},\qquad \tilde{\mathbf{H}}^r=-\hat{\mathbf{y}}\frac{\Gamma_\parallel E_0}{\eta_1},\qquad \tilde{\mathbf{H}}^t=\hat{\mathbf{y}}\frac{\tau_\parallel E_0}{\eta_2}`
            ],
            fig: figPar },
          { title: 'Convert to the time domain',
            body: R`<p>Multiply the phasor by $e^{j\omega t}$ and take the real part. With real amplitudes that turns $A\,e^{-j(k_xx+k_zz)}$ into $A\cos(\omega t-k_xx-k_zz)$. Every sign inside the exponent carries straight into the cosine, so the reflected wave shows $+k_z z$. A negative amplitude stays as a minus sign out front. Finish with the units: V/m for $\mathbf{E}$, A/m for $\mathbf{H}$.</p>`,
            tex: R`A\,e^{-j(k_xx+k_zz)}\ \longrightarrow\ A\cos(\omega t-k_xx-k_zz)` },
          { title: 'Power, then a 20 second check',
            body: R`<p>The average power density of any one of the three waves is its electric amplitude squared over twice the impedance of its medium, pointing along its own $\hat{\mathbf{k}}$. Before moving on, check the boundary. At $z=0$ the parts of the fields that lie along the surface ($x$ and $y$ components) must match on both sides: incident plus reflected equals transmitted. If that fails, a sign or a coefficient is wrong.</p>`,
            tex: [R`\mathbf{S}_{av}=\hat{\mathbf{k}}\,\frac{|E_0|^2}{2\eta}`, R`R=|\Gamma|^2,\qquad T=|\tau|^2\,\frac{\eta_1\cos\theta_t}{\eta_2\cos\theta_i},\qquad R+T=1`] }
        ]
      }
    ],

    traps: [
      R`<b>Angle from the wrong line.</b> $\theta_i$ is measured from the normal ($z$ axis), so $\tan\theta_i=k_x/k_z$. If you get $k_z/k_x$ you measured from the surface.`,
      R`<b>Wrong pair.</b> Decide perpendicular or parallel first and write the word next to your $\Gamma$. $\tau_\perp=1+\Gamma_\perp$, but $\tau_\parallel=(1+\Gamma_\parallel)\cos\theta_i/\cos\theta_t$.`,
      R`<b>Sine where the cosine goes.</b> The formulas use $\cos\theta_t$. Label $\sin\theta_t$ and $\cos\theta_t$ as separate lines. A common slip is writing 0.954 next to the label $\sin\theta_t$ when it is $\cos\theta_t$.`,
      R`<b>Reflected exponent.</b> Only the $z$ term changes sign. The $x$ term is the same in the incident, reflected and transmitted waves.`,
      R`<b>Skipping the 10 second Snell check.</b> $k_2\sin\theta_t$ must equal the $k_x$ you read at the start. If it does not, your $\theta_t$ is wrong.`,
      R`<b>Impedance upside down.</b> $\eta_2=\eta_0/\sqrt{\varepsilon_r}=\eta_0/n$. Glass has a smaller $\eta$ than air. And $\omega=k_1c/\sqrt{\varepsilon_{r1}}$ when medium 1 is not air.`,
      R`<b>H parallel to E.</b> $\mathbf{E}$, $\mathbf{H}$ and $\hat{\mathbf{k}}$ are always mutually perpendicular. If your $\mathbf{H}$ has the same unit vector as your $\mathbf{E}$, redo the cross product.`,
      R`<b>Brewster on the wrong polarization.</b> The Brewster angle only kills the reflection of a parallel polarized wave (for non-magnetic materials). A perpendicular wave always reflects.`,
      R`<b>Stopping early.</b> If a part asks for $\mathbf{E}$ and $\mathbf{H}$, write both as full expressions with direction, amplitude, cosine and units. An amplitude alone does not finish the part.`
    ],

    sheet: [
      { label: 'Read the exponent', tex: R`e^{-j(k_xx+k_zz)}:\quad k_1=\sqrt{k_x^2+k_z^2},\quad \tan\theta_i=\frac{k_x}{k_z},\quad \omega=\frac{k_1c}{\sqrt{\varepsilon_{r1}}}`, note: 'angle from the normal (z axis)' },
      { label: 'Snell and phase matching', tex: R`\theta_r=\theta_i,\qquad n_1\sin\theta_i=n_2\sin\theta_t,\quad n=\sqrt{\varepsilon_r},\qquad k_1\sin\theta_i=k_2\sin\theta_t`, note: 'k_x is the same in all three waves' },
      { label: 'Impedance', tex: R`\eta=\frac{\eta_0}{\sqrt{\varepsilon_r}}=\frac{377}{n}\ \Omega` },
      { label: 'Perpendicular (TE) coefficients', tex: R`\Gamma_\perp=\frac{\eta_2\cos\theta_i-\eta_1\cos\theta_t}{\eta_2\cos\theta_i+\eta_1\cos\theta_t},\qquad \tau_\perp=1+\Gamma_\perp`, note: 'E along y' },
      { label: 'Parallel (TM) coefficients', tex: R`\Gamma_\parallel=\frac{\eta_2\cos\theta_t-\eta_1\cos\theta_i}{\eta_2\cos\theta_t+\eta_1\cos\theta_i},\qquad \tau_\parallel=(1+\Gamma_\parallel)\frac{\cos\theta_i}{\cos\theta_t}`, note: 'H along y' },
      { label: 'Exponents of the three waves', tex: R`i:\ e^{-jk_1(x\sin\theta_i+z\cos\theta_i)}\quad r:\ e^{-jk_1(x\sin\theta_r-z\cos\theta_r)}\quad t:\ e^{-jk_2(x\sin\theta_t+z\cos\theta_t)}` },
      { label: 'Perpendicular field directions', tex: R`\begin{aligned}&\mathbf{E}^{i,r,t}:\ \hat{\mathbf{y}}\,(E_0,\ \Gamma_\perp E_0,\ \tau_\perp E_0)\\ &\mathbf{H}^i:(-\hat{\mathbf{x}}\cos\theta_i+\hat{\mathbf{z}}\sin\theta_i)\tfrac{E_0}{\eta_1}\quad \mathbf{H}^r:(\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r)\tfrac{\Gamma_\perp E_0}{\eta_1}\quad \mathbf{H}^t:(-\hat{\mathbf{x}}\cos\theta_t+\hat{\mathbf{z}}\sin\theta_t)\tfrac{\tau_\perp E_0}{\eta_2}\end{aligned}` },
      { label: 'Parallel field directions', tex: R`\begin{aligned}&\mathbf{E}^i:(\hat{\mathbf{x}}\cos\theta_i-\hat{\mathbf{z}}\sin\theta_i)E_0\quad \mathbf{E}^r:(\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r)\Gamma_\parallel E_0\quad \mathbf{E}^t:(\hat{\mathbf{x}}\cos\theta_t-\hat{\mathbf{z}}\sin\theta_t)\tau_\parallel E_0\\ &\mathbf{H}^i:\ \hat{\mathbf{y}}\tfrac{E_0}{\eta_1}\qquad \mathbf{H}^r:\ -\hat{\mathbf{y}}\tfrac{\Gamma_\parallel E_0}{\eta_1}\qquad \mathbf{H}^t:\ \hat{\mathbf{y}}\tfrac{\tau_\parallel E_0}{\eta_2}\end{aligned}`, note: 'if H is given, E0 = η1 H0' },
      { label: 'One field from the other', tex: R`\mathbf{H}=\frac{1}{\eta}\,\hat{\mathbf{k}}\times\mathbf{E},\qquad \mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}` },
      { label: 'Cross products', tex: R`\hat{\mathbf{x}}\times\hat{\mathbf{y}}=\hat{\mathbf{z}},\quad \hat{\mathbf{y}}\times\hat{\mathbf{z}}=\hat{\mathbf{x}},\quad \hat{\mathbf{z}}\times\hat{\mathbf{x}}=\hat{\mathbf{y}}`, note: 'swap the order, flip the sign' },
      { label: 'Brewster angle', tex: R`\tan\theta_B=\sqrt{\frac{\varepsilon_2}{\varepsilon_1}},\qquad \theta_B+\theta_t=90^\circ`, note: 'parallel polarization only' },
      { label: 'Critical angle', tex: R`\sin\theta_c=\frac{n_2}{n_1}=\sqrt{\frac{\varepsilon_{r2}}{\varepsilon_{r1}}}\quad(n_1\gt n_2)`, note: 'beyond it, |Γ| = 1' },
      { label: 'Power', tex: R`S_{av}=\frac{|E_0|^2}{2\eta},\qquad R=|\Gamma|^2,\qquad T=|\tau|^2\frac{\eta_1\cos\theta_t}{\eta_2\cos\theta_i},\qquad R+T=1`, note: 'power on a spot of area A: S A cos θ' }
    ],

    lookup: [
      { label: 'Three Layers, Then Oblique (Week 12 lesson)', url: '../layers-oblique-incidence/' },
      { label: "Snell's Law, Then Brewster (Week 13 lesson)", url: '../snell-brewster/' }
    ],

    tools: [{ id: 'oblique-checker', title: 'Γ and τ checker', mount: mountChecker }],

    problems: [
      /* ================= HW7 8.29 ================= */
      {
        id: 'oblique-829', kind: 'homework', source: 'HW7 8.29', title: 'Perpendicular wave, air onto a dielectric', minutes: 22, priority: 'core',
        statement: R`<p>A plane wave travels in air with electric field phasor $\tilde{\mathbf{E}}^i=\hat{\mathbf{y}}\,20\,e^{-j(3x+4z)}$ V/m. It strikes the flat surface of a dielectric with $\varepsilon_r=4$ that fills $z\ge0$. Find:</p><ol type="a"><li>the polarization of the incident wave,</li><li>the angle of incidence,</li><li>time-domain expressions for the reflected electric and magnetic fields,</li><li>time-domain expressions for the transmitted electric and magnetic fields,</li><li>the average power density carried by the wave in the dielectric.</li></ol>`,
        steps: [
          { title: 'Read the exponent',
            body: R`<p>The exponent is $-j(3x+4z)$, so $k_x=3$ and $k_z=4$ rad/m. Those are the two sides of the wave-vector triangle, and the wavenumber in air is the long side. Medium 1 is air, so the angular frequency is just $k_1$ times $c$. You will need this $\omega$ for every time-domain answer.</p>`,
            tex: [R`k_1=\sqrt{3^2+4^2}=5\ \text{rad/m}`, R`\omega=k_1c=5\,(3\times10^8)=1.5\times10^{9}\ \text{rad/s}`] },
          { title: '(a) Name the polarization',
            body: R`<p>The exponent only has $x$ and $z$ in it, so the wave travels in the $x$-$z$ plane. The boundary normal is $\hat{\mathbf{z}}$, which also lies in that plane, so the $x$-$z$ plane is the plane of incidence. The electric field points along $\hat{\mathbf{y}}$, straight out of that plane. That makes the wave perpendicular polarized (TE).</p>`,
            fig: poi({ pol: 'perp', ti: 36.87, tt: 17.46, m1: 'Air, η₁ = 377 Ω', m2: 'εr = 4, η₂ = 188.5 Ω', aria: 'Plane of incidence for homework 8.29. The incident ray arrives at 36.87 degrees from the normal and the transmitted ray leaves at 17.46 degrees. Electric fields point out of the page.' }) },
          { title: '(b) Angle of incidence',
            body: R`<p>The angle is measured from the normal, which is the $z$ axis. In the triangle, $k_x$ is opposite the angle and $k_z$ is next to it. Write the sine and cosine now, because the 3-4-5 triangle gives them exactly and you will reuse them.</p>`,
            tex: R`\theta_i=\tan^{-1}\!\left(\frac{k_x}{k_z}\right)=\tan^{-1}\!\left(\frac{3}{4}\right)=36.87^\circ,\qquad \sin\theta_i=0.6,\quad \cos\theta_i=0.8` },
          { title: 'Impedance of the dielectric and Snell',
            body: R`<p>The dielectric has $\varepsilon_r=4$, so its impedance is half of free space. Snell's law gives the sine of the transmitted angle, and then you need the cosine for the reflection formula. Keep the two labeled. The wave bends toward the normal because it enters the denser material.</p>`,
            tex: [R`\eta_1=377\ \Omega,\qquad \eta_2=\frac{377}{\sqrt4}=188.5\ \Omega`, R`\sin\theta_t=\sqrt{\frac{1}{4}}\,(0.6)=0.3\ \Rightarrow\ \theta_t=17.46^\circ,\qquad \cos\theta_t=0.954`] },
          { title: 'Reflection and transmission coefficients',
            body: R`<p>The wave is perpendicular polarized, so use $\Gamma_\perp$. Each impedance is multiplied by the cosine of the other side's angle. The result is negative, which means the reflected electric field is flipped relative to the incident one at the boundary. For this polarization $\tau$ is simply $1+\Gamma$.</p>`,
            tex: [R`\Gamma_\perp=\frac{\eta_2\cos\theta_i-\eta_1\cos\theta_t}{\eta_2\cos\theta_i+\eta_1\cos\theta_t}=\frac{188.5(0.8)-377(0.954)}{188.5(0.8)+377(0.954)}=\frac{150.8-359.6}{510.4}=-0.409`, R`\tau_\perp=1+\Gamma_\perp=0.591`] },
          { title: '(c) Reflected electric field',
            body: R`<p>The reflected amplitude is $\Gamma_\perp$ times the incident amplitude. It still points along $\hat{\mathbf{y}}$. The reflected wave heads back toward $-z$, so the $z$ term in the exponent flips sign while the $x$ term stays. Then convert to a cosine: the signs inside the exponent carry straight over.</p>`,
            tex: [R`E_0^r=\Gamma_\perp E_0=(-0.409)(20)=-8.18\ \text{V/m},\qquad \tilde{\mathbf{E}}^r=-\hat{\mathbf{y}}\,8.18\,e^{-j(3x-4z)}`, R`\mathbf{E}^r(x,z,t)=-\hat{\mathbf{y}}\,8.18\cos(1.5\times10^{9}t-3x+4z)\ \text{V/m}`] },
          { title: '(c) Reflected magnetic field, written out in full',
            body: R`<p>This is the line that is easy to leave off. The reflected $\mathbf{H}$ has direction $(\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r)$ and amplitude $\Gamma_\perp E_0/\eta_1$. You can also get the direction from $\hat{\mathbf{k}}_r\times\hat{\mathbf{y}}$ with $\hat{\mathbf{k}}_r=0.6\hat{\mathbf{x}}-0.8\hat{\mathbf{z}}$, which gives $0.8\hat{\mathbf{x}}+0.6\hat{\mathbf{z}}$, the same thing. Multiply the direction by the amplitude, including its minus sign.</p>`,
            tex: [R`\frac{\Gamma_\perp E_0}{\eta_1}=\frac{-8.18}{377}=-21.7\ \text{mA/m}`, R`\mathbf{H}^r(x,z,t)=(0.8\hat{\mathbf{x}}+0.6\hat{\mathbf{z}})(-21.7)\cos(\cdot)=(-\hat{\mathbf{x}}\,17.4-\hat{\mathbf{z}}\,13.0)\cos(1.5\times10^{9}t-3x+4z)\ \text{mA/m}`] },
          { title: '(d) Transmitted electric field',
            body: R`<p>The transmitted amplitude is $\tau_\perp E_0$. Inside the dielectric the wavenumber doubles because $\sqrt{\varepsilon_r}=2$. Split $k_2$ into its $x$ and $z$ parts with the transmitted angle. The $x$ part comes out as 3, the same as the incident wave, which confirms the Snell step.</p>`,
            tex: [R`E_0^t=\tau_\perp E_0=0.591(20)=11.82\ \text{V/m},\qquad k_2=k_1\sqrt{\varepsilon_r}=10\ \text{rad/m}`, R`k_2\sin\theta_t=10(0.3)=3,\qquad k_2\cos\theta_t=10(0.954)=9.54`, R`\mathbf{E}^t(x,z,t)=\hat{\mathbf{y}}\,11.82\cos(1.5\times10^{9}t-3x-9.54z)\ \text{V/m}`] },
          { title: '(d) Transmitted magnetic field',
            body: R`<p>The transmitted $\mathbf{H}$ has direction $(-\hat{\mathbf{x}}\cos\theta_t+\hat{\mathbf{z}}\sin\theta_t)$. Its amplitude uses $\eta_2$, because this wave lives in the dielectric. The magnetic field in the dielectric is larger than the incident one even though the electric field is smaller, since the impedance dropped by half.</p>`,
            tex: [R`\frac{E_0^t}{\eta_2}=\frac{11.82}{188.5}=62.7\ \text{mA/m}`, R`\mathbf{H}^t(x,z,t)=(-\hat{\mathbf{x}}\,59.8+\hat{\mathbf{z}}\,18.8)\cos(1.5\times10^{9}t-3x-9.54z)\ \text{mA/m}`] },
          { title: '(e) Power density in the dielectric',
            body: R`<p>The average power density of the transmitted wave is its electric amplitude squared over twice $\eta_2$. It points along the transmitted direction $\hat{\mathbf{k}}_t=0.3\hat{\mathbf{x}}+0.954\hat{\mathbf{z}}$. Giving both the size and the vector covers whichever one the grader wants.</p>`,
            tex: [R`S_{av}^t=\frac{|E_0^t|^2}{2\eta_2}=\frac{(11.82)^2}{2(188.5)}=0.370\ \text{W/m}^2`, R`\mathbf{S}_{av}^t=0.370\,(0.3\hat{\mathbf{x}}+0.954\hat{\mathbf{z}})=\hat{\mathbf{x}}\,0.111+\hat{\mathbf{z}}\,0.353\ \text{W/m}^2`] },
          { title: '20 second check',
            body: R`<p>Three quick tests. The $x$ number in every cosine is 3, so phase matching holds. The electric field is along the surface, so incident plus reflected must equal transmitted: $20-8.18=11.82$. And the power bookkeeping closes: $R=|\Gamma|^2=0.167$ and $T=|\tau|^2\,\eta_1\cos\theta_t/(\eta_2\cos\theta_i)=0.833$, which add to 1.</p>`,
            tex: R`20+(-8.18)=11.82\ \checkmark\qquad R+T=0.167+0.833=1\ \checkmark` }
        ],
        answers: [
          { label: R`(a) Polarization`, value: R`Perpendicular (TE): $\mathbf{E}$ is along $\hat{\mathbf{y}}$, out of the $x$-$z$ plane of incidence` },
          { label: R`(b) $\theta_i$`, value: R`$36.87^\circ$` },
          { label: R`(c) $\mathbf{E}^r$`, value: R`$-\hat{\mathbf{y}}\,8.18\cos(1.5\times10^{9}t-3x+4z)$ V/m` },
          { label: R`(c) $\mathbf{H}^r$`, value: R`$(-\hat{\mathbf{x}}\,17.4-\hat{\mathbf{z}}\,13.0)\cos(1.5\times10^{9}t-3x+4z)$ mA/m` },
          { label: R`(d) $\mathbf{E}^t$`, value: R`$\hat{\mathbf{y}}\,11.82\cos(1.5\times10^{9}t-3x-9.54z)$ V/m` },
          { label: R`(d) $\mathbf{H}^t$`, value: R`$(-\hat{\mathbf{x}}\,59.8+\hat{\mathbf{z}}\,18.8)\cos(1.5\times10^{9}t-3x-9.54z)$ mA/m` },
          { label: R`(e) $\mathbf{S}_{av}^t$`, value: R`$0.370$ W/m$^2$ along $\hat{\mathbf{k}}_t$, or $\hat{\mathbf{x}}\,0.111+\hat{\mathbf{z}}\,0.353$ W/m$^2$` }
        ],
        yourWork: R`<p>Check your numbers against these: $k_1=5$, $\theta_i=36.87^\circ$, $\Gamma_\perp=-0.409$, $\tau_\perp=0.591$, both transmitted fields, and $0.37$ W/m$^2$.</p><ul class="facts"><li><b>Do not stop early.</b> In (c) you find the direction $0.6\hat{\mathbf{z}}+0.8\hat{\mathbf{x}}$ and the amplitude $-21.7$ mA/m. The final $\mathbf{H}^r$ expression still has to be written. On the exam that is the line that earns the points.</li><li><b>Label slip.</b> A common slip is writing "$\sin\theta_t=0.954$". That number is $\cos\theta_t$. A mislabeled line is how the wrong one ends up in a formula.</li></ul>`
      },

      /* ================= HW7 8.35 ================= */
      {
        id: 'oblique-835', kind: 'homework', source: 'HW7 8.35', title: 'Green light into glass', minutes: 15, priority: 'core',
        statement: R`<p>A perpendicularly polarized wave in air hits a flat air-glass boundary at an incidence angle of $30^\circ$. The frequency is 600 THz (green light, $1\ \text{THz}=10^{12}$ Hz) and the glass has index of refraction $n=1.6$. The incident electric field amplitude is 50 V/m. Find:</p><ol type="a"><li>the reflection and transmission coefficients,</li><li>the instantaneous (time-domain) expressions for $\mathbf{E}$ and $\mathbf{H}$ in the glass.</li></ol>`,
        steps: [
          { title: 'Sort the givens',
            body: R`<p>This problem hands you the angle and the index directly, so there is no exponent to read. Perpendicular polarization means $\mathbf{E}$ is along $\hat{\mathbf{y}}$ with the usual geometry. The glass impedance is free space divided by $n$, since $n=\sqrt{\varepsilon_r}$ for a non-magnetic material.</p>`,
            tex: R`\eta_1=377\ \Omega,\qquad \eta_2=\frac{\eta_0}{n}=\frac{377}{1.6}=235.6\ \Omega` },
          { title: 'Snell for the transmitted angle',
            body: R`<p>Use $n_1\sin\theta_i=n_2\sin\theta_t$ with $n_1=1$. Then take the cosine of both angles and write them on their own line. Those two cosines are the only trig values the coefficient formula needs.</p>`,
            tex: [R`\sin\theta_t=\frac{\sin30^\circ}{1.6}=0.3125\ \Rightarrow\ \theta_t=18.21^\circ`, R`\cos\theta_i=0.866,\qquad \cos\theta_t=0.950`] },
          { title: '(a) Reflection coefficient',
            body: R`<p>Perpendicular polarization, so use $\Gamma_\perp$. The top is negative because $\eta_1\cos\theta_t$ is the bigger term when going from air into glass. About 27 percent of the field amplitude reflects, with a sign flip.</p>`,
            tex: R`\Gamma_\perp=\frac{235.6(0.866)-377(0.950)}{235.6(0.866)+377(0.950)}=\frac{204.1-358.1}{562.2}=-0.274` },
          { title: '(a) Transmission coefficient',
            body: R`<p>For perpendicular polarization $\tau_\perp=1+\Gamma_\perp$. Do the subtraction slowly: $1-0.274$ is $0.726$. A common slip is writing $0.766$ here and the correct $0.726$ later. On an exam the grader reads part (a) as written, so that slip costs a point even when part (b) is right.</p>`,
            tex: R`\tau_\perp=1+\Gamma_\perp=1-0.274=0.726` },
          { title: 'Frequency and both wavenumbers',
            body: R`<p>Time-domain answers need $\omega$, and the exponent needs the wavenumber in the glass. In air $k_1=\omega/c$. In glass the wave is slower by the factor $n$, so $k_2=nk_1$. The numbers are huge because this is light, with a free-space wavelength of 500 nm.</p>`,
            tex: [R`\omega=2\pi(6\times10^{14})=3.77\times10^{15}\ \text{rad/s}`, R`k_1=\frac{\omega}{c}=1.257\times10^{7}\ \text{rad/m},\qquad k_2=1.6\,k_1=2.011\times10^{7}\ \text{rad/m}`] },
          { title: 'Split the transmitted wave vector',
            body: R`<p>The transmitted wave travels along $\hat{\mathbf{x}}\sin\theta_t+\hat{\mathbf{z}}\cos\theta_t$, so multiply $k_2$ by the sine for the $x$ number and by the cosine for the $z$ number. As a check, the $x$ number must equal $k_1\sin\theta_i$ from the air side, and it does.</p>`,
            tex: [R`k_2\sin\theta_t=2.011\times10^{7}(0.3125)=6.28\times10^{6}\ \text{rad/m}\quad(=k_1\sin30^\circ\ \checkmark)`, R`k_2\cos\theta_t=2.011\times10^{7}(0.950)=1.91\times10^{7}\ \text{rad/m}`] },
          { title: '(b) Electric field in the glass',
            body: R`<p>The transmitted amplitude is $\tau_\perp$ times 50 V/m. The field keeps pointing along $\hat{\mathbf{y}}$, because perpendicular polarization stays perpendicular across the boundary. Put the two wave-vector numbers into the cosine with minus signs, since the wave moves toward $+x$ and $+z$.</p>`,
            tex: [R`E_0^t=0.726(50)=36.3\ \text{V/m}`, R`\mathbf{E}^t(x,z,t)=\hat{\mathbf{y}}\,36.3\cos(3.77\times10^{15}t-6.28\times10^{6}x-1.91\times10^{7}z)\ \text{V/m}`] },
          { title: '(b) Magnetic field in the glass',
            body: R`<p>Use $\mathbf{H}=\frac{1}{\eta_2}\hat{\mathbf{k}}_t\times\mathbf{E}$. The cross product $(\hat{\mathbf{x}}\sin\theta_t+\hat{\mathbf{z}}\cos\theta_t)\times\hat{\mathbf{y}}$ gives $\hat{\mathbf{z}}\sin\theta_t-\hat{\mathbf{x}}\cos\theta_t$, because $\hat{\mathbf{z}}\times\hat{\mathbf{y}}=-\hat{\mathbf{x}}$. That minus sign on the $\hat{\mathbf{x}}$ part is the one to watch. The amplitude divides by the glass impedance.</p>`,
            tex: [R`\frac{E_0^t}{\eta_2}=\frac{36.3}{235.6}=0.154\ \text{A/m}`, R`\mathbf{H}^t(x,z,t)=(-\hat{\mathbf{x}}\,0.146+\hat{\mathbf{z}}\,0.0481)\cos(3.77\times10^{15}t-6.28\times10^{6}x-1.91\times10^{7}z)\ \text{A/m}`] },
          { title: '20 second check',
            body: R`<p>Tangential $\mathbf{E}$ must be continuous at the surface: $50+\Gamma_\perp(50)=50-13.7=36.3$ V/m, which matches the transmitted amplitude. The size of $\mathbf{H}^t$ is $\sqrt{0.146^2+0.0481^2}=0.154$ A/m, matching $E_0^t/\eta_2$. And $\mathbf{H}^t$ has no $\hat{\mathbf{y}}$ part, so it is perpendicular to $\mathbf{E}^t$ as it must be.</p>`,
            tex: R`50-13.7=36.3\ \checkmark\qquad \sqrt{0.146^2+0.0481^2}=0.154\ \checkmark` }
        ],
        answers: [
          { label: R`(a) $\Gamma_\perp$`, value: R`$-0.274$` },
          { label: R`(a) $\tau_\perp$`, value: R`$0.726$` },
          { label: R`(b) $\mathbf{E}^t$`, value: R`$\hat{\mathbf{y}}\,36.3\cos(3.77\times10^{15}t-6.28\times10^{6}x-1.91\times10^{7}z)$ V/m` },
          { label: R`(b) $\mathbf{H}^t$`, value: R`$(-\hat{\mathbf{x}}\,0.146+\hat{\mathbf{z}}\,0.0481)\cos(3.77\times10^{15}t-6.28\times10^{6}x-1.91\times10^{7}z)$ A/m` }
        ],
        yourWork: R`<p>A few slips to avoid.</p><ul class="facts"><li><b>Arithmetic slip in (a).</b> Writing $\tau_\perp=1+\Gamma_\perp=0.766$. The correct value is $0.726$.</li><li><b>Sign slip in the cross product.</b> $\hat{\mathbf{k}}_t\times\hat{\mathbf{y}}=\sin\theta_t\,\hat{\mathbf{z}}-\cos\theta_t\,\hat{\mathbf{x}}$. The $\hat{\mathbf{x}}$ term carries a minus sign.</li></ul>`
      },

      /* ================= HW7 8.33 ================= */
      {
        id: 'oblique-833', kind: 'homework', source: 'HW7 8.33', title: 'Refraction angle at Brewster', minutes: 6, priority: 'core',
        statement: R`<p>A parallel polarized plane wave travels from air onto a dielectric with $\varepsilon_r=9$, arriving exactly at the Brewster angle. What is the angle of refraction (the transmitted angle)?</p>`,
        steps: [
          { title: 'Recall what the Brewster angle is',
            body: R`<p>The Brewster angle is the one angle of incidence where a parallel polarized wave has no reflection at all, $\Gamma_\parallel=0$. For non-magnetic materials it exists only for parallel polarization. The problem tells you the wave arrives at that angle, so your first job is to compute it.</p>`,
            tex: R`\tan\theta_B=\sqrt{\frac{\varepsilon_2}{\varepsilon_1}}` },
          { title: 'Compute the Brewster angle',
            body: R`<p>Medium 1 is air and medium 2 has $\varepsilon_r=9$, so the ratio under the root is 9. Make sure the far-side permittivity is on top. If you flip the ratio you get $18.43^\circ$, which is the answer to the next step and a sign that the fraction was upside down.</p>`,
            tex: R`\tan\theta_B=\sqrt{\frac{9}{1}}=3\ \Rightarrow\ \theta_i=\theta_B=71.57^\circ` },
          { title: 'Apply Snell at that angle',
            body: R`<p>Now treat it as any refraction problem. The index of the dielectric is $\sqrt9=3$. Snell's law gives the sine of the transmitted angle, and the inverse sine gives the angle itself.</p>`,
            tex: R`\sin\theta_t=\frac{\sin71.57^\circ}{3}=\frac{0.9487}{3}=0.3162\ \Rightarrow\ \theta_t=18.43^\circ` },
          { title: 'See the shortcut',
            body: R`<p>Add the two angles: $71.57^\circ+18.43^\circ=90^\circ$. At the Brewster angle the incident and transmitted angles always add to a right angle. If a problem says "at the Brewster angle", you can get $\theta_t$ in one line as $90^\circ-\theta_B$ and use Snell as the check.</p>`,
            tex: R`\theta_B+\theta_t=90^\circ\ \Rightarrow\ \theta_t=90^\circ-71.57^\circ=18.43^\circ` },
          { title: '20 second check',
            body: R`<p>Put the angles into the top of $\Gamma_\parallel$ and confirm it is zero. With $\eta_2=377/3=125.7\ \Omega$, the two terms are $125.7\cos18.43^\circ=119.2$ and $377\cos71.57^\circ=119.2$. They cancel, so there is no reflected wave, which is what the Brewster angle promises.</p>`,
            tex: R`\eta_2\cos\theta_t-\eta_1\cos\theta_i=119.2-119.2=0\ \checkmark` }
        ],
        answers: [
          { label: R`$\theta_B$`, value: R`$71.57^\circ$` },
          { label: R`$\theta_t$`, value: R`$18.43^\circ$` }
        ],
        yourWork: R`<p>$\theta_B=71.57^\circ$ and $\theta_t=18.43^\circ$ through Snell. A useful shortcut is $\theta_B+\theta_t=90^\circ$, which turns this into a one-line problem and gives you a free check.</p>`
      },

      /* ================= HW6 8.20 ================= */
      {
        id: 'oblique-820', kind: 'homework', source: 'HW6 8.20', title: 'Ray through two layers', minutes: 8, priority: 'core',
        statement: R`<p>A parallel polarized plane wave in air arrives at $\theta_i=30^\circ$ on a stack of two dielectric layers, each 5 cm thick and non-magnetic. The first layer has $\varepsilon_r=6.25$ and the second has $\varepsilon_r=2.25$. Below the stack is air again.</p><ol type="a"><li>Find the transmission angles $\theta_2$ (in the first layer), $\theta_3$ (in the second layer) and $\theta_4$ (in the air below).</li><li>Find the lateral distance $d$ between where the ray enters the stack and where it leaves.</li></ol>`,
        fig: figLayers(false),
        steps: [
          { title: 'Turn each layer into an index',
            body: R`<p>Only angles are asked, so you do not need $\Gamma$ or the polarization at all. Snell's law runs on the index of refraction, $n=\sqrt{\varepsilon_r}$ for non-magnetic materials. Write the four indices in order from top to bottom.</p>`,
            tex: R`n_{air}=1,\qquad n_2=\sqrt{6.25}=2.5,\qquad n_3=\sqrt{2.25}=1.5,\qquad n_4=1` },
          { title: '(a) Angle in the first layer',
            body: R`<p>Apply Snell at the top surface. The ray goes from index 1 into index 2.5, so it bends strongly toward the normal. Keep the value of $n\sin\theta$ handy: it is $0.5$, and it stays the same at every flat, parallel boundary in the stack.</p>`,
            tex: R`1\cdot\sin30^\circ=2.5\sin\theta_2\ \Rightarrow\ \sin\theta_2=0.2\ \Rightarrow\ \theta_2=11.54^\circ` },
          { title: '(a) Angle in the second layer',
            body: R`<p>At the middle surface, use the same conserved number. Since $n\sin\theta=0.5$ everywhere, you can go straight from the air value to any layer without walking through the ones in between. The second layer is less dense than the first, so the ray bends back away from the normal.</p>`,
            tex: R`1.5\sin\theta_3=0.5\ \Rightarrow\ \sin\theta_3=0.3333\ \Rightarrow\ \theta_3=19.47^\circ` },
          { title: '(a) Angle back in air',
            body: R`<p>Below the stack the index is 1 again, so $\sin\theta_4=0.5$. The ray leaves at the same angle it came in with. That is always true for a stack of parallel slabs with the same material above and below: the layers shift the ray sideways but do not change its final direction.</p>`,
            tex: R`1\cdot\sin\theta_4=0.5\ \Rightarrow\ \theta_4=30^\circ` },
          { title: '(b) Sideways travel in each layer',
            body: R`<p>Inside one layer the ray is the long side of a right triangle. The thickness is the side along the normal and the sideways travel is the opposite side, so sideways travel equals thickness times $\tan\theta$. Do each layer with its own angle, then add.</p>`,
            tex: [R`d_2=5\tan11.54^\circ=5(0.2041)=1.02\ \text{cm},\qquad d_3=5\tan19.47^\circ=5(0.3536)=1.77\ \text{cm}`, R`d=d_2+d_3=2.79\ \text{cm}`],
            fig: figLayers(true) },
          { title: '20 second check',
            body: R`<p>The denser layer should have the smaller angle, and it does ($11.54^\circ$ in $\varepsilon_r=6.25$, $19.47^\circ$ in $\varepsilon_r=2.25$). The exit angle equals the entry angle. And $d$ must be smaller than what a straight $30^\circ$ ray would give, $10\tan30^\circ=5.77$ cm, because both layers bend the ray toward the normal.</p>`,
            tex: R`2.79\ \text{cm}\lt 10\tan30^\circ=5.77\ \text{cm}\ \checkmark` }
        ],
        answers: [
          { label: R`(a) $\theta_2,\ \theta_3,\ \theta_4$`, value: R`$11.54^\circ,\ 19.47^\circ,\ 30^\circ$` },
          { label: R`(b) $d$`, value: R`$2.79$ cm` }
        ],
      },

      /* ================= Variant A: parallel, H given ================= */
      {
        id: 'oblique-va', kind: 'variant', source: 'Like 2020 Final P2 and HW7 8.29', title: 'Parallel polarization with H given', minutes: 25, priority: 'core',
        statement: R`<p>A plane wave in air has magnetic field phasor $\tilde{\mathbf{H}}^i=\hat{\mathbf{y}}\,0.05\,e^{-j(8x+6z)}$ A/m. It strikes a lossless, non-magnetic dielectric with $\varepsilon_r=4$ that fills $z\ge0$. Find:</p><ol type="a"><li>the polarization of the incident wave,</li><li>the angle of incidence, the wavenumber $k_1$ and the angular frequency $\omega$,</li><li>the phasor of the incident electric field,</li><li>the transmitted angle and the coefficients $\Gamma$ and $\tau$,</li><li>time-domain expressions for the reflected $\mathbf{E}$ and $\mathbf{H}$,</li><li>time-domain expressions for the transmitted $\mathbf{E}$ and $\mathbf{H}$.</li></ol>`,
        steps: [
          { title: 'Read the exponent',
            body: R`<p>The exponent belongs to the wave, so it works the same when the field in front of it is $\mathbf{H}$. Here $k_x=8$ and $k_z=6$ rad/m. This is a 6-8-10 triangle, so the sine and cosine are exact. Medium 1 is air, so $\omega=k_1c$.</p>`,
            tex: [R`k_1=\sqrt{8^2+6^2}=10\ \text{rad/m},\qquad \theta_i=\tan^{-1}\!\left(\frac{8}{6}\right)=53.13^\circ,\quad \sin\theta_i=0.8,\ \cos\theta_i=0.6`, R`\omega=k_1c=3\times10^{9}\ \text{rad/s}\quad(f=477\ \text{MHz})`] },
          { title: '(a) Name the polarization',
            body: R`<p>The magnetic field points along $\hat{\mathbf{y}}$, out of the $x$-$z$ plane of incidence. The electric field has to be perpendicular to both $\mathbf{H}$ and the direction of travel, which forces it to lie inside the $x$-$z$ plane. Electric field in the plane of incidence means parallel polarization (TM). From here on, every formula you pick must be the parallel one.</p>`,
            fig: poi({ pol: 'par', ti: 53.13, tt: 23.58, m1: 'Air, η₁ = 377 Ω', m2: 'εr = 4, η₂ = 188.5 Ω', aria: 'Plane of incidence for the parallel polarization practice problem. The incident ray arrives at 53.13 degrees and the transmitted ray leaves at 23.58 degrees. Magnetic fields are along y and electric fields lie in the page.' }) },
          { title: '(c) Size of the incident electric field',
            body: R`<p>The formulas for $\Gamma$ and $\tau$ act on the electric amplitude $E_0$, so convert first. In any plane wave the electric and magnetic amplitudes are tied by the impedance of the medium. In air that is $377\ \Omega$.</p>`,
            tex: R`E_0=\eta_1H_0=377(0.05)=18.85\ \text{V/m}` },
          { title: '(c) Direction of the incident electric field',
            body: R`<p>For parallel polarization the incident $\mathbf{E}$ points along $\hat{\mathbf{x}}\cos\theta_i-\hat{\mathbf{z}}\sin\theta_i$. If you want to derive it, use $\mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}$ with $\hat{\mathbf{k}}_i=0.8\hat{\mathbf{x}}+0.6\hat{\mathbf{z}}$: the cross product with $\hat{\mathbf{y}}$ is $0.8\hat{\mathbf{z}}-0.6\hat{\mathbf{x}}$, and the minus sign flips it to $0.6\hat{\mathbf{x}}-0.8\hat{\mathbf{z}}$. The exponent is the same one $\mathbf{H}$ has.</p>`,
            tex: R`\tilde{\mathbf{E}}^i=(0.6\hat{\mathbf{x}}-0.8\hat{\mathbf{z}})(18.85)\,e^{-j(8x+6z)}=(\hat{\mathbf{x}}\,11.31-\hat{\mathbf{z}}\,15.08)\,e^{-j(8x+6z)}\ \text{V/m}` },
          { title: '(d) Impedance and Snell',
            body: R`<p>The dielectric has half the impedance of air. Snell gives the sine of the transmitted angle, then get the cosine and label it. The wave bends toward the normal going into the denser side.</p>`,
            tex: [R`\eta_2=\frac{377}{\sqrt4}=188.5\ \Omega`, R`\sin\theta_t=\frac{0.8}{2}=0.4\ \Rightarrow\ \theta_t=23.58^\circ,\qquad \cos\theta_t=0.9165`] },
          { title: '(d) Reflection coefficient, parallel version',
            body: R`<p>In the parallel formula each impedance keeps its own angle: $\eta_2$ goes with $\cos\theta_t$ and $\eta_1$ goes with $\cos\theta_i$. The result is small and negative. It is small because $53.13^\circ$ is not far below the Brewster angle of this boundary, $\tan^{-1}(2)=63.43^\circ$, where the reflection would vanish.</p>`,
            tex: R`\Gamma_\parallel=\frac{\eta_2\cos\theta_t-\eta_1\cos\theta_i}{\eta_2\cos\theta_t+\eta_1\cos\theta_i}=\frac{188.5(0.9165)-377(0.6)}{188.5(0.9165)+377(0.6)}=\frac{172.8-226.2}{399.0}=-0.134` },
          { title: '(d) Transmission coefficient, parallel version',
            body: R`<p>Here is the place the two polarizations differ most. For parallel polarization $\tau$ is $(1+\Gamma)$ times the ratio of the cosines. If you write $1+\Gamma=0.866$ and stop, the transmitted fields will be wrong by that cosine ratio.</p>`,
            tex: R`\tau_\parallel=(1+\Gamma_\parallel)\frac{\cos\theta_i}{\cos\theta_t}=(0.866)\frac{0.6}{0.9165}=0.567` },
          { title: '(e) Reflected electric field',
            body: R`<p>The reflected amplitude is $\Gamma_\parallel E_0$. Its direction is $\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r$, with a plus on the $\hat{\mathbf{z}}$ part this time. The exponent flips only the $z$ sign. Multiply the negative amplitude through both components.</p>`,
            tex: [R`\Gamma_\parallel E_0=(-0.134)(18.85)=-2.525\ \text{V/m}`, R`\mathbf{E}^r(x,z,t)=(0.6\hat{\mathbf{x}}+0.8\hat{\mathbf{z}})(-2.525)\cos(\cdot)=(-\hat{\mathbf{x}}\,1.515-\hat{\mathbf{z}}\,2.020)\cos(3\times10^{9}t-8x+6z)\ \text{V/m}`] },
          { title: '(e) Reflected magnetic field',
            body: R`<p>The reflected $\mathbf{H}$ is $-\hat{\mathbf{y}}$ times $\Gamma_\parallel E_0/\eta_1$. The formula has a minus sign and the amplitude is also negative, so the two cancel and the reflected $\mathbf{H}$ ends up along $+\hat{\mathbf{y}}$. Write both minus signs on paper before you cancel them.</p>`,
            tex: R`\mathbf{H}^r(x,z,t)=-\hat{\mathbf{y}}\,\frac{-2.525}{377}\cos(\cdot)=\hat{\mathbf{y}}\,6.70\cos(3\times10^{9}t-8x+6z)\ \text{mA/m}` },
          { title: '(f) Transmitted fields',
            body: R`<p>The transmitted electric amplitude is $\tau_\parallel E_0$ and its direction is $\hat{\mathbf{x}}\cos\theta_t-\hat{\mathbf{z}}\sin\theta_t$. In the dielectric $k_2=2k_1=20$ rad/m, which splits into $20(0.4)=8$ along $x$ and $20(0.9165)=18.33$ along $z$. The magnetic field is along $+\hat{\mathbf{y}}$ with amplitude $\tau_\parallel E_0/\eta_2$.</p>`,
            tex: [R`\tau_\parallel E_0=0.567(18.85)=10.69\ \text{V/m}`, R`\mathbf{E}^t(x,z,t)=(\hat{\mathbf{x}}\,9.79-\hat{\mathbf{z}}\,4.27)\cos(3\times10^{9}t-8x-18.33z)\ \text{V/m}`, R`\mathbf{H}^t(x,z,t)=\hat{\mathbf{y}}\,\frac{10.69}{188.5}\cos(\cdot)=\hat{\mathbf{y}}\,56.7\cos(3\times10^{9}t-8x-18.33z)\ \text{mA/m}`] },
          { title: '20 second check',
            body: R`<p>Check the fields that lie along the surface at $z=0$. For $\mathbf{E}$ that is the $x$ component: incident plus reflected is $11.31-1.515=9.795$, and the transmitted $x$ component is $9.79$. For $\mathbf{H}$ it is the $y$ component: $50+6.70=56.7$ mA/m on both sides. The $x$ number in every cosine is 8. Everything agrees.</p>`,
            tex: R`E_x:\ 11.31-1.515=9.79\ \checkmark\qquad H_y:\ 50+6.70=56.7\ \text{mA/m}\ \checkmark` }
        ],
        answers: [
          { label: R`(a) Polarization`, value: R`Parallel (TM): $\mathbf{H}$ is along $\hat{\mathbf{y}}$, so $\mathbf{E}$ lies in the plane of incidence` },
          { label: R`(b) $\theta_i,\ k_1,\ \omega$`, value: R`$53.13^\circ$, $10$ rad/m, $3\times10^{9}$ rad/s` },
          { label: R`(c) $\tilde{\mathbf{E}}^i$`, value: R`$(\hat{\mathbf{x}}\,11.31-\hat{\mathbf{z}}\,15.08)\,e^{-j(8x+6z)}$ V/m` },
          { label: R`(d) $\theta_t,\ \Gamma_\parallel,\ \tau_\parallel$`, value: R`$23.58^\circ$, $-0.134$, $0.567$` },
          { label: R`(e) $\mathbf{E}^r$`, value: R`$(-\hat{\mathbf{x}}\,1.515-\hat{\mathbf{z}}\,2.020)\cos(3\times10^{9}t-8x+6z)$ V/m` },
          { label: R`(e) $\mathbf{H}^r$`, value: R`$\hat{\mathbf{y}}\,6.70\cos(3\times10^{9}t-8x+6z)$ mA/m` },
          { label: R`(f) $\mathbf{E}^t$`, value: R`$(\hat{\mathbf{x}}\,9.79-\hat{\mathbf{z}}\,4.27)\cos(3\times10^{9}t-8x-18.33z)$ V/m` },
          { label: R`(f) $\mathbf{H}^t$`, value: R`$\hat{\mathbf{y}}\,56.7\cos(3\times10^{9}t-8x-18.33z)$ mA/m` }
        ]
      },

      /* ================= Variant B: dense to air, perpendicular ================= */
      {
        id: 'oblique-vb', kind: 'variant', source: 'Like HW7 8.29, starting inside the dielectric', title: 'From a dielectric out into air', minutes: 20, priority: 'core',
        statement: R`<p>The region $z\lt 0$ is a lossless, non-magnetic dielectric with $\varepsilon_r=4$, and $z\ge0$ is air. A plane wave inside the dielectric has $\tilde{\mathbf{E}}^i=\hat{\mathbf{y}}\,12\,e^{-j(5x+12z)}$ V/m and heads toward the boundary. Find:</p><ol type="a"><li>the polarization and the angle of incidence,</li><li>the angular frequency, and whether a transmitted wave exists in the air,</li><li>the transmitted angle, $\Gamma$ and $\tau$,</li><li>time-domain expressions for $\mathbf{E}$ and $\mathbf{H}$ in the air,</li><li>a power check: show that the power flowing into the boundary equals the power leaving it.</li></ol>`,
        steps: [
          { title: 'Read the exponent',
            body: R`<p>Here $k_x=5$ and $k_z=12$ rad/m, a 5-12-13 triangle. So $k_1=13$ rad/m, and the sine and cosine of the incident angle are exact fractions. The angle is from the normal, so the tangent is $k_x$ over $k_z$.</p>`,
            tex: R`k_1=13\ \text{rad/m},\qquad \theta_i=\tan^{-1}\!\left(\frac{5}{12}\right)=22.62^\circ,\qquad \sin\theta_i=\frac{5}{13}=0.3846,\quad \cos\theta_i=\frac{12}{13}=0.9231` },
          { title: '(a) Polarization',
            body: R`<p>The electric field is along $\hat{\mathbf{y}}$ and the wave travels in the $x$-$z$ plane. The field sticks out of the plane of incidence, so this is perpendicular polarization (TE). The fact that the wave starts inside a dielectric changes the numbers but does not change how you name the polarization.</p>` },
          { title: '(b) Frequency, with medium 1 not air',
            body: R`<p>This is where the starting medium matters. The wavenumber 13 rad/m belongs to the dielectric, where the wave is slower by $\sqrt{\varepsilon_{r1}}=2$. So $\omega=k_1c/2$. If you multiply 13 by $c$ directly you get double the right answer.</p>`,
            tex: R`\omega=\frac{k_1c}{\sqrt{\varepsilon_{r1}}}=\frac{13\,(3\times10^{8})}{2}=1.95\times10^{9}\ \text{rad/s}\quad(f=310\ \text{MHz})` },
          { title: '(b) Is there a transmitted wave?',
            body: R`<p>Going from a denser medium to a less dense one, there is a critical angle beyond which nothing transmits. Compute it and compare. The incident angle of $22.62^\circ$ is below the critical angle of $30^\circ$, so a normal transmitted wave exists and Snell's law gives a real angle.</p>`,
            tex: R`\sin\theta_c=\frac{n_2}{n_1}=\frac{1}{2}\ \Rightarrow\ \theta_c=30^\circ\gt 22.62^\circ\ \Rightarrow\ \text{wave transmits}` },
          { title: '(c) Snell',
            body: R`<p>Now $n_1=2$ and $n_2=1$, so the sine gets multiplied by 2 instead of divided. The transmitted angle is larger than the incident angle: the ray bends away from the normal when it enters the less dense side. Get the cosine and label it.</p>`,
            tex: R`\sin\theta_t=\frac{2}{1}(0.3846)=0.7692\ \Rightarrow\ \theta_t=50.28^\circ,\qquad \cos\theta_t=0.639` },
          { title: '(c) Coefficients',
            body: R`<p>Be careful with which impedance is which. Medium 1 is the dielectric, so $\eta_1=188.5\ \Omega$, and medium 2 is air, $\eta_2=377\ \Omega$. Then use the perpendicular formula. $\Gamma$ is positive this time, and $\tau$ is bigger than 1. That is allowed: the electric field can grow going into a higher-impedance medium, and the power check at the end shows nothing is created.</p>`,
            tex: [R`\Gamma_\perp=\frac{377(0.9231)-188.5(0.639)}{377(0.9231)+188.5(0.639)}=\frac{348.0-120.4}{468.4}=0.486`, R`\tau_\perp=1+\Gamma_\perp=1.486`] },
          { title: '(d) Electric field in the air',
            body: R`<p>The transmitted amplitude is $\tau_\perp$ times 12 V/m. In air the wavenumber is $k_2=\omega/c=6.5$ rad/m, half of $k_1$. Split it with the transmitted angle. The $x$ part comes out as 5, the same as inside the dielectric, which confirms the Snell step.</p>`,
            tex: [R`E_0^t=1.486(12)=17.83\ \text{V/m},\qquad k_2\sin\theta_t=6.5(0.7692)=5,\quad k_2\cos\theta_t=6.5(0.639)=4.15`, R`\mathbf{E}^t(x,z,t)=\hat{\mathbf{y}}\,17.83\cos(1.95\times10^{9}t-5x-4.15z)\ \text{V/m}`] },
          { title: '(d) Magnetic field in the air',
            body: R`<p>The transmitted $\mathbf{H}$ points along $-\hat{\mathbf{x}}\cos\theta_t+\hat{\mathbf{z}}\sin\theta_t$ and its amplitude divides by the impedance of air, because that is the medium the transmitted wave is in. Multiply the amplitude into both components.</p>`,
            tex: [R`\frac{E_0^t}{\eta_2}=\frac{17.83}{377}=47.3\ \text{mA/m}`, R`\mathbf{H}^t(x,z,t)=(-\hat{\mathbf{x}}\,30.2+\hat{\mathbf{z}}\,36.4)\cos(1.95\times10^{9}t-5x-4.15z)\ \text{mA/m}`] },
          { title: '(e) Power check',
            body: R`<p>Power crossing the boundary is the $z$ part of each wave's power density, which is $S_{av}$ times the cosine of that wave's angle. Compute the three power densities with the right impedances, then multiply by the cosines. What arrives must equal what reflects plus what transmits. It does, so $\tau\gt 1$ did not break anything.</p>`,
            tex: [
              R`S^i=\frac{12^2}{2(188.5)}=0.382,\qquad S^r=\frac{(5.83)^2}{2(188.5)}=0.0901,\qquad S^t=\frac{(17.83)^2}{2(377)}=0.422\ \ \text{W/m}^2`,
              R`S^i\cos\theta_i=0.353,\qquad S^r\cos\theta_i+S^t\cos\theta_t=0.083+0.269=0.353\ \text{W/m}^2\ \checkmark`
            ] }
        ],
        answers: [
          { label: R`(a) Polarization, $\theta_i$`, value: R`Perpendicular (TE), $22.62^\circ$` },
          { label: R`(b) $\omega$`, value: R`$1.95\times10^{9}$ rad/s. A transmitted wave exists because $\theta_i\lt\theta_c=30^\circ$` },
          { label: R`(c) $\theta_t,\ \Gamma_\perp,\ \tau_\perp$`, value: R`$50.28^\circ$, $0.486$, $1.486$` },
          { label: R`(d) $\mathbf{E}^t$`, value: R`$\hat{\mathbf{y}}\,17.83\cos(1.95\times10^{9}t-5x-4.15z)$ V/m` },
          { label: R`(d) $\mathbf{H}^t$`, value: R`$(-\hat{\mathbf{x}}\,30.2+\hat{\mathbf{z}}\,36.4)\cos(1.95\times10^{9}t-5x-4.15z)$ mA/m` },
          { label: R`(e) Power through the boundary`, value: R`In: $0.353$ W/m$^2$. Out: $0.083$ reflected $+\ 0.269$ transmitted $=0.353$ W/m$^2$` }
        ]
      },

      /* ================= Variant C: R and T bookkeeping ================= */
      {
        id: 'oblique-vc', kind: 'variant', source: 'Like the reflectivity and transmissivity problems in Ulaby ch. 8', title: 'How much power reflects and transmits', minutes: 14, priority: 'core',
        statement: R`<p>A perpendicularly polarized beam in air with electric field amplitude 20 V/m hits a flat, lossless, non-magnetic dielectric with $\varepsilon_r=2.25$ at an incidence angle of $40^\circ$. The beam lights up a spot of area $A=2\ \text{m}^2$ on the boundary. Find:</p><ol type="a"><li>$\Gamma$ and $\tau$,</li><li>the reflectivity $R$ and the transmissivity $T$,</li><li>the power carried by the incident, reflected and transmitted beams.</li></ol>`,
        steps: [
          { title: 'Impedance, Snell, and the two cosines',
            body: R`<p>Start the same way as every oblique problem. The dielectric has $n=1.5$, so its impedance is $377/1.5$. Snell gives the transmitted angle. Write both cosines on one line, because parts (a), (b) and (c) all use them.</p>`,
            tex: [R`\eta_2=\frac{377}{1.5}=251.3\ \Omega,\qquad \sin\theta_t=\frac{\sin40^\circ}{1.5}=0.4285\ \Rightarrow\ \theta_t=25.37^\circ`, R`\cos\theta_i=0.766,\qquad \cos\theta_t=0.9035`] },
          { title: '(a) Coefficients',
            body: R`<p>Perpendicular polarization, so each impedance is paired with the other side's cosine. The reflection coefficient is negative, as it always is for this polarization when going from air into a denser dielectric. Then $\tau_\perp=1+\Gamma_\perp$.</p>`,
            tex: [R`\Gamma_\perp=\frac{251.3(0.766)-377(0.9035)}{251.3(0.766)+377(0.9035)}=\frac{192.5-340.6}{533.2}=-0.278`, R`\tau_\perp=1+\Gamma_\perp=0.722`] },
          { title: '(b) Reflectivity',
            body: R`<p>Reflectivity is the fraction of the incident power that reflects. The reflected wave is in the same medium and leaves at the same angle as the incident wave, so nothing else changes and $R$ is simply the magnitude of $\Gamma$ squared. About 8 percent of the power bounces off.</p>`,
            tex: R`R=|\Gamma_\perp|^2=(0.278)^2=0.0772` },
          { title: '(b) Transmissivity',
            body: R`<p>Transmissivity is the fraction of the power that gets through. It is not just $|\tau|^2$, for two reasons: the transmitted wave lives in a different impedance, and the beam's cross-section changes because it leaves at a different angle. Both corrections sit in one factor. The result has to equal $1-R$, which is a faster route if you trust your $R$.</p>`,
            tex: R`T=|\tau_\perp|^2\,\frac{\eta_1\cos\theta_t}{\eta_2\cos\theta_i}=(0.722)^2\,\frac{377(0.9035)}{251.3(0.766)}=0.5216\,(1.769)=0.923` },
          { title: '(c) Incident power on the spot',
            body: R`<p>First get the incident power density from the amplitude. Then think about area. The beam arrives tilted, so the 2 m$^2$ spot on the surface corresponds to a smaller beam cross-section, $A\cos\theta_i$. Power is power density times that cross-section.</p>`,
            tex: [R`S^i=\frac{|E_0|^2}{2\eta_1}=\frac{20^2}{2(377)}=0.5305\ \text{W/m}^2`, R`P^i=S^iA\cos\theta_i=0.5305\,(2)(0.766)=0.813\ \text{W}`] },
          { title: '(c) Reflected and transmitted power',
            body: R`<p>Now the fractions from part (b) do the work. Multiply the incident power by $R$ for the reflected beam and by $T$ for the transmitted beam. Give all three with units, since the part asks for three numbers.</p>`,
            tex: R`P^r=R\,P^i=0.0772(0.813)=0.0627\ \text{W},\qquad P^t=T\,P^i=0.923(0.813)=0.750\ \text{W}` },
          { title: '20 second check',
            body: R`<p>The fractions add to one: $0.0772+0.923=1$. The powers add up: $0.0627+0.750=0.813$ W. You can also get the transmitted power directly from the transmitted amplitude, $14.44$ V/m, as $S^tA\cos\theta_t=0.4151(2)(0.9035)=0.750$ W. Same number, so the transmissivity factor was applied correctly.</p>`,
            tex: R`R+T=1\ \checkmark\qquad P^r+P^t=0.813\ \text{W}=P^i\ \checkmark` }
        ],
        answers: [
          { label: R`(a) $\Gamma_\perp,\ \tau_\perp$`, value: R`$-0.278$, $0.722$` },
          { label: R`(b) $R,\ T$`, value: R`$0.0772$, $0.923$` },
          { label: R`(c) $P^i,\ P^r,\ P^t$`, value: R`$0.813$ W, $0.0627$ W, $0.750$ W` }
        ]
      },

      /* ================= Variant D: critical angle (extra) ================= */
      {
        id: 'oblique-vd', kind: 'variant', source: 'Critical angle, sheet formula only', title: 'When nothing gets out', minutes: 6, priority: 'extra',
        statement: R`<div class="callout"><span class="label">Low priority</span><p>Total internal reflection may not have been covered in lecture. This short problem is here only so the critical-angle line on your sheet is not a stranger if it shows up.</p></div><p>A plane wave travels inside glass with index $n=1.5$ toward a flat glass-air boundary.</p><ol type="a"><li>Find the critical angle.</li><li>If the angle of incidence is $30^\circ$, find the transmitted angle.</li><li>If the angle of incidence is $60^\circ$, what happens to the transmitted wave?</li></ol>`,
        steps: [
          { title: 'Know when a critical angle exists',
            body: R`<p>A critical angle only exists when the wave goes from a larger index to a smaller one, like glass to air. In that direction Snell's law makes the transmitted angle bigger than the incident angle. At some incident angle the transmitted ray lies flat along the surface at $90^\circ$. That incident angle is the critical angle.</p>` },
          { title: '(a) Critical angle',
            body: R`<p>Set $\theta_t=90^\circ$ in Snell's law, so $\sin\theta_t=1$. What is left is the sine of the critical angle equal to the ratio of the indices, smaller over larger. The ratio has to be less than 1 or you have it upside down.</p>`,
            tex: R`\sin\theta_c=\frac{n_2}{n_1}=\frac{1}{1.5}=0.6667\ \Rightarrow\ \theta_c=41.81^\circ` },
          { title: '(b) Below the critical angle',
            body: R`<p>At $30^\circ$ the wave is below the critical angle, so Snell works as usual. Multiply the sine by $n_1/n_2=1.5$. The transmitted ray bends away from the normal, to an angle larger than $30^\circ$.</p>`,
            tex: R`\sin\theta_t=1.5\sin30^\circ=0.75\ \Rightarrow\ \theta_t=48.59^\circ` },
          { title: '(c) Above the critical angle',
            body: R`<p>At $60^\circ$ Snell asks for a sine larger than 1, and no real angle has that. This is total internal reflection. No average power crosses into the air, and the reflection coefficient has magnitude 1 for both polarizations, so all the incident power comes back into the glass. Your quick check is the comparison $60^\circ\gt 41.81^\circ$.</p>`,
            tex: R`\sin\theta_t=1.5\sin60^\circ=1.299\gt 1\ \Rightarrow\ \text{no transmitted beam},\quad |\Gamma|=1` }
        ],
        answers: [
          { label: R`(a) $\theta_c$`, value: R`$41.81^\circ$` },
          { label: R`(b) $\theta_t$ at $30^\circ$`, value: R`$48.59^\circ$` },
          { label: R`(c) At $60^\circ$`, value: R`Total internal reflection: $\sin\theta_t$ would be $1.299$, so no power transmits and $|\Gamma|=1$` }
        ]
      },

      /* ================= Mock: 2020 final P2 ================= */
      {
        id: 'oblique-mock', kind: 'mock', mockOrder: 3, source: '2020 Final P2', title: 'Oblique incidence with H given', minutes: 28, priority: 'core',
        statement: R`<p><b>(25 points)</b> A plane wave in air (medium 1) has magnetic field phasor</p>$$\tilde{\mathbf{H}}^i=\hat{\mathbf{y}}\,0.01\,e^{-j(6x+2z)}\ \ \text{A/m}.$$<p>It is incident on the flat surface of a dielectric (medium 2) with $\varepsilon_r=6$ that fills the half-space $z\ge0$. Determine:</p><ol type="a"><li>the polarization of the incident wave (3 points),</li><li>the angle of incidence, the wavenumber, and the intrinsic impedance of medium 1 (7 points),</li><li>the phasor and time-domain expressions for the incident electric field (7 points),</li><li>the phasor and time-domain expressions for the reflected electric field (8 points).</li></ol>`,
        steps: [
          { title: 'Read the exponent',
            body: R`<p>The exponent is $-j(6x+2z)$, so $k_x=6$ and $k_z=2$ rad/m. The wavenumber is the long side of that triangle. It does not matter that the field in front is $\mathbf{H}$: the exponent describes the wave, and $\mathbf{E}$ will share it.</p>`,
            tex: R`k_1=\sqrt{6^2+2^2}=\sqrt{40}=6.32\ \text{rad/m}` },
          { title: '(a) Polarization',
            body: R`<p>The wave travels in the $x$-$z$ plane and the boundary normal is $\hat{\mathbf{z}}$, so the $x$-$z$ plane is the plane of incidence. The magnetic field points along $\hat{\mathbf{y}}$, out of that plane. The electric field must be perpendicular to $\mathbf{H}$ and to the direction of travel, so it lies in the plane of incidence. That is parallel polarization (TM).</p>`,
            fig: poi({ pol: 'par', ti: 71.57, tt: 22.79, m1: 'Air, η₁ = 377 Ω', m2: 'εr = 6, η₂ = 153.9 Ω', aria: 'Plane of incidence for the 2020 final problem. The incident ray arrives steeply, 71.57 degrees from the normal, and the transmitted ray leaves at 22.79 degrees. Magnetic fields are along y and electric fields lie in the page.' }) },
          { title: '(b) Angle of incidence and impedance',
            body: R`<p>Measure from the normal: the tangent is $k_x$ over $k_z$, which is 3. That is a steep, grazing kind of angle. Record the sine and cosine. Medium 1 is air, so its intrinsic impedance is the free-space value. The wavenumber was found in the first step.</p>`,
            tex: [R`\theta_i=\tan^{-1}\!\left(\frac{6}{2}\right)=71.57^\circ\ (1.25\ \text{rad}),\qquad \sin\theta_i=0.9487,\quad \cos\theta_i=0.3162`, R`k_1=6.32\ \text{rad/m},\qquad \eta_1=\eta_0=377\ \Omega`] },
          { title: 'Angular frequency for the time-domain parts',
            body: R`<p>Parts (c) and (d) ask for time-domain fields, which need $\omega$. In air, $\omega=k_1c$. The posted solution computes this correctly as $18.96\times10^{8}$ rad/s, but then writes $8.5\times10^{8}$ inside its cosines. The professor's email flags that as a typo. Use $18.96\times10^{8}$.</p>`,
            tex: R`\omega=k_1c=6.32\,(3\times10^{8})=18.96\times10^{8}\ \text{rad/s}\quad(f\approx302\ \text{MHz})` },
          { title: '(c) Incident electric field phasor',
            body: R`<p>The electric amplitude is $\eta_1$ times the magnetic amplitude. For parallel polarization the incident $\mathbf{E}$ points along $\hat{\mathbf{x}}\cos\theta_i-\hat{\mathbf{z}}\sin\theta_i$, which you can confirm with $\mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}$. Multiply the amplitude into both components and keep the same exponent as $\mathbf{H}$. The posted key shows $1.17$ for the $x$ part because it rounded the cosine to $0.31$ first.</p>`,
            tex: [R`E_0=\eta_1H_0=377(0.01)=3.77\ \text{V/m}`, R`\tilde{\mathbf{E}}^i=(0.3162\hat{\mathbf{x}}-0.9487\hat{\mathbf{z}})(3.77)\,e^{-j(6x+2z)}=(\hat{\mathbf{x}}\,1.19-\hat{\mathbf{z}}\,3.58)\,e^{-j(6x+2z)}\ \text{V/m}`] },
          { title: '(c) Incident electric field in time',
            body: R`<p>Multiply by $e^{j\omega t}$ and take the real part. The amplitudes are real, so the phasor exponent turns straight into the argument of a cosine. Both components share the same cosine. Finish with the units.</p>`,
            tex: R`\mathbf{E}^i(x,z,t)=(\hat{\mathbf{x}}\,1.19-\hat{\mathbf{z}}\,3.58)\cos(18.96\times10^{8}t-6x-2z)\ \text{V/m}` },
          { title: '(d) Impedance of medium 2 and Snell',
            body: R`<p>The reflected field needs $\Gamma_\parallel$, and that needs the transmitted angle even though no transmitted field is asked for. The dielectric impedance is $377/\sqrt6$. Snell gives the sine, then get the cosine and label it.</p>`,
            tex: [R`\eta_2=\frac{377}{\sqrt6}=153.9\ \Omega`, R`\sin\theta_t=\frac{0.9487}{\sqrt6}=0.3873\ \Rightarrow\ \theta_t=22.79^\circ\ (0.40\ \text{rad}),\qquad \cos\theta_t=0.922`] },
          { title: '(d) Reflection coefficient',
            body: R`<p>Use the parallel formula, where each impedance keeps its own angle. The result is small and positive. Small, because $71.57^\circ$ is close to the Brewster angle of this boundary, $\tan^{-1}\sqrt6=67.79^\circ$. Positive, because the incident angle is past the Brewster angle. The posted key rounds this to $0.08$.</p>`,
            tex: R`\Gamma_\parallel=\frac{\eta_2\cos\theta_t-\eta_1\cos\theta_i}{\eta_2\cos\theta_t+\eta_1\cos\theta_i}=\frac{153.9(0.922)-377(0.3162)}{153.9(0.922)+377(0.3162)}=\frac{141.9-119.2}{261.1}=0.0869` },
          { title: '(d) Reflected electric field',
            body: R`<p>The reflected amplitude is $\Gamma_\parallel E_0$. The reflected direction for parallel polarization is $\hat{\mathbf{x}}\cos\theta_r+\hat{\mathbf{z}}\sin\theta_r$, with a plus on the $\hat{\mathbf{z}}$ part, and $\theta_r=\theta_i$. The reflected wave travels toward $-z$, so only the $z$ sign in the exponent flips. Then write the time-domain form with the same $\omega$.</p>`,
            tex: [R`\Gamma_\parallel E_0=0.0869(3.77)=0.327\ \text{V/m}`, R`\tilde{\mathbf{E}}^r=(0.3162\hat{\mathbf{x}}+0.9487\hat{\mathbf{z}})(0.327)\,e^{-j(6x-2z)}=(\hat{\mathbf{x}}\,0.104+\hat{\mathbf{z}}\,0.311)\,e^{-j(6x-2z)}\ \text{V/m}`, R`\mathbf{E}^r(x,z,t)=(\hat{\mathbf{x}}\,0.104+\hat{\mathbf{z}}\,0.311)\cos(18.96\times10^{8}t-6x+2z)\ \text{V/m}`] },
          { title: '20 second check',
            body: R`<p>The reflected $\mathbf{E}$ must be perpendicular to the reflected direction $\hat{\mathbf{k}}_r=0.9487\hat{\mathbf{x}}-0.3162\hat{\mathbf{z}}$. The dot product is $0.9487(0.104)-0.3162(0.311)$, which is zero to rounding. The reflected field is less than a tenth of the incident one, which fits an angle near Brewster. And the $x$ number is 6 in both waves while only the $z$ sign changed.</p>`,
            tex: R`\hat{\mathbf{k}}_r\cdot\mathbf{E}^r=0.9487(0.104)-0.3162(0.311)\approx0\ \checkmark` }
        ],
        answers: [
          { label: R`(a) Polarization`, value: R`Parallel (TM): $\mathbf{H}$ is perpendicular to the plane of incidence, so $\mathbf{E}$ lies in it` },
          { label: R`(b) $\theta_i,\ k_1,\ \eta_1$`, value: R`$71.57^\circ$ ($1.25$ rad), $6.32$ rad/m, $377\ \Omega$` },
          { label: R`(c) $\tilde{\mathbf{E}}^i$`, value: R`$(\hat{\mathbf{x}}\,1.19-\hat{\mathbf{z}}\,3.58)\,e^{-j(6x+2z)}$ V/m` },
          { label: R`(c) $\mathbf{E}^i(t)$`, value: R`$(\hat{\mathbf{x}}\,1.19-\hat{\mathbf{z}}\,3.58)\cos(18.96\times10^{8}t-6x-2z)$ V/m` },
          { label: R`(d) $\theta_t,\ \Gamma_\parallel$`, value: R`$22.79^\circ$, $0.0869$ (posted key rounds to $0.08$)` },
          { label: R`(d) $\tilde{\mathbf{E}}^r$`, value: R`$(\hat{\mathbf{x}}\,0.104+\hat{\mathbf{z}}\,0.311)\,e^{-j(6x-2z)}$ V/m` },
          { label: R`(d) $\mathbf{E}^r(t)$`, value: R`$(\hat{\mathbf{x}}\,0.104+\hat{\mathbf{z}}\,0.311)\cos(18.96\times10^{8}t-6x+2z)$ V/m` }
        ]
      }
    ]
  });
})();
