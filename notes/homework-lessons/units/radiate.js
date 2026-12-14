// units/radiate.js : Antenna basics (HW7 9.1, 9.3 and HW8 9.6, 9.10, 9.16)
// Every number here is computed in checks/radiate_check.py.
(function () {
  const R = String.raw;

  /* ---------- small svg helpers (colors only through CSS variables) ---------- */
  function svg(w, h, label, inner) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" fill="' + (o.fill || 'var(--ink)') + '"' +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') + (o.bold ? ' font-weight="600"' : '') + '>' + s + '</text>';
  }
  function line(x1, y1, x2, y2, color, w, dash) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + color + '" stroke-width="' + (w || 2) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' stroke-linecap="round"/>';
  }
  function arrow(x1, y1, x2, y2, color, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = 9, b = 0.42;
    var p1 = (x2 - s * Math.cos(a - b)).toFixed(1) + ',' + (y2 - s * Math.sin(a - b)).toFixed(1);
    var p2 = (x2 - s * Math.cos(a + b)).toFixed(1) + ',' + (y2 - s * Math.sin(a + b)).toFixed(1);
    return line(x1, y1, x2 - 5 * Math.cos(a), y2 - 5 * Math.sin(a), color, w || 2) +
      '<polygon points="' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + p1 + ' ' + p2 + '" fill="' + color + '"/>';
  }
  function resistor(x, y, len, color, label, sub) {
    // horizontal zigzag resistor starting at (x, y)
    var n = 6, seg = len / (n * 2), d = 'M' + x + ' ' + y, i;
    for (i = 0; i < n; i++) d += ' l' + (seg / 2).toFixed(1) + ' -8 l' + seg.toFixed(1) + ' 16 l' + (seg / 2).toFixed(1) + ' -8';
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      txt(x + len / 2, y - 16, label, { anchor: 'middle', bold: true, fill: color }) +
      (sub ? txt(x + len / 2, y + 30, sub, { anchor: 'middle', size: 12, fill: 'var(--muted)' }) : '');
  }
  // the sin^2 pattern as a closed path, wire along the vertical axis, theta measured from the top of the wire
  function lobes(cx, cy, Rm, pow) {
    var d = '', side, i, th, r, x, y;
    for (side = 1; side >= -1; side -= 2) {
      for (i = 0; i <= 60; i++) {
        th = Math.PI * i / 60; r = Math.pow(Math.sin(th), pow || 2);
        x = cx + side * Rm * r * Math.sin(th); y = cy - Rm * r * Math.cos(th);
        d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
      }
      d += 'Z ';
    }
    return d;
  }
  function patternFig(thetaDeg, o) {
    o = o || {};
    var W = 520, H = 300, cx = 260, cy = 150, Rm = 120, s = '';
    s += line(cx, 18, cx, H - 18, 'var(--rule)', 1.5, '4 4');
    s += line(cx - 200, cy, cx + 200, cy, 'var(--rule)', 1.5, '4 4');
    s += '<path d="' + lobes(cx, cy, Rm) + '" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>';
    s += '<rect x="' + (cx - 3) + '" y="' + (cy - 26) + '" width="6" height="52" rx="2" fill="var(--e)"/>';
    s += txt(cx + 10, 28, 'θ = 0°: off the end, nothing', { size: 12.5, fill: 'var(--muted)' });
    s += txt(cx + 10, H - 14, 'θ = 180°: off the other end, nothing', { size: 12.5, fill: 'var(--muted)' });
    s += txt(cx + Rm + 8, cy - 8, 'θ = 90°', { size: 12.5, fill: 'var(--muted)' });
    s += txt(cx + Rm + 8, cy + 16, 'broadside, max', { size: 12.5, fill: 'var(--muted)' });
    s += txt(cx - 8, cy + 64, 'wire', { size: 12.5, fill: 'var(--e)', anchor: 'end' });
    if (thetaDeg != null) {
      var th = thetaDeg * Math.PI / 180, r = Math.pow(Math.sin(th), 2);
      var ex = cx + 138 * Math.sin(th), ey = cy - 138 * Math.cos(th);
      s += arrow(cx, cy, ex, ey, 'var(--ink)', 1.8);
      s += '<circle cx="' + (cx + Rm * r * Math.sin(th)).toFixed(1) + '" cy="' + (cy - Rm * r * Math.cos(th)).toFixed(1) + '" r="6" fill="var(--ink)" stroke="var(--card)" stroke-width="2"/>';
      // angle arc from the wire axis (top) to the ray
      var ar = 34, ax = cx + ar * Math.sin(th), ay = cy - ar * Math.cos(th);
      if (thetaDeg > 1) s += '<path d="M' + cx + ' ' + (cy - ar) + ' A' + ar + ' ' + ar + ' 0 0 1 ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + '" fill="none" stroke="var(--ink)" stroke-width="1.5"/>';
      s += txt(cx - 150, 40, 'θ = ' + thetaDeg + '°', { bold: true, size: 14 });
      s += txt(cx - 150, 60, 'sin²θ = ' + r.toFixed(2), { size: 13 });
    }
    return svg(W, H, o.label || 'Radiation pattern of a short dipole: two lobes sideways from the wire, nothing off the ends', s);
  }

  /* ---------- static figures ---------- */
  var figShort = (function () {
    var s = '', i, d = 'M40 70';
    for (i = 0; i <= 120; i++) d += ' L' + (40 + i * 3.6).toFixed(1) + ' ' + (70 - 34 * Math.sin(2 * Math.PI * i / 120)).toFixed(1);
    s += '<path d="' + d + '" fill="none" stroke="var(--h)" stroke-width="2"/>';
    s += line(40, 118, 472, 118, 'var(--muted)', 1.5); s += line(40, 112, 40, 124, 'var(--muted)', 1.5); s += line(472, 112, 472, 124, 'var(--muted)', 1.5);
    s += txt(256, 138, 'one wavelength λ = 60 m', { anchor: 'middle', fill: 'var(--muted)' });
    s += '<rect x="40" y="160" width="21.6" height="6" rx="2" fill="var(--e)"/>';
    s += txt(70, 168, 'the wire, l = 3 m, so l/λ = 0.05', { fill: 'var(--e)' });
    return svg(520, 185, 'A 3 meter wire drawn to scale under one 60 meter wavelength. The wire is one twentieth of the wavelength.', s);
  })();

  var figGeom = (function () {
    var s = '', cx = 150, cy = 215, th = 55 * Math.PI / 180, L = 200;
    var px = cx + L * Math.sin(th), py = cy - L * Math.cos(th);
    s += line(cx, 30, cx, 268, 'var(--rule)', 1.5, '4 4');
    s += txt(cx + 8, 38, 'wire axis (z)', { size: 12.5, fill: 'var(--muted)' });
    s += '<rect x="' + (cx - 3) + '" y="' + (cy - 30) + '" width="6" height="60" rx="2" fill="var(--e)"/>';
    s += txt(cx - 12, cy + 4, 'I₀', { anchor: 'end', fill: 'var(--e)', bold: true });
    s += line(cx, cy, px, py, 'var(--ink)', 1.8);
    s += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="6" fill="var(--ink)"/>';
    s += txt(px + 12, py + 20, 'you measure here', { size: 12.5 });
    s += txt(cx + 96, cy - 50, 'R', { bold: true, size: 15 });
    var ar = 46;
    s += '<path d="M' + cx + ' ' + (cy - ar) + ' A' + ar + ' ' + ar + ' 0 0 1 ' + (cx + ar * Math.sin(th)).toFixed(1) + ' ' + (cy - ar * Math.cos(th)).toFixed(1) + '" fill="none" stroke="var(--ink)" stroke-width="1.5"/>';
    s += txt(cx + 14, cy - 54, 'θ', { bold: true, size: 15 });
    s += arrow(px + 6 * Math.sin(th), py - 6 * Math.cos(th), px + 62 * Math.sin(th), py - 62 * Math.cos(th), 'var(--accent)', 2.5);
    s += txt(px + 20, py - 52, 'power flows', { size: 12.5, fill: 'var(--accent)', anchor: 'end' });
    s += txt(px + 20, py - 37, 'straight out', { size: 12.5, fill: 'var(--accent)', anchor: 'end' });
    s += txt(250, 262, 'θ is measured from the wire.', { size: 12.5, fill: 'var(--muted)' });
    return svg(520, 280, 'A vertical wire carrying current I0. A point at distance R, at angle theta measured from the wire axis. Power flows radially outward.', s);
  })();

  var figSphere = (function () {
    var s = '', cx = 110, cy = 120;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="45" fill="none" stroke="var(--accent)" stroke-width="2"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="90" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 5"/>';
    s += '<rect x="' + (cx - 3) + '" y="' + (cy - 12) + '" width="6" height="24" rx="2" fill="var(--e)"/>';
    s += line(cx, cy, cx + 45, cy, 'var(--ink)', 1.5); s += txt(cx + 14, cy - 6, 'R', { size: 12.5 });
    s += line(cx, cy, cx + 63.6, cy + 63.6, 'var(--ink)', 1.5); s += txt(cx + 40, cy + 62, '2R', { size: 12.5 });
    s += txt(240, 70, 'Same power, bigger sphere.', { bold: true });
    s += txt(240, 96, 'Sphere at R:   area 4πR²', {});
    s += txt(240, 120, 'Sphere at 2R:  area 4π(2R)² = 4 times bigger', {});
    s += txt(240, 150, 'So each square meter gets a quarter.', { fill: 'var(--accent)', bold: true });
    s += txt(240, 176, 'Power density S is in W/m².', { size: 12.5, fill: 'var(--muted)' });
    return svg(520, 235, 'Two spheres around the wire, one at distance R and one at 2R. The same power crosses both, so the power per square meter drops by four when the distance doubles.', s);
  })();

  var figFeed = (function () {
    var s = '';
    // left: generator feeding a wire that radiates
    s += '<circle cx="50" cy="90" r="16" fill="none" stroke="var(--ink)" stroke-width="2"/>' + txt(50, 95, '~', { anchor: 'middle', size: 18 });
    s += line(50, 74, 50, 50, 'var(--ink)', 2) + line(50, 50, 150, 50, 'var(--ink)', 2) + line(50, 106, 50, 130, 'var(--ink)', 2) + line(50, 130, 150, 130, 'var(--ink)', 2);
    s += '<rect x="147" y="30" width="6" height="48" rx="2" fill="var(--e)"/><rect x="147" y="102" width="6" height="48" rx="2" fill="var(--e)"/>';
    s += arrow(165, 60, 215, 40, 'var(--accent)', 2) + arrow(165, 90, 222, 90, 'var(--accent)', 2) + arrow(165, 120, 215, 140, 'var(--accent)', 2);
    s += txt(100, 44, 'I₀', { anchor: 'middle', bold: true, fill: 'var(--e)' });
    s += txt(118, 172, 'real antenna: power leaves as waves', { anchor: 'middle', size: 12.5, fill: 'var(--muted)' });
    // arrow between
    s += txt(262, 96, '=', { anchor: 'middle', size: 26, bold: true });
    // right: generator and resistor
    s += '<circle cx="320" cy="90" r="16" fill="none" stroke="var(--ink)" stroke-width="2"/>' + txt(320, 95, '~', { anchor: 'middle', size: 18 });
    s += line(320, 74, 320, 50, 'var(--ink)', 2) + line(320, 50, 360, 50, 'var(--ink)', 2);
    s += resistor(360, 50, 96, 'var(--accent)', 'R_rad');
    s += line(456, 50, 480, 50, 'var(--ink)', 2) + line(480, 50, 480, 130, 'var(--ink)', 2) + line(480, 130, 320, 130, 'var(--ink)', 2) + line(320, 106, 320, 130, 'var(--ink)', 2);
    s += txt(400, 172, 'what the generator sees: a resistor', { anchor: 'middle', size: 12.5, fill: 'var(--muted)' });
    return svg(520, 185, 'Left: a generator driving a wire antenna with waves leaving. Right: the same generator driving a resistor called R rad. From the generator side the two look the same.', s);
  })();

  var figSeries = (function () {
    var s = '';
    s += '<circle cx="50" cy="105" r="16" fill="none" stroke="var(--ink)" stroke-width="2"/>' + txt(50, 110, '~', { anchor: 'middle', size: 18 });
    s += line(50, 89, 50, 60, 'var(--ink)', 2) + line(50, 60, 100, 60, 'var(--ink)', 2);
    s += resistor(100, 60, 110, 'var(--bad)', 'R_loss', 'heat in the wire');
    s += line(210, 60, 270, 60, 'var(--ink)', 2);
    s += resistor(270, 60, 110, 'var(--accent)', 'R_rad', 'waves into space');
    s += line(380, 60, 440, 60, 'var(--ink)', 2) + line(440, 60, 440, 150, 'var(--ink)', 2) + line(440, 150, 50, 150, 'var(--ink)', 2) + line(50, 121, 50, 150, 'var(--ink)', 2);
    s += arrow(60, 30, 92, 30, 'var(--e)', 2) + txt(60, 20, 'same I₀ through both', { size: 12.5, fill: 'var(--e)' });
    s += arrow(155, 100, 155, 132, 'var(--bad)', 2.5) + arrow(325, 100, 325, 132, 'var(--accent)', 2.5);
    s += txt(245, 185, 'P_t (supplied)  =  heat  +  P_rad (radiated)', { anchor: 'middle', bold: true });
    return svg(520, 200, 'A generator driving two resistors in series. R loss turns power into heat. R rad stands for the power radiated. The same current flows through both.', s);
  })();

  var figIso = (function () {
    var s = '', cx1 = 130, cx2 = 380, cy = 120, r0 = 66;
    s += '<circle cx="' + cx1 + '" cy="' + cy + '" r="' + r0 + '" fill="var(--paper)" stroke="var(--muted)" stroke-width="2"/>';
    s += '<circle cx="' + cx1 + '" cy="' + cy + '" r="4" fill="var(--ink)"/>';
    s += txt(cx1, 222, 'isotropic: same in every direction', { anchor: 'middle', size: 12.5, fill: 'var(--muted)' });
    s += txt(cx1, cy - r0 - 10, 'S_iso = P_rad / 4πR²', { anchor: 'middle', size: 12.5 });
    s += '<circle cx="' + cx2 + '" cy="' + cy + '" r="' + r0 + '" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 4"/>';
    s += '<path d="' + lobes(cx2, cy, r0 * 1.5) + '" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" fill-opacity="0.8"/>';
    s += '<rect x="' + (cx2 - 3) + '" y="' + (cy - 16) + '" width="6" height="32" rx="2" fill="var(--e)"/>';
    s += txt(cx2, 222, 'short dipole, same total power', { anchor: 'middle', size: 12.5, fill: 'var(--muted)' });
    s += line(cx2 + r0, cy + 46, cx2 + r0, cy + 58, 'var(--muted)', 1.2) + txt(cx2 + r0, cy + 72, '1', { anchor: 'middle', size: 12, fill: 'var(--muted)' });
    s += line(cx2 + r0 * 1.5, cy + 46, cx2 + r0 * 1.5, cy + 58, 'var(--accent)', 1.2) + txt(cx2 + r0 * 1.5, cy + 72, '1.5', { anchor: 'middle', size: 12, fill: 'var(--accent)', bold: true });
    return svg(520, 235, 'Left: an isotropic radiator drawn as a circle. Right: a short dipole with the same total power. Its pattern reaches 1.5 times the circle sideways and zero along the wire.', s);
  })();

  var figDbRuler = (function () {
    var s = '', x0 = 40, x1 = 480, y = 70, marks = [[-3, '½'], [0, '1'], [3, '2'], [6, '4'], [10, '10'], [13, '20'], [20, '100'], [23, '200']];
    function X(db) { return x0 + (db + 3) / 26 * (x1 - x0); }
    s += line(x0, y, x1, y, 'var(--ink)', 2);
    marks.forEach(function (m) {
      var x = X(m[0]);
      s += line(x, y - 8, x, y + 8, 'var(--ink)', 2);
      s += txt(x, y - 16, (m[0] > 0 ? '+' : '') + m[0] + ' dB', { anchor: 'middle', size: 12, fill: 'var(--accent)' });
      s += txt(x, y + 26, '× ' + m[1], { anchor: 'middle', size: 12.5, bold: true });
    });
    s += txt(260, 125, 'Top row adds. Bottom row multiplies.  13 dB = 10 dB + 3 dB, so 10 × 2 = 20.', { anchor: 'middle', size: 12.5, fill: 'var(--muted)' });
    return svg(520, 140, 'A ruler with decibel values on top and plain multipliers below: minus 3 dB is one half, 0 dB is 1, 3 dB is 2, 6 dB is 4, 10 dB is 10, 13 dB is 20, 20 dB is 100, 23 dB is 200.', s);
  })();

  var figTri = (function () {
    var s = '';
    function panel(x, title, tri) {
      var top = 40, bot = 200, mid = 120, w = 110, o = '';
      o += '<rect x="' + (x - 3) + '" y="' + top + '" width="6" height="' + (bot - top) + '" rx="2" fill="var(--e)"/>';
      if (tri) o += '<path d="M' + x + ' ' + top + ' L' + (x + w) + ' ' + mid + ' L' + x + ' ' + bot + ' Z" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="2"/>';
      else o += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + (bot - top) + '" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>';
      o += txt(x + w + 8, mid + 5, 'I₀', { bold: true });
      o += txt(x + 55, 225, title, { anchor: 'middle', size: 12.5, fill: 'var(--muted)' });
      o += txt(x + (tri ? 34 : 55), mid + 5, tri ? 'area I₀l / 2' : 'area I₀l', { anchor: 'middle', size: 12.5 });
      return o;
    }
    s += panel(70, 'Hertzian: same current all along', false);
    s += panel(330, 'triangle: zero at the ends', true);
    s += txt(260, 125, '→', { anchor: 'middle', size: 22 });
    s += line(44, 40, 44, 200, 'var(--muted)', 1.2) + line(38, 40, 50, 40, 'var(--muted)', 1.2) + line(38, 200, 50, 200, 'var(--muted)', 1.2) + txt(34, 124, 'l', { anchor: 'end', fill: 'var(--muted)' });
    return svg(520, 240, 'Two wires of length l. On the left the current is the same everywhere, a rectangle of area I0 times l. On the right the current is a triangle that peaks at the center and is zero at the ends, with half the area.', s);
  })();

  /* ---------- labs ---------- */
  function mountPattern(el) {
    el.innerHTML =
      '<div id="radiate-pat-fig"></div>' +
      '<div class="ctrls"><label class="ctrl"><span>Angle from the wire, θ</span><output id="radiate-pat-o"></output>' +
      '<input type="range" id="radiate-pat-th" min="0" max="180" step="1" value="60"></label></div>' +
      '<div class="readout"><div><b style="text-transform:none">sin²θ</b><span id="radiate-pat-s"></span></div>' +
      '<div><b>S compared with the maximum</b><span id="radiate-pat-p"></span></div>' +
      '<div><b style="text-transform:none">If S₀ = 0.471 µW/m²</b><span id="radiate-pat-v"></span></div></div>';
    var th = el.querySelector('#radiate-pat-th');
    function draw() {
      var t = Number(th.value), s2 = Math.pow(Math.sin(t * Math.PI / 180), 2);
      el.querySelector('#radiate-pat-fig').innerHTML = patternFig(t, { label: 'Short dipole pattern with a ray at ' + t + ' degrees from the wire' });
      el.querySelector('#radiate-pat-o').textContent = t + '°';
      el.querySelector('#radiate-pat-s').textContent = s2.toFixed(3);
      el.querySelector('#radiate-pat-p').textContent = (100 * s2).toFixed(0) + ' % of S₀';
      el.querySelector('#radiate-pat-v').textContent = (0.4712 * s2).toFixed(3) + ' µW/m²';
    }
    th.addEventListener('input', draw); draw();
  }

  function mountEff(el) {
    el.innerHTML =
      '<div id="radiate-eff-fig"></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>Wire length, l/λ</span><output id="radiate-eff-lo"></output><input type="range" id="radiate-eff-l" min="0.005" max="0.1" step="0.001" value="0.05"></label>' +
      '<label class="ctrl"><span>Loss resistance R_loss</span><output id="radiate-eff-ro"></output><input type="range" id="radiate-eff-r" min="0.01" max="2" step="0.01" value="0.56"></label>' +
      '</div>' +
      '<div class="readout"><div><b style="text-transform:none">R_rad = 80π²(l/λ)²</b><span id="radiate-eff-rr"></span></div>' +
      '<div><b style="text-transform:none">Efficiency ξ</b><span id="radiate-eff-xi"></span></div>' +
      '<div><b style="text-transform:none">Of 100 W supplied</b><span id="radiate-eff-split"></span></div>' +
      '<div><b style="text-transform:none">To radiate 50 W, supply</b><span id="radiate-eff-pt"></span></div></div>';
    var lE = el.querySelector('#radiate-eff-l'), rE = el.querySelector('#radiate-eff-r');
    function draw() {
      var r = Number(lE.value), RL = Number(rE.value), Rr = 80 * Math.PI * Math.PI * r * r, xi = Rr / (Rr + RL);
      var W = 520, x0 = 20, bw = 480, wRad = bw * xi, s = '';
      s += '<rect x="' + x0 + '" y="34" width="' + wRad.toFixed(1) + '" height="38" fill="var(--accent)"/>';
      s += '<rect x="' + (x0 + wRad).toFixed(1) + '" y="34" width="' + (bw - wRad).toFixed(1) + '" height="38" fill="var(--bad)"/>';
      s += '<rect x="' + x0 + '" y="34" width="' + bw + '" height="38" fill="none" stroke="var(--ink)" stroke-width="1.5"/>';
      s += txt(x0, 24, 'radiated', { fill: 'var(--accent)', bold: true });
      s += txt(x0 + bw, 24, 'heat', { fill: 'var(--bad)', bold: true, anchor: 'end' });
      s += txt(x0, 94, (100 * xi).toFixed(1) + ' W', { fill: 'var(--accent)' });
      s += txt(x0 + bw, 94, (100 * (1 - xi)).toFixed(1) + ' W', { fill: 'var(--bad)', anchor: 'end' });
      el.querySelector('#radiate-eff-fig').innerHTML = svg(W, 104, 'Bar showing 100 watts supplied split into ' + (100 * xi).toFixed(0) + ' watts radiated and ' + (100 * (1 - xi)).toFixed(0) + ' watts of heat', s);
      el.querySelector('#radiate-eff-lo').textContent = r.toFixed(3);
      el.querySelector('#radiate-eff-ro').textContent = RL.toFixed(2) + ' Ω';
      el.querySelector('#radiate-eff-rr').textContent = (Rr < 0.1 ? Rr.toFixed(4) : Rr.toFixed(3)) + ' Ω';
      el.querySelector('#radiate-eff-xi').textContent = xi.toFixed(3) + '  (' + (100 * xi).toFixed(1) + ' %)';
      el.querySelector('#radiate-eff-split').textContent = (100 * xi).toFixed(1) + ' W out, ' + (100 * (1 - xi)).toFixed(1) + ' W heat';
      el.querySelector('#radiate-eff-pt').textContent = (50 / xi).toFixed(1) + ' W';
    }
    lE.addEventListener('input', draw); rE.addEventListener('input', draw); draw();
  }

  function mountDb(el) {
    el.innerHTML =
      '<div id="radiate-db-fig"></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>Decibels</span><output id="radiate-db-o"></output><input type="range" id="radiate-db-s" min="-10" max="30" step="0.1" value="6"></label>' +
      '<label class="ctrl"><span>Plain number (type one)</span><output></output><input type="number" id="radiate-db-n" min="0.1" max="1000" step="any" value="3.981"></label>' +
      '</div>' +
      '<div class="readout"><div><b style="text-transform:none">In dB</b><span id="radiate-db-d"></span></div>' +
      '<div><b>As a plain multiplier</b><span id="radiate-db-p"></span></div>' +
      '<div><b>Built from anchors</b><span id="radiate-db-a"></span></div></div>';
    var sE = el.querySelector('#radiate-db-s'), nE = el.querySelector('#radiate-db-n');
    function anchors(db) {
      // nearest whole-dB value written as tens and threes, when it works out
      var d = Math.round(db), tens, threes, best = null;
      for (tens = -1; tens <= 3; tens++) for (threes = -3; threes <= 3; threes++) {
        if (10 * tens + 3 * threes === d) { var cost = Math.abs(tens) + Math.abs(threes); if (!best || cost < best.cost) best = { tens: tens, threes: threes, cost: cost }; }
      }
      if (!best) return 'use the calculator';
      var parts = [], val = Math.pow(10, best.tens) * Math.pow(2, best.threes);
      if (best.tens) parts.push((best.tens > 0 ? '' : '−') + Math.abs(best.tens) + '×10 dB');
      if (best.threes) parts.push((best.threes > 0 ? '' : '−') + Math.abs(best.threes) + '×3 dB');
      if (!parts.length) parts.push('0 dB');
      return d + ' dB = ' + parts.join(' and ') + ' → about ' + (val >= 10 ? val.toFixed(0) : val.toPrecision(2));
    }
    function draw(db) {
      var p = Math.pow(10, db / 10), x0 = 30, x1 = 490, y = 44, s = '', k;
      function X(v) { return x0 + (v + 10) / 40 * (x1 - x0); }
      s += line(x0, y, x1, y, 'var(--ink)', 2);
      [-10, 0, 3, 10, 20, 30].forEach(function (v) {
        s += line(X(v), y - 6, X(v), y + 6, 'var(--ink)', 1.5);
        s += txt(X(v), y + 22, (v > 0 ? '+' : '') + v, { anchor: 'middle', size: 12, fill: 'var(--muted)' });
        k = Math.pow(10, v / 10);
        s += txt(X(v), y + 38, '×' + (k >= 10 ? k.toFixed(0) : k.toPrecision(1)), { anchor: 'middle', size: 12, fill: 'var(--muted)' });
      });
      s += '<circle cx="' + X(db).toFixed(1) + '" cy="' + y + '" r="8" fill="var(--accent)" stroke="var(--card)" stroke-width="2"/>';
      s += txt(X(db), y - 16, db.toFixed(1) + ' dB', { anchor: 'middle', bold: true, fill: 'var(--accent)' });
      el.querySelector('#radiate-db-fig').innerHTML = svg(520, 92, 'Decibel ruler from minus 10 to plus 30 dB with a marker at ' + db.toFixed(1) + ' dB', s);
      el.querySelector('#radiate-db-o').textContent = db.toFixed(1) + ' dB';
      el.querySelector('#radiate-db-d').textContent = db.toFixed(2) + ' dB';
      el.querySelector('#radiate-db-p').textContent = '× ' + (p >= 100 ? p.toFixed(0) : p >= 10 ? p.toFixed(1) : p.toFixed(3));
      el.querySelector('#radiate-db-a').textContent = anchors(db);
    }
    sE.addEventListener('input', function () {
      var db = Number(sE.value), p = Math.pow(10, db / 10);
      nE.value = p >= 100 ? p.toFixed(0) : p >= 10 ? p.toFixed(1) : p.toFixed(3);
      draw(db);
    });
    nE.addEventListener('input', function () {
      var p = Number(nE.value);
      if (!(p > 0) || !isFinite(p)) { el.querySelector('#radiate-db-d').textContent = 'type a positive number'; return; }
      var db = 10 * Math.log(p) / Math.LN10;
      sE.value = String(Math.max(-10, Math.min(30, db)));
      draw(Math.max(-10, Math.min(30, db)));
      el.querySelector('#radiate-db-d').textContent = db.toFixed(2) + ' dB';
      el.querySelector('#radiate-db-p').textContent = '× ' + p;
    });
    draw(6);
  }

  /* ---------- the unit ---------- */
  LEARN.register({
    id: 'radiate',
    title: 'Antenna basics',
    unlocks: 'HW7 9.1, 9.3 · HW8 9.6, 9.10, 9.16',
    intro: R`<p>These homework problems hand you a short wire, a current and a frequency, then ask how much power goes where. The picture to hold: a short wire throws power out sideways in a donut shape, nothing off its ends, and the power thins out as $1/R^2$. Everything else is bookkeeping with two resistors and a decibel conversion.</p><p>Five short lessons. The first four cover HW7 9.1 and 9.3 and HW8 9.6 and 9.10. The fifth is optional and covers HW8 9.16.</p>`,
    lessons: [

      /* ============ radiate-1 ============ */
      {
        id: 'radiate-1',
        title: 'What a short wire radiates',
        minutes: 10,
        idea: R`A short wire sends power sideways in a $\sin^2\theta$ donut that thins out as $1/R^2$, and one formula gives the power density anywhere.`,
        recall: [
          R`$\lambda = c/f$ with $c = 3\times10^8$ m/s`,
          R`Power density $S$ is power per area, in W/m²`,
          R`$\eta_0 = 120\pi \approx 377\ \Omega$ for air`
        ],
        steps: [
          { title: 'Start with the wavelength',
            body: R`<p>An antenna problem always begins the same way: turn the frequency into a wavelength. What matters is how long the wire is compared with the wave, so the number you really want is the ratio $l/\lambda$. Running example for this unit: a 3 m wire fed at 5 MHz.</p>`,
            tex: R`\lambda = \frac{c}{f} = \frac{3\times10^8}{5\times10^6} = 60\ \text{m}, \qquad \frac{l}{\lambda} = \frac{3}{60} = 0.05`,
            fig: figShort },
          { title: 'Check that the wire is short',
            body: R`<p>If $l/\lambda$ is much smaller than 1, the wire is a short dipole. The book's rule of thumb is $l \le \lambda/50$, and the homework uses these formulas whenever the wire is a small fraction of a wavelength. The course also calls it a Hertzian dipole. Being short means you can treat the current as the same value $I_0$ along the whole wire, and that is what makes the formulas in this lesson valid. A problem either tells you it is Hertzian or gives you a length and a frequency so you can check the ratio yourself. Write the check down, it is worth a line of credit.</p>`,
            tex: R`\frac{l}{\lambda} = 0.05 \ll 1 \quad\Rightarrow\quad \text{short (Hertzian) dipole}` },
          { title: 'Where you stand: R and θ',
            body: R`<p>Two numbers say where you are measuring. $R$ is your distance from the wire. $\theta$ is the angle between the wire and the line out to you, so it is measured from the wire's axis. Far from the wire, which is every homework case, the power flows straight outward along that line.</p>`,
            fig: figGeom },
          { title: 'Why power thins out as 1/R²',
            body: R`<p>Picture a sphere of radius $R$ around the wire. All the radiated power has to cross it. A sphere twice as far away has four times the area, so the same power is spread four times thinner. That is the $1/R^2$ in the formula, and it is why $S$ is measured in watts per square meter.</p>`,
            fig: figSphere },
          { title: 'The donut: sin²θ',
            body: R`<p>The wire does not radiate equally in all directions. Looking at it end on ($\theta = 0^\circ$ or $180^\circ$) you get nothing. Looking at it from the side ($\theta = 90^\circ$, called broadside) you get the most. In between the power follows $\sin^2\theta$. Spin this picture around the wire and you get a donut with the wire through the hole.</p>`,
            tex: R`\theta = 90^\circ \Rightarrow \sin^2\theta = 1 \qquad \theta = 45^\circ \Rightarrow 0.5 \qquad \theta = 30^\circ \Rightarrow 0.25 \qquad \theta = 0^\circ \Rightarrow 0`,
            fig: function () { return patternFig(null); } },
          { title: 'The formula',
            body: R`<p>Put the pieces together. $S_0$ is the power density broadside, the biggest it gets at that distance. It grows with the current squared and with $(l/\lambda)^2$, and it falls as $R^2$. The first form is the one in the book. Put $k = 2\pi/\lambda$ and $\eta_0 = 120\pi$ into it and it collapses to the second form, which is quicker on a calculator. They are the same thing.</p>`,
            tex: [R`S(R,\theta) = S_0\,\sin^2\theta`,
                  R`S_0 = \frac{\eta_0\,k^2\,I_0^2\,l^2}{32\pi^2R^2} = \frac{15\pi\,I_0^2}{R^2}\left(\frac{l}{\lambda}\right)^2`] },
          { title: 'Worked numbers',
            body: R`<p>Feed the 3 m wire with $I_0 = 4$ A and stand 2 km away. Convert the distance to meters first: $R = 2000$ m. Then the broadside value is one line. To get the value at $\theta = 60^\circ$, multiply by $\sin^2 60^\circ = 0.75$.</p>`,
            tex: [R`S_0 = \frac{15\pi\,(4)^2\,(0.05)^2}{(2000)^2} = \frac{1.885}{4\times10^6} = 4.71\times10^{-7}\ \text{W/m}^2 = 0.471\ \mu\text{W/m}^2`,
                  R`S(60^\circ) = (4.71\times10^{-7})(0.75) = 3.53\times10^{-7}\ \text{W/m}^2`] },
          { title: 'The two ways the homework asks',
            body: R`<p>If a problem asks for the <b>maximum</b> power density, it means broadside, $\theta = 90^\circ$, so the answer is $S_0$ itself. If it names a direction, such as an angle from the dipole axis, that angle is $\theta$ and you multiply $S_0$ by $\sin^2\theta$. In both cases the steps are: $\lambda$, then $l/\lambda$, then $S_0$, then the angle factor, with $R$ in meters.</p>`,
            tex: R`\lambda \;\to\; \frac{l}{\lambda} \;\to\; S_0 \;\to\; S_0\sin^2\theta` }
        ],
        lab: {
          title: 'Walk around the wire',
          hint: R`Slide the angle from 0° to 180°. Watch the dot ride the pattern: zero off both ends, full strength at 90°, and half strength at 45°.`,
          mount: mountPattern
        },
        checks: [
          { type: 'mc',
            q: R`A short dipole stands vertically. In which direction is its power density largest?`,
            options: [R`Straight up, along the wire`, R`Horizontally, at $\theta = 90^\circ$ from the wire`, R`At $\theta = 45^\circ$`, R`The same in every direction`],
            answer: 1,
            why: R`The pattern is $\sin^2\theta$ with $\theta$ measured from the wire, so the maximum is at $90^\circ$, sideways. Straight up is $\theta = 0$, where the wire radiates nothing.` },
          { type: 'num',
            q: R`A point is in a direction $30^\circ$ from the dipole axis. What is the factor $\sin^2\theta$ there?`,
            answer: 0.25, tol: 0.02, unit: '',
            why: R`"From the dipole axis" is exactly how $\theta$ is defined, so $\theta = 30^\circ$ and $\sin^2 30^\circ = (0.5)^2 = 0.25$. If you got $0.75$ you measured the angle from broadside.` },
          { type: 'num',
            q: R`A $1.5$ m wire is fed at $10$ MHz. What is $l/\lambda$?`,
            answer: 0.05, tol: 0.02, unit: '',
            why: R`$\lambda = 3\times10^8/10^7 = 30$ m, so $l/\lambda = 1.5/30 = 0.05$. That is much less than 1, so the short dipole formulas apply.` },
          { type: 'mc',
            q: R`You move from 1 km to 2 km away in the same direction. The power density becomes:`,
            options: [R`half`, R`one quarter`, R`the same`, R`one eighth`],
            answer: 1,
            why: R`$S$ has $R^2$ underneath. Doubling $R$ multiplies the sphere area by 4, so each square meter gets a quarter. Half is the tempting wrong answer: it forgets the square.` }
        ],
        unlock: [
          { label: 'HW7 9.1', tab: 'antennas', note: R`All of it. "Maximum" means $\theta = 90^\circ$, so the answer is $S_0$.` },
          { label: 'HW7 9.3', tab: 'antennas', note: R`All of it. Check $l/\lambda$ first, then multiply $S_0$ by $\sin^2\theta$ for the given direction.` }
        ]
      },

      /* ============ radiate-2 ============ */
      {
        id: 'radiate-2',
        title: 'An antenna looks like a resistor',
        minutes: 8,
        idea: R`From the feed, power leaving as waves looks like power burned in a resistor called $R_{rad}$, so $P_{rad} = \tfrac12 I_0^2 R_{rad}$.`,
        recall: [
          R`Average power in a resistor with a sine current of peak $I_0$: $P = \tfrac12 I_0^2 R$`,
          R`$l/\lambda$ from the last lesson: $0.05$ for the 3 m wire at 5 MHz`
        ],
        steps: [
          { title: 'Ask what the generator sees',
            body: R`<p>A generator pushes a current $I_0$ into the wire, and power leaves as waves. The generator cannot tell where that power went. All it knows is that it is delivering power at that current, which is exactly what happens when you connect a resistor. So we describe the antenna by the resistor that would take the same power.</p>`,
            fig: figFeed },
          { title: 'Define the radiation resistance',
            body: R`<p>That resistor is the radiation resistance, $R_{rad}$. Nothing in the wire is getting hot because of it. It is a bookkeeping device that turns "power radiated" into a circuit formula you already know. The one half is there because $I_0$ is the peak of a sine wave, and average power for a sine uses half of the peak squared.</p>`,
            tex: R`P_{rad} = \tfrac{1}{2}\,I_0^2\,R_{rad}` },
          { title: 'Its value for a short dipole',
            body: R`<p>For a short (Hertzian) dipole the value depends only on $l/\lambda$. It comes from adding up the $\sin^2\theta$ donut of the last lesson over a whole sphere and setting the total equal to $\tfrac12 I_0^2 R_{rad}$. You do not need to redo that. You need the result, and you need to remember the ratio is squared.</p>`,
            tex: R`R_{rad} = 80\pi^2\left(\frac{l}{\lambda}\right)^2 \approx 790\left(\frac{l}{\lambda}\right)^2\ \Omega` },
          { title: 'Feel how small it is',
            body: R`<p>Try a few lengths. A wire one hundredth of a wavelength long has a radiation resistance under a tenth of an ohm. Even at one tenth of a wavelength it is only about 8 Ω. Compare that with a 50 Ω line and you can see the mismatch coming. This is why short antennas are poor radiators and why real ones are cut near half a wavelength.</p>`,
            tex: R`\begin{array}{c|cccc} l/\lambda & 0.01 & 0.02 & 0.05 & 0.1 \\ \hline R_{rad}\ (\Omega) & 0.079 & 0.316 & 1.97 & 7.90 \end{array}` },
          { title: 'Worked: current to power',
            body: R`<p>Back to the 3 m wire at 5 MHz with $l/\lambda = 0.05$. First the resistance, then the power for $I_0 = 4$ A. This is the total power leaving in all directions, in watts. It is a different question from the power density at one point, which was in W/m².</p>`,
            tex: [R`R_{rad} = 80\pi^2(0.05)^2 = 1.97\ \Omega`,
                  R`P_{rad} = \tfrac12(4)^2(1.97) = 15.8\ \text{W}`] },
          { title: 'Worked backwards: power to current',
            body: R`<p>Homework often gives the power and asks for the current. Solve the same formula for $I_0$. The 2 comes up on top because of the one half. Say the 3 m wire has to radiate 50 W.</p>`,
            tex: R`I_0 = \sqrt{\frac{2P_{rad}}{R_{rad}}} = \sqrt{\frac{2(50)}{1.97}} = \sqrt{50.7} = 7.12\ \text{A}` },
          { title: 'Three things to watch',
            body: R`<p>The ratio $l/\lambda$ is squared, so half the length gives a quarter of the resistance. The one half belongs in the power formula, which puts a 2 inside the square root when you solve for current. And $P_{rad}$ is the power that leaves as waves. It is less than what the generator supplies if the wire has loss, which is the next lesson.</p>`,
            tex: R`R_{rad} \propto \left(\frac{l}{\lambda}\right)^2 \qquad P_{rad} = \tfrac12 I_0^2R_{rad} \qquad P_{rad} \le P_t` }
        ],
        checks: [
          { type: 'num',
            q: R`A short dipole has $l/\lambda = 0.1$. What is $R_{rad}$ in ohms?`,
            answer: 7.896, tol: 0.02, unit: 'Ω',
            why: R`$R_{rad} = 80\pi^2(0.1)^2 = 789.6 \times 0.01 = 7.90\ \Omega$. If you got about 79 Ω you forgot to square the ratio.` },
          { type: 'mc',
            q: R`An antenna with $R_{rad} = 3\ \Omega$ carries a current of amplitude $I_0 = 2$ A. How much power does it radiate?`,
            options: [R`12 W`, R`6 W`, R`3 W`, R`1.5 W`],
            answer: 1,
            why: R`$P_{rad} = \tfrac12 (2)^2 (3) = 6$ W. 12 W leaves out the one half. 3 W forgets to square the current.` },
          { type: 'num',
            q: R`What current amplitude $I_0$ (in amperes) makes an antenna with $R_{rad} = 2\ \Omega$ radiate 100 W?`,
            answer: 10, tol: 0.02, unit: 'A',
            why: R`$I_0 = \sqrt{2P/R} = \sqrt{2(100)/2} = \sqrt{100} = 10$ A. Without the 2 you would get 7.07 A, which only radiates 50 W.` },
          { type: 'mc',
            q: R`You cut a short dipole to half its length and keep the frequency. Its radiation resistance becomes:`,
            options: [R`half`, R`one quarter`, R`double`, R`unchanged`],
            answer: 1,
            why: R`$R_{rad}$ goes as $(l/\lambda)^2$. Half the length gives $(1/2)^2 = 1/4$.` }
        ],
        unlock: [
          { label: 'HW8 9.6(c), the current', tab: 'antennas', note: R`The first half of part (c): the current needed to radiate a given power. The supplied power needs the next lesson.` }
        ]
      },

      /* ============ radiate-3 ============ */
      {
        id: 'radiate-3',
        title: 'Loss and efficiency',
        minutes: 9,
        idea: R`The wire's own resistance sits in series with $R_{rad}$, and the efficiency $\xi$ is the fraction of the supplied power that $R_{rad}$ gets.`,
        recall: [
          R`$P_{rad} = \tfrac12 I_0^2 R_{rad}$ and $R_{rad} = 80\pi^2(l/\lambda)^2$`,
          R`Series resistors carry the same current, so power splits in proportion to resistance`
        ],
        steps: [
          { title: 'A real wire also gets warm',
            body: R`<p>Copper has resistance. The current $I_0$ that radiates also heats the wire. Model that heat with a second resistor, $R_{loss}$, in series with $R_{rad}$. The same current flows through both, so now the generator's power is shared between two resistors: one stands for waves, one for heat.</p>`,
            fig: figSeries },
          { title: 'Efficiency is a resistor ratio',
            body: R`<p>Radiation efficiency $\xi$ is the fraction of the supplied power that ends up radiated. Since both resistors carry the same current, the $\tfrac12 I_0^2$ cancels and you are left with a ratio of resistances. A lossless antenna has $R_{loss} = 0$ and $\xi = 1$.</p>`,
            tex: R`\xi = \frac{P_{rad}}{P_t} = \frac{\tfrac12 I_0^2R_{rad}}{\tfrac12 I_0^2\,(R_{rad}+R_{loss})} = \frac{R_{rad}}{R_{rad}+R_{loss}}` },
          { title: 'Where R_loss comes from',
            body: R`<p>At radio frequencies current only flows in a thin skin at the surface of the wire, so the resistance is higher than the DC value and it grows with $\sqrt{f}$. The formula has two parts. The first, $l/(2\pi a)$, is geometry: wire length over circumference, with $a$ the wire radius. The second is the material: $\mu_c = 4\pi\times10^{-7}$ H/m for copper and $\sigma_c$ is the conductivity the problem gives you. The $l$ is easy to drop from the written formula, so say it out loud: length on top.</p>`,
            tex: R`R_{loss} = \frac{l}{2\pi a}\sqrt{\frac{\pi f\mu_c}{\sigma_c}}` },
          { title: 'Worked: the loss resistance',
            body: R`<p>Same 3 m wire at 5 MHz, made of copper ($\sigma_c = 5.8\times10^7$ S/m) with radius $a = 0.5$ mm. Convert the radius to meters before anything else. Do the geometry part and the square root separately so you can check each one.</p>`,
            tex: [R`\frac{l}{2\pi a} = \frac{3}{2\pi(0.0005)} = 954.9`,
                  R`\sqrt{\frac{\pi(5\times10^6)(4\pi\times10^{-7})}{5.8\times10^7}} = 5.83\times10^{-4}\ \Omega`,
                  R`R_{loss} = (954.9)(5.83\times10^{-4}) = 0.557\ \Omega`] },
          { title: 'Worked: the efficiency',
            body: R`<p>You already have $R_{rad} = 1.97\ \Omega$ for this wire. Put the two resistances in the ratio. About 78% of what the generator supplies is radiated and 22% heats the copper. Efficiency is a plain number between 0 and 1, with no units.</p>`,
            tex: R`\xi = \frac{1.97}{1.97 + 0.557} = \frac{1.97}{2.53} = 0.780` },
          { title: 'Worked: what the generator must supply',
            body: R`<p>If the antenna has to radiate 50 W, the generator has to supply more than 50 W, because some is lost on the way. Divide by the efficiency. The supplied power $P_t$ is always the bigger of the two, so if your $P_t$ comes out smaller than $P_{rad}$ you multiplied when you should have divided.</p>`,
            tex: R`P_t = \frac{P_{rad}}{\xi} = \frac{50}{0.780} = 64.1\ \text{W} \qquad (\text{so } 14.1\ \text{W becomes heat})` },
          { title: 'The order for a full problem',
            body: R`<p>A problem like HW8 9.6 strings these together. Go in this order and you never need a number you do not have yet: wavelength, the short check, $R_{rad}$, $R_{loss}$, efficiency, then current from the radiated power, then supplied power. On the exam he said the efficiency may simply be given, and then you skip straight to using it.</p>`,
            tex: R`\lambda \to \frac{l}{\lambda} \to R_{rad} \to R_{loss} \to \xi \to I_0 = \sqrt{\frac{2P_{rad}}{R_{rad}}} \to P_t = \frac{P_{rad}}{\xi}` }
        ],
        lab: {
          title: 'Where do 100 watts go?',
          hint: R`Shrink the wire with the first slider and watch $R_{rad}$ fall as $l^2$ while the loss falls only as $l$, so the loss wins. A very short antenna turns almost everything into heat.`,
          mount: mountEff
        },
        checks: [
          { type: 'num',
            q: R`An antenna has $R_{rad} = 0.5\ \Omega$ and $R_{loss} = 1.5\ \Omega$. What is its efficiency $\xi$ (as a number between 0 and 1)?`,
            answer: 0.25, tol: 0.02, unit: '',
            why: R`$\xi = 0.5/(0.5 + 1.5) = 0.25$. Only a quarter of the supplied power is radiated. The radiation resistance goes on top.` },
          { type: 'num',
            q: R`An antenna with $\xi = 0.6$ must radiate 30 W. How many watts must the generator supply?`,
            answer: 50, tol: 0.02, unit: 'W',
            why: R`$P_t = P_{rad}/\xi = 30/0.6 = 50$ W. Multiplying gives 18 W, which is less than what is radiated and cannot be right.` },
          { type: 'mc',
            q: R`Which statement about $P_t$ (supplied) and $P_{rad}$ (radiated) is always true?`,
            options: [R`$P_{rad} \ge P_t$`, R`$P_t \ge P_{rad}$`, R`They are equal`, R`It depends on the frequency`],
            answer: 1,
            why: R`$P_{rad} = \xi P_t$ with $\xi \le 1$. The generator supplies the radiated power plus the heat, so $P_t$ is the bigger one. They are equal only for a lossless antenna.` },
          { type: 'mc',
            q: R`You double the length of the wire and keep everything else. The loss resistance $R_{loss}$:`,
            options: [R`doubles`, R`stays the same`, R`halves`, R`goes up four times`],
            answer: 0,
            why: R`$R_{loss} = (l/2\pi a)\sqrt{\pi f\mu_c/\sigma_c}$ has $l$ on top, to the first power. Twice the wire, twice the resistance. It is $R_{rad}$ that goes up four times.` }
        ],
        unlock: [
          { label: 'HW8 9.6(a)', tab: 'antennas', note: R`The efficiency: $R_{rad}$, then $R_{loss}$ with the $l$ included, then the ratio.` },
          { label: 'HW8 9.6(c), the supplied power', tab: 'antennas', note: R`The last part: $P_t = P_{rad}/\xi$.` }
        ]
      },

      /* ============ radiate-4 ============ */
      {
        id: 'radiate-4',
        title: 'Directivity, gain and decibels',
        minutes: 10,
        idea: R`Directivity says how much better the best direction is than spreading evenly, gain is that times the efficiency, and decibels turn those products into sums.`,
        recall: [
          R`The short dipole pattern is $\sin^2\theta$, maximum broadside`,
          R`Efficiency $\xi = P_{rad}/P_t$, a number between 0 and 1`,
          R`$\log_{10}(ab) = \log_{10}a + \log_{10}b$`
        ],
        steps: [
          { title: 'Set up a fair comparison',
            body: R`<p>Imagine an antenna that radiates the same in every direction. It is called isotropic. It does not exist, but it is a useful yardstick: its power density at distance $R$ is the radiated power spread evenly over the sphere. Every real antenna is compared against it.</p>`,
            tex: R`S_{iso} = \frac{P_{rad}}{4\pi R^2}`,
            fig: figIso },
          { title: 'Directivity',
            body: R`<p>The short dipole sends nothing off its ends, so with the same total power it has more left over for the sideways directions. Directivity $D$ is how many times stronger its best direction is than the isotropic value. For any short dipole that number is $1.5$, whatever its length or current. When a problem quotes directivity as one number, it means this maximum.</p>`,
            tex: R`D = \frac{S_{max}}{S_{iso}} \qquad\Rightarrow\qquad D = 1.5 \ \text{ for a short dipole}` },
          { title: 'Gain counts the heat too',
            body: R`<p>Directivity is measured from the radiated power. Gain $G$ is the same idea measured from the power the generator supplies, so it is reduced by the efficiency. For a lossless antenna they are equal. For the copper wire of the last lesson, with $\xi = 0.780$, the gain is a bit below the directivity.</p>`,
            tex: R`G = \xi\,D = (0.780)(1.5) = 1.17` },
          { title: 'Decibels are a log ruler',
            body: R`<p>Gains get quoted in decibels because they span huge ranges. The rule is ten times the base-10 log, and its reverse is ten to the power of dB over ten. Learn four anchors and you can do most conversions in your head: 0 dB is 1, 3 dB is about 2, 10 dB is 10, and $-3$ dB is about one half. The unit dBi means "dB compared with isotropic" and converts the same way.</p>`,
            tex: [R`G_{dB} = 10\log_{10}G \qquad\qquad G = 10^{\,G_{dB}/10}`,
                  R`1.5 \leftrightarrow 1.76\ \text{dB} \qquad 13\ \text{dB} = 10 + 3 \leftrightarrow 10\times2 = 20`],
            fig: figDbRuler },
          { title: 'Products become sums',
            body: R`<p>Because a log turns multiplying into adding, $G = \xi D$ becomes an addition in dB. An efficiency below 1 has a negative dB value, so it subtracts. Check it on the copper wire: you get the same answer as converting $1.17$ directly.</p>`,
            tex: [R`G_{dB} = 10\log_{10}\xi + D_{dB}`,
                  R`10\log_{10}(0.780) + 1.76 = -1.08 + 1.76 = 0.68\ \text{dB} \qquad \big(10\log_{10}1.17 = 0.68\ \checkmark\big)`] },
          { title: 'The slip to avoid',
            body: R`<p>Suppose a problem gives $\xi = 0.8$ and a directivity of 6 dB. The efficiency is a plain number and the directivity is in dB, so you cannot multiply them as they are. Your first try at HW8 9.10 did that, and you caught it. Two correct routes: convert $D$ to a plain number, multiply, convert back. Or convert $\xi$ to dB and add. Both land on the same answer.</p>`,
            tex: [R`\text{plain: } D = 10^{0.6} = 3.98,\quad G = (0.8)(3.98) = 3.18,\quad G_{dB} = 10\log_{10}3.18 = 5.03\ \text{dB}`,
                  R`\text{dB: } 10\log_{10}0.8 = -0.97\ \text{dB},\quad G_{dB} = 6 - 0.97 = 5.03\ \text{dB}`] },
          { title: 'When to use which form',
            body: R`<p>Any formula that multiplies, such as $G = \xi D$ here and the link formulas in the next unit, needs plain numbers. So convert every dB value the moment you read it and write both forms side by side. Convert back to dB only at the end, if the question asks for decibels. That one habit removes the most common antenna mistake.</p>`,
            tex: R`\text{given in dB} \;\xrightarrow{\ 10^{\,dB/10}\ }\; \text{plain number} \;\to\; \text{do the math} \;\xrightarrow{\ 10\log_{10}\ }\; \text{dB, if asked}` }
        ],
        lab: {
          title: 'dB to plain and back',
          hint: R`Drag the slider to 3, 10, 13 and 20 dB and read the multiplier. Then type a plain number such as 1.5 or 0.5 in the box and see where it lands.`,
          mount: mountDb
        },
        checks: [
          { type: 'num',
            q: R`A gain is quoted as 13 dB. What is it as a plain number? Use the anchors, no calculator needed.`,
            answer: 20, tol: 0.03, unit: '',
            why: R`$13 = 10 + 3$, and adding dB means multiplying: $10 \times 2 = 20$. The exact value is $10^{1.3} = 19.95$.` },
          { type: 'num',
            q: R`An antenna has efficiency $\xi = 0.5$ and directivity 9 dB. What is its gain in dB?`,
            answer: 6, abs: 0.1, unit: 'dB',
            why: R`An efficiency of one half is $-3$ dB. Add: $9 - 3 = 6$ dB (exactly 5.99). The wrong move is $0.5 \times 9 = 4.5$, which multiplies a dB value by a plain number.` },
          { type: 'mc',
            q: R`A problem says "an antenna with a directivity of 1.64". What does that number tell you?`,
            options: [R`The directivity in every direction`, R`The directivity in its best direction`, R`The average over all directions`, R`The efficiency`],
            answer: 1,
            why: R`A single quoted value of directivity or gain is the maximum. In other directions you would multiply by the pattern. The average over all directions is always 1, which is the isotropic value.` },
          { type: 'num',
            q: R`A short dipole ($D = 1.5$) has efficiency $\xi = 0.6$. What is its gain as a plain number?`,
            answer: 0.9, tol: 0.02, unit: '',
            why: R`$G = \xi D = (0.6)(1.5) = 0.9$. A gain below 1 is fine. In dB it is negative: $10\log_{10}0.9 = -0.46$ dB.` }
        ],
        unlock: [
          { label: 'HW8 9.6(b)', tab: 'antennas', note: R`Gain in decibels: $G = \xi D$ with $D = 1.5$, then $10\log_{10}G$.` },
          { label: 'HW8 9.10', tab: 'antennas', note: R`All of it. Efficiency is plain, directivity is in dB. Convert one of them before combining.` }
        ]
      },

      /* ============ radiate-5 ============ */
      {
        id: 'radiate-5',
        title: 'The triangle-current dipole in four moves',
        minutes: 8,
        idea: R`Optional, for HW8 9.16 only: a current that tapers to zero at the ends acts like half the current, so the field halves and both the power density and $R_{rad}$ drop to a quarter.`,
        recall: [
          R`Hertzian far field: $\tilde{E}_\theta = \dfrac{j\eta_0 k I_0 l}{4\pi R}\sin\theta\,e^{-jkR}$`,
          R`$S = |\tilde{E}|^2/(2\eta_0)$, and $R_{rad}$ is defined by $P_{rad} = \tfrac12 I_0^2R_{rad}$`
        ],
        steps: [
          { title: 'What changes',
            body: R`<p>Until now the current was the same value $I_0$ all along the wire. On a real short wire the current has to fall to zero at the two ends, because it has nowhere to go there. HW8 9.16 models that with a triangle: $I_0$ at the center, zero at each end. Everything else about the wire is the same.</p>`,
            fig: figTri },
          { title: 'The one fact that does all the work',
            body: R`<p>Each little piece of the wire radiates in proportion to its own current, and since the wire is much shorter than a wavelength the pieces all add in step. So what matters is the total, the area under the current curve. A rectangle has area $I_0 l$. A triangle with the same base and height has half of that. The triangle wire behaves like a Hertzian dipole carrying $I_0/2$.</p>`,
            tex: R`I_0\,l \;\;\longrightarrow\;\; \int_{-l/2}^{l/2}\tilde{I}(z)\,dz = \tfrac12\,I_0\,l` },
          { title: 'Move 1: the field',
            body: R`<p>Part (a) asks for the far field. Take the Hertzian field and replace $I_0 l$ by $I_0 l/2$. The 4 underneath becomes an 8. The direction $\hat{\boldsymbol{\theta}}$, the $\sin\theta$ and the $e^{-jkR}/R$ do not change, because the shape of the wire did not change.</p>`,
            tex: R`\tilde{\mathbf{E}} = \hat{\boldsymbol{\theta}}\;\frac{j\eta_0\,k\,I_0\,l}{8\pi R}\,\sin\theta\;e^{-jkR}` },
          { title: 'Move 2: the power density',
            body: R`<p>Part (b). Power density goes as the field squared, so half the field means a quarter of the power density. Square everything, including the $\sin\theta$, and divide by $2\eta_0$. The Hertzian 32 becomes 128, and the quick form $15\pi$ becomes $15\pi/4$.</p>`,
            tex: R`S(R,\theta) = \frac{|\tilde{E}|^2}{2\eta_0} = \frac{\eta_0\,k^2\,I_0^2\,l^2}{128\pi^2R^2}\,\sin^2\theta = \frac{15\pi\,I_0^2}{4R^2}\left(\frac{l}{\lambda}\right)^2\sin^2\theta` },
          { title: 'Move 3: the directivity',
            body: R`<p>Part (c). Directivity only cares about the shape of the pattern, and the shape is still $\sin^2\theta$. A weaker donut is still the same donut. So the answer is the same as for the Hertzian dipole, and you can say so in one line.</p>`,
            tex: R`F(\theta) = \sin^2\theta \ \text{ as before} \quad\Rightarrow\quad D = 1.5` },
          { title: 'Move 4: the radiation resistance',
            body: R`<p>Part (d): the total radiated power is a quarter of the Hertzian value, because the power density is a quarter in every direction. $R_{rad}$ is defined against the feed current $I_0$, which has not changed, so $R_{rad}$ is a quarter too. To show the work, multiply the peak power density by $R^2$ and by the pattern's solid angle $8\pi/3$, then solve $P_{rad} = \tfrac12 I_0^2R_{rad}$.</p>`,
            tex: [R`P_{rad} = \frac{15\pi\,I_0^2}{4}\left(\frac{l}{\lambda}\right)^2\cdot\frac{8\pi}{3} = 10\pi^2I_0^2\left(\frac{l}{\lambda}\right)^2`,
                  R`R_{rad} = \frac{2P_{rad}}{I_0^2} = 20\pi^2\left(\frac{l}{\lambda}\right)^2 \approx 197\left(\frac{l}{\lambda}\right)^2\ \Omega`] },
          { title: 'Numbers, and when to use this',
            body: R`<p>For the 3 m wire at 5 MHz with 4 A at the feed: the Hertzian model gave $1.97\ \Omega$ and 15.8 W. The triangle model gives a quarter of each. On the exam, use $80\pi^2(l/\lambda)^2$ for a Hertzian or short dipole unless the problem says the current is triangular. HW8 9.6 and the 2020 final both use the $80\pi^2$ form.</p>`,
            tex: R`R_{rad} = 20\pi^2(0.05)^2 = 0.493\ \Omega, \qquad P_{rad} = \tfrac12(4)^2(0.493) = 3.95\ \text{W}` }
        ],
        checks: [
          { type: 'mc',
            q: R`Going from a uniform current to a triangular one with the same $I_0$, the far field is halved. What happens to the power density?`,
            options: [R`It is halved`, R`It drops to one quarter`, R`It is unchanged`, R`It drops to one eighth`],
            answer: 1,
            why: R`$S = |\tilde{E}|^2/2\eta_0$, so power density follows the field squared: $(1/2)^2 = 1/4$. Halved is the tempting answer and it forgets the square.` },
          { type: 'num',
            q: R`A short dipole with a triangular current has $l/\lambda = 0.1$. What is $R_{rad}$ in ohms?`,
            answer: 1.974, tol: 0.02, unit: 'Ω',
            why: R`$R_{rad} = 20\pi^2(0.1)^2 = 197.4 \times 0.01 = 1.97\ \Omega$. That is one quarter of the Hertzian $7.90\ \Omega$.` },
          { type: 'mc',
            q: R`What is the directivity of the triangular-current short dipole?`,
            options: [R`0.375, a quarter of 1.5`, R`0.75, half of 1.5`, R`1.5, the same as the Hertzian dipole`, R`6, four times 1.5`],
            answer: 2,
            why: R`Directivity depends only on the shape of the pattern, which is still $\sin^2\theta$. Making the whole pattern weaker does not change how it is distributed.` }
        ],
        unlock: [
          { label: 'HW8 9.16', tab: 'antennas', note: R`All four parts, in the order asked: field, power density, directivity, then $R_{rad}$.` }
        ]
      }
    ]
  });
})();
