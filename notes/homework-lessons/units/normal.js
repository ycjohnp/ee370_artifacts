// units/normal.js  ·  Straight-on reflection (normal incidence and the slab)
// Every number here is computed in checks/normal_check.py.
(function () {
  const R = String.raw;

  /* ---------- small svg helpers (private to this file) ---------- */
  const f = (n) => Math.round(n * 10) / 10;
  function arrow(x1, y1, x2, y2, col, w) {
    w = w || 2.5;
    const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
    const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a), px = -Math.sin(a) * 4.5, py = Math.cos(a) * 4.5;
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(bx)}" y2="${f(by)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<polygon points="${f(x2)},${f(y2)} ${f(bx + px)},${f(by + py)} ${f(bx - px)},${f(by - py)}" fill="${col}"/>`;
  }
  function wavePath(x0, x1, yc, amp, lam, phase, sign, col, dash, x00) {
    // y = yc - amp*cos(phase + sign*2π(x - x00)/lam)
    let d = '';
    for (let x = x0; x <= x1 + 0.01; x += 1.5) {
      const y = yc - amp * Math.cos(phase + sign * 2 * Math.PI * (x - x00) / lam);
      d += (d ? 'L' : 'M') + f(x) + ' ' + f(y);
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
  }
  const T = (x, y, s, o) => `<text x="${x}" y="${y}" font-size="${(o && o.size) || 13}" fill="${(o && o.fill) || 'var(--ink)'}"${o && o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o && o.bold ? ' font-weight="600"' : ''}>${s}</text>`;

  /* line junction next to a boundary between two media */
  function figJunction() {
    return `<svg viewBox="0 0 520 210" role="img" aria-label="Top: a transmission line with characteristic impedance Z0 ending in a load ZL. Bottom: medium 1 with impedance eta 1 meeting medium 2 with impedance eta 2. The two pictures behave the same way.">
      ${T(30, 20, 'What you already know: a line and its load', { fill: 'var(--muted)', size: 12.5 })}
      <line x1="30" y1="42" x2="300" y2="42" stroke="var(--ink)" stroke-width="2.5"/>
      <line x1="30" y1="72" x2="300" y2="72" stroke="var(--ink)" stroke-width="2.5"/>
      <rect x="300" y="36" width="26" height="42" fill="var(--card)" stroke="var(--ink)" stroke-width="2.5"/>
      ${T(120, 62, 'line, Z₀')}
      ${T(336, 62, 'load Z_L')}
      ${arrow(46, 57, 100, 57, 'var(--accent)')}
      ${T(30, 112, 'The same thing with waves in space', { fill: 'var(--muted)', size: 12.5 })}
      <rect x="30" y="122" width="230" height="70" fill="var(--card)" stroke="var(--rule)" stroke-width="1.5"/>
      <rect x="260" y="122" width="230" height="70" fill="var(--rule)" fill-opacity="0.45" stroke="var(--rule)" stroke-width="1.5"/>
      <line x1="260" y1="116" x2="260" y2="198" stroke="var(--ink)" stroke-width="2.5"/>
      ${T(120, 150, 'medium 1, η₁')}
      ${T(320, 150, 'medium 2, η₂')}
      ${arrow(46, 172, 100, 172, 'var(--accent)')}
      ${T(108, 177, 'wave', { fill: 'var(--muted)', size: 12 })}
      ${T(420, 50, 'Z₀  →  η₁', { bold: true })}
      ${T(420, 72, 'Z_L  →  η₂', { bold: true })}
    </svg>`;
  }

  /* three waves at a boundary. show: 'i' | 'ir' | 'irt' */
  function figThree(show, lab) {
    lab = lab || {};
    const hasR = show.indexOf('r') >= 0, hasT = show.indexOf('t') >= 0;
    return `<svg viewBox="0 0 520 232" role="img" aria-label="A flat boundary with medium 1 on the left and medium 2 on the right. The incident wave travels to the right in medium 1${hasR ? ', the reflected wave travels back to the left in medium 1' : ''}${hasT ? ', and the transmitted wave travels to the right in medium 2 with a shorter wavelength' : ''}.">
      <rect x="260" y="8" width="252" height="216" fill="var(--rule)" fill-opacity="0.4"/>
      <line x1="260" y1="8" x2="260" y2="224" stroke="var(--ink)" stroke-width="2.5"/>
      ${T(12, 24, lab.m1 || 'medium 1:  η₁, k₁', { fill: 'var(--muted)', size: 12.5 })}
      ${T(508, 24, lab.m2 || 'medium 2:  η₂, k₂', { fill: 'var(--muted)', size: 12.5, anchor: 'end' })}
      ${wavePath(20, 258, 82, 20, 90, 0, -1, 'var(--e)', false, 260)}
      ${arrow(40, 46, 120, 46, 'var(--accent)')}
      ${T(128, 50, lab.i || 'incident:  E₀')}
      ${hasR ? wavePath(20, 258, 162, 10, 90, Math.PI, 1, 'var(--e)', true, 260) + arrow(120, 200, 40, 200, 'var(--accent)') + T(128, 204, lab.r || 'reflected:  Γ·E₀') : ''}
      ${hasT ? wavePath(262, 500, 122, 10, 30, 0, -1, 'var(--e)', false, 260) + arrow(290, 78, 370, 78, 'var(--accent)') + T(290, 62, lab.t || 'transmitted:  τ·E₀') : ''}
      ${T(266, 220, lab.b || 'boundary', { fill: 'var(--muted)', size: 12 })}
    </svg>`;
  }

  /* the x -> y -> z cycle */
  function figCycle() {
    return `<svg viewBox="0 0 520 172" role="img" aria-label="The cross product cycle. Arrows run from x to y, from y to z, and from z back to x. Going with the arrows gives a plus sign, going against them gives a minus sign.">
      ${arrow(96, 132, 204, 132, 'var(--accent)')}
      ${arrow(222, 116, 164, 52, 'var(--accent)')}
      ${arrow(136, 52, 78, 116, 'var(--accent)')}
      <circle cx="70" cy="132" r="20" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>
      <circle cx="230" cy="132" r="20" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>
      <circle cx="150" cy="38" r="20" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>
      ${T(70, 138, 'x̂', { anchor: 'middle', size: 16, bold: true })}
      ${T(230, 138, 'ŷ', { anchor: 'middle', size: 16, bold: true })}
      ${T(150, 44, 'ẑ', { anchor: 'middle', size: 16, bold: true })}
      ${T(290, 36, 'With the arrows: plus', { bold: true })}
      ${T(290, 58, 'x̂ × ŷ = ẑ')}${T(368, 58, 'ŷ × ẑ = x̂')}${T(446, 58, 'ẑ × x̂ = ŷ')}
      ${T(290, 100, 'Against the arrows: minus', { bold: true })}
      ${T(290, 122, 'ŷ × x̂ = −ẑ')}${T(368, 122, 'ẑ × ŷ = −x̂')}${T(446, 122, 'x̂ × ẑ = −ŷ')}
      ${T(290, 154, 'Pull minus signs out front first.', { fill: 'var(--muted)', size: 12.5 })}
    </svg>`;
  }

  /* E, H, k triads for the three waves, drawn flat: travel axis left-right, E up-down, H in or out of the page.
     cfg: { key, bLabel, waves: [ {name, dir, e, hOut, eLab, hLab} x3 ], show: 1..3 } */
  function figTriads(cfg) {
    const cxs = [88, 242, 428], cy = 122;
    let s = `<svg viewBox="0 0 520 246" role="img" aria-label="${cfg.aria}">
      <rect x="330" y="8" width="182" height="206" fill="var(--rule)" fill-opacity="0.4"/>
      <line x1="330" y1="8" x2="330" y2="214" stroke="var(--ink)" stroke-width="2.5"/>
      ${T(336, 208, cfg.bLabel, { fill: 'var(--muted)', size: 12 })}`;
    cfg.waves.forEach(function (w, i) {
      if (i >= cfg.show) return;
      const cx = cxs[i];
      s += T(cx, 26, w.name, { anchor: 'middle', bold: true });
      // E arrow (screen up = positive)
      const ey = cy - w.e;
      s += arrow(cx, cy - Math.sign(w.e) * 11, cx, ey, 'var(--e)', 3);
      s += T(cx + 9, w.e > 0 ? ey + 6 : ey + 2, w.eLab, { fill: 'var(--e)', bold: true });
      // k arrow
      const kx = cx + w.dir * 62;
      s += arrow(cx + w.dir * 11, cy, kx, cy, 'var(--accent)', 3);
      s += T(kx - w.dir * 22, cy + (w.e > 0 ? 20 : -10), 'k', { fill: 'var(--accent)', bold: true, anchor: 'middle' });
      // H symbol at the origin
      s += `<circle cx="${cx}" cy="${cy}" r="10" fill="var(--card)" stroke="var(--h)" stroke-width="2.5"/>`;
      s += w.hOut ? `<circle cx="${cx}" cy="${cy}" r="3.2" fill="var(--h)"/>`
        : `<line x1="${cx - 5.5}" y1="${cy - 5.5}" x2="${cx + 5.5}" y2="${cy + 5.5}" stroke="var(--h)" stroke-width="2.5"/><line x1="${cx - 5.5}" y1="${cy + 5.5}" x2="${cx + 5.5}" y2="${cy - 5.5}" stroke="var(--h)" stroke-width="2.5"/>`;
      s += T(cx, 232, w.hLab, { anchor: 'middle', fill: 'var(--h)', size: 12.5, bold: true });
    });
    s += T(12, 208, cfg.key, { fill: 'var(--muted)', size: 12 });
    return s + '</svg>';
  }
  const TRI_Z = {
    aria: 'Three waves at the boundary z = 0, with z to the right, x up and y out of the page. Incident: E up along plus x, travel to the right, H out of the page along plus y. Reflected: E down along minus x, travel to the left, H out of the page along plus y. Transmitted: E up along plus x, travel to the right, H out of the page along plus y.',
    key: 'ẑ right,  x̂ up,  ŷ out of the page', bLabel: 'z = 0',
    waves: [
      { name: 'incident', dir: 1, e: 64, hOut: true, eLab: 'E  10 V/m', hLab: 'H ⊙ +ŷ  26.5 mA/m' },
      { name: 'reflected', dir: -1, e: -34, hOut: true, eLab: 'E  5 V/m', hLab: 'H ⊙ +ŷ  13.3 mA/m' },
      { name: 'transmitted', dir: 1, e: 34, hOut: true, eLab: 'E  5 V/m', hLab: 'H ⊙ +ŷ  39.8 mA/m' }
    ]
  };
  const TRI_X = {
    aria: 'Three waves at the boundary x = 0, with x to the right, y up and z out of the page. Incident: E up along plus y, travel to the right, H out of the page along plus z. Reflected: E up along plus y, travel to the left, H into the page along minus z. Transmitted: E up along plus y and larger, travel to the right, H out of the page along plus z.',
    key: 'x̂ right,  ŷ up,  ẑ out of the page', bLabel: 'x = 0',
    waves: [
      { name: 'incident', dir: 1, e: 44, hOut: true, eLab: 'E  6 V/m', hLab: 'H ⊙ +ẑ  47.7 mA/m' },
      { name: 'reflected', dir: -1, e: 24, hOut: false, eLab: 'E  3 V/m', hLab: 'H ⊗ −ẑ  23.9 mA/m' },
      { name: 'transmitted', dir: 1, e: 66, hOut: true, eLab: 'E  9 V/m', hLab: 'H ⊙ +ẑ  23.9 mA/m' }
    ]
  };
  const tri = (base, show) => figTriads(Object.assign({}, base, { show: show }));

  /* three media and the matching line picture */
  function figSlab() {
    return `<svg viewBox="0 0 520 226" role="img" aria-label="Top: medium 1, then a slab of thickness d made of medium 2, then medium 3. Bottom: the same thing drawn as a feed line of impedance eta 1, a line section of impedance eta 2 and length d, and a load eta 3. Z in is the impedance seen at the front face of the slab.">
      <rect x="20" y="22" width="170" height="78" fill="var(--card)" stroke="var(--rule)" stroke-width="1.5"/>
      <rect x="190" y="22" width="120" height="78" fill="var(--accent-soft)" stroke="var(--rule)" stroke-width="1.5"/>
      <rect x="310" y="22" width="190" height="78" fill="var(--rule)" fill-opacity="0.45" stroke="var(--rule)" stroke-width="1.5"/>
      <line x1="190" y1="16" x2="190" y2="106" stroke="var(--ink)" stroke-width="2.5"/>
      <line x1="310" y1="16" x2="310" y2="106" stroke="var(--ink)" stroke-width="2.5"/>
      ${T(105, 50, 'medium 1,  η₁', { anchor: 'middle' })}
      ${T(250, 50, 'slab,  η₂', { anchor: 'middle' })}
      ${T(405, 50, 'medium 3,  η₃', { anchor: 'middle' })}
      ${arrow(40, 78, 110, 78, 'var(--accent)')}
      ${T(118, 82, 'wave', { fill: 'var(--muted)', size: 12 })}
      ${arrow(250, 86, 194, 86, 'var(--muted)', 1.5)}${arrow(250, 86, 306, 86, 'var(--muted)', 1.5)}
      ${T(250, 80, 'd', { anchor: 'middle', bold: true })}
      ${T(20, 132, 'The same picture as a line problem', { fill: 'var(--muted)', size: 12.5 })}
      <line x1="20" y1="158" x2="190" y2="158" stroke="var(--ink)" stroke-width="2"/>
      <line x1="20" y1="186" x2="190" y2="186" stroke="var(--ink)" stroke-width="2"/>
      <line x1="190" y1="158" x2="310" y2="158" stroke="var(--accent)" stroke-width="4"/>
      <line x1="190" y1="186" x2="310" y2="186" stroke="var(--accent)" stroke-width="4"/>
      <rect x="310" y="152" width="26" height="40" fill="var(--card)" stroke="var(--ink)" stroke-width="2.5"/>
      ${T(105, 177, 'feed line  η₁', { anchor: 'middle' })}
      ${T(250, 177, 'Z₀ = η₂', { anchor: 'middle' })}
      ${T(346, 177, 'load  η₃')}
      ${arrow(160, 212, 188, 212, 'var(--e)', 2)}
      ${T(196, 216, 'Z_in is what the wave sees here, looking into the slab', { fill: 'var(--e)', size: 12.5 })}
    </svg>`;
  }

  /* ---------- lab helpers ---------- */
  const ETA0 = 120 * Math.PI;
  const eta = (er) => ETA0 / Math.sqrt(er);
  const num = (v, d) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
  const q = (el, id) => el.querySelector('#' + id);

  function mountGamma(el) {
    el.innerHTML =
      '<div id="normal-l1-bar"></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>εr of medium 1 (where the wave starts)</span><output id="normal-l1-o1"></output><input type="range" id="normal-l1-e1" min="1" max="16" step="0.25" value="1"></label>' +
      '<label class="ctrl"><span>εr of medium 2 (what it hits)</span><output id="normal-l1-o2"></output><input type="range" id="normal-l1-e2" min="1" max="16" step="0.25" value="9"></label>' +
      '</div>' +
      '<div class="readout">' +
      '<div><b style="text-transform:none">η₁</b><span id="normal-l1-n1"></span></div><div><b style="text-transform:none">η₂</b><span id="normal-l1-n2"></span></div>' +
      '<div><b style="text-transform:none">Γ</b><span id="normal-l1-g"></span></div><div><b style="text-transform:none">τ = 1 + Γ</b><span id="normal-l1-t"></span></div>' +
      '</div><p class="muted small" id="normal-l1-say" style="margin:12px 0 0"></p>';
    const e1 = q(el, 'normal-l1-e1'), e2 = q(el, 'normal-l1-e2');
    function draw() {
      const a = Number(e1.value) || 1, b = Number(e2.value) || 1, n1 = eta(a), n2 = eta(b), G = (n2 - n1) / (n2 + n1), t = 1 + G, Rf = G * G;
      q(el, 'normal-l1-o1').textContent = a.toFixed(2); q(el, 'normal-l1-o2').textContent = b.toFixed(2);
      q(el, 'normal-l1-n1').textContent = n1.toFixed(1) + ' Ω'; q(el, 'normal-l1-n2').textContent = n2.toFixed(1) + ' Ω';
      q(el, 'normal-l1-g').textContent = num(G, 3); q(el, 'normal-l1-t').textContent = num(t, 3);
      const w = 400 * Rf;
      q(el, 'normal-l1-bar').innerHTML = `<svg viewBox="0 0 420 62" style="max-width:600px;margin:0 auto" role="img" aria-label="Power split: ${(100 * Rf).toFixed(1)} percent reflected, ${(100 * (1 - Rf)).toFixed(1)} percent transmitted">
        ${T(10, 16, 'reflected  ' + (100 * Rf).toFixed(1) + ' %', { fill: 'var(--e)', bold: true, size: 14 })}
        ${T(410, 16, 'transmitted  ' + (100 * (1 - Rf)).toFixed(1) + ' %', { fill: 'var(--accent)', bold: true, size: 14, anchor: 'end' })}
        <rect x="10" y="26" width="400" height="28" rx="5" fill="var(--accent)"/>
        <rect x="10" y="26" width="${f(Math.max(w, 0))}" height="28" rx="5" fill="var(--e)"/>
      </svg>`;
      q(el, 'normal-l1-say').textContent = Math.abs(G) < 1e-9
        ? 'Same εr on both sides: the impedances match, Γ = 0, and nothing reflects.'
        : G < 0
          ? 'Medium 2 is denser, so η₂ is smaller and Γ is negative. The reflected E is flipped, and the transmitted E is smaller than the incident E.'
          : 'Medium 2 is lighter, so η₂ is bigger and Γ is positive. τ is above 1: the transmitted E is larger than the incident E, and the power still adds to 100 %.';
    }
    e1.addEventListener('input', draw); e2.addEventListener('input', draw); draw();
  }

  function mountWaves(el) {
    el.innerHTML =
      '<div id="normal-l2-svg"></div>' +
      '<div class="btnrow"><button type="button" class="btn small" id="normal-l2-play" aria-pressed="false">Play</button><span class="muted small">or drag the time slider</span></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>εr of medium 1</span><output id="normal-l2-o1"></output><input type="range" id="normal-l2-e1" min="1" max="16" step="0.25" value="1"></label>' +
      '<label class="ctrl"><span>εr of medium 2</span><output id="normal-l2-o2"></output><input type="range" id="normal-l2-e2" min="1" max="16" step="0.25" value="9"></label>' +
      '<label class="ctrl"><span>time (fraction of one period)</span><output id="normal-l2-ot"></output><input type="range" id="normal-l2-t" min="0" max="1" step="0.02" value="0"></label>' +
      '</div>' +
      '<div class="readout"><div><b style="text-transform:none">Γ (reflected amplitude)</b><span id="normal-l2-g"></span></div><div><b style="text-transform:none">τ (transmitted amplitude)</b><span id="normal-l2-tt"></span></div><div><b style="text-transform:none">k₂ / k₁</b><span id="normal-l2-k"></span></div><div><b style="text-transform:none">λ₂ / λ₁</b><span id="normal-l2-lam"></span></div></div>';
    const e1 = q(el, 'normal-l2-e1'), e2 = q(el, 'normal-l2-e2'), ts = q(el, 'normal-l2-t'), play = q(el, 'normal-l2-play');
    let iv = null;
    function draw() {
      const a = Number(e1.value) || 1, b = Number(e2.value) || 1, t = Number(ts.value) || 0;
      const n1 = eta(a), n2 = eta(b), G = (n2 - n1) / (n2 + n1), tau = 1 + G, A = 34, yc = 136, ph = 2 * Math.PI * t;
      const l1 = 96 / Math.sqrt(a), l2 = 96 / Math.sqrt(b);
      q(el, 'normal-l2-o1').textContent = a.toFixed(2); q(el, 'normal-l2-o2').textContent = b.toFixed(2); q(el, 'normal-l2-ot').textContent = t.toFixed(2);
      q(el, 'normal-l2-g').textContent = num(G, 3); q(el, 'normal-l2-tt').textContent = num(tau, 3);
      q(el, 'normal-l2-k').textContent = Math.sqrt(b / a).toFixed(2); q(el, 'normal-l2-lam').textContent = Math.sqrt(a / b).toFixed(2);
      q(el, 'normal-l2-svg').innerHTML = `<svg viewBox="0 0 420 228" style="max-width:600px;margin:0 auto" role="img" aria-label="Snapshot of the electric field. In medium 1 the incident wave is solid and the reflected wave is dashed. In medium 2 the transmitted wave is solid.">
        <rect x="210" y="44" width="202" height="180" fill="var(--rule)" fill-opacity="0.4"/>
        <line x1="8" y1="${yc}" x2="412" y2="${yc}" stroke="var(--rule)" stroke-width="1"/>
        <line x1="210" y1="44" x2="210" y2="224" stroke="var(--ink)" stroke-width="2.5"/>
        ${wavePath(8, 209, yc, A, l1, ph, -1, 'var(--e)', false, 210)}
        ${wavePath(8, 209, yc, G * A, l1, ph, 1, 'var(--e)', true, 210)}
        ${wavePath(211, 412, yc, tau * A, l2, ph, -1, 'var(--e)', false, 210)}
        ${T(8, 16, 'incident →  (solid)', { size: 13.5 })}
        ${T(8, 35, '← reflected  (dashed)', { size: 13.5 })}
        ${T(412, 16, 'transmitted →', { size: 13.5, anchor: 'end' })}
      </svg>`;
    }
    function stop() { if (iv) { clearInterval(iv); iv = null; } play.setAttribute('aria-pressed', 'false'); play.textContent = 'Play'; }
    play.addEventListener('click', function () {
      if (iv) return stop();
      play.setAttribute('aria-pressed', 'true'); play.textContent = 'Pause';
      iv = setInterval(function () {
        if (!ts.isConnected || !play.isConnected) { clearInterval(iv); iv = null; return; }
        let t = (Number(ts.value) || 0) + 0.02; if (t > 1.0001) t = 0;
        ts.value = t.toFixed(2); draw();
      }, 70);
    });
    [e1, e2, ts].forEach(function (x) { x.addEventListener('input', draw); });
    draw();
  }

  function mountCross(el) {
    const DIRS = [['+x̂', [1, 0, 0]], ['−x̂', [-1, 0, 0]], ['+ŷ', [0, 1, 0]], ['−ŷ', [0, -1, 0]], ['+ẑ', [0, 0, 1]], ['−ẑ', [0, 0, -1]]];
    const opts = (sel) => DIRS.map(function (d, i) { return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + d[0] + '</option>'; }).join('');
    el.innerHTML =
      '<div id="normal-l3-svg"></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl"><span>Travel direction k̂</span><select id="normal-l3-k">' + opts(5) + '</select></label>' +
      '<label class="ctrl"><span>Direction of E</span><select id="normal-l3-e">' + opts(1) + '</select></label>' +
      '</div>' +
      '<div class="readout"><div><b style="text-transform:none">k̂ × Ê</b><span id="normal-l3-h"></span></div><div><b style="text-transform:none">Check: Ê × Ĥ</b><span id="normal-l3-c"></span></div></div>' +
      '<p class="muted small" id="normal-l3-say" style="margin:12px 0 0"></p>';
    const ks = q(el, 'normal-l3-k'), es = q(el, 'normal-l3-e');
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const name = (v) => { for (let i = 0; i < DIRS.length; i++) { const d = DIRS[i][1]; if (d[0] === v[0] && d[1] === v[1] && d[2] === v[2]) return DIRS[i][0]; } return '0'; };
    // flat projection of the three axes: x toward the viewer (down-left), y to the right, z up
    const P = (v, L) => [118 + L * (-0.62 * v[0] + v[1]), 112 + L * (0.5 * v[0] - v[2])];
    function draw() {
      const k = DIRS[Number(ks.value) || 0][1], e = DIRS[Number(es.value) || 0][1];
      const ok = (k[0] * e[0] + k[1] * e[1] + k[2] * e[2]) === 0, h = cross(k, e);
      let s = `<svg viewBox="0 0 420 224" style="max-width:600px;margin:0 auto" role="img" aria-label="Three axes with the chosen travel direction in green, E in orange, and the resulting H in blue.">`;
      [[1, 0, 0, 'x'], [0, 1, 0, 'y'], [0, 0, 1, 'z']].forEach(function (ax) {
        const a = P([ax[0], ax[1], ax[2]], 84), b = P([-ax[0], -ax[1], -ax[2]], 84);
        s += `<line x1="${f(b[0])}" y1="${f(b[1])}" x2="${f(a[0])}" y2="${f(a[1])}" stroke="var(--rule)" stroke-width="1.5"/>`;
        const l = P([ax[0], ax[1], ax[2]], 97);
        s += T(f(l[0]), f(l[1] + 4), '+' + ax[3], { fill: 'var(--muted)', size: 13, anchor: 'middle' });
      });
      const o = P([0, 0, 0], 0);
      const kk = P(k, 70); s += arrow(o[0], o[1], kk[0], kk[1], 'var(--accent)', 3.5);
      const ee = P(e, 70); if (ok) s += arrow(o[0], o[1], ee[0], ee[1], 'var(--e)', 3.5);
      if (ok) { const hh = P(h, 70); s += arrow(o[0], o[1], hh[0], hh[1], 'var(--h)', 3.5); }
      s += `<circle cx="${o[0]}" cy="${o[1]}" r="3.5" fill="var(--ink)"/>`;
      s += T(246, 60, 'k̂  travel:  ' + name(k), { fill: 'var(--accent)', bold: true, size: 15 });
      s += T(246, 90, 'Ê  electric:  ' + name(e), { fill: 'var(--e)', bold: true, size: 15 });
      s += T(246, 120, ok ? 'Ĥ  magnetic:  ' + name(h) : 'Ĥ  magnetic:  none', { fill: 'var(--h)', bold: true, size: 15 });
      s += T(246, 158, '+x points toward you,', { fill: 'var(--muted)', size: 13 }) + T(246, 176, '+y to the right, +z up.', { fill: 'var(--muted)', size: 13 });
      q(el, 'normal-l3-svg').innerHTML = s + '</svg>';
      q(el, 'normal-l3-h').textContent = ok ? name(k) + ' × ' + name(e) + ' = ' + name(h) : 'not allowed';
      q(el, 'normal-l3-c').textContent = ok ? name(e) + ' × ' + name(h) + ' = ' + name(cross(e, h)) : 'not allowed';
      q(el, 'normal-l3-say').textContent = ok
        ? 'H points along ' + name(h) + '. The check line gives back the travel direction, which is how you know the signs are right.'
        : 'E is lined up with the travel direction. A plane wave cannot do that: E has to sit at a right angle to the direction of travel. Pick another E.';
    }
    ks.addEventListener('change', draw); es.addEventListener('change', draw);
    ks.addEventListener('input', draw); es.addEventListener('input', draw);
    draw();
  }

  function mountSlab(el) {
    el.innerHTML =
      '<div id="normal-l5-svg"></div>' +
      '<div class="ctrls">' +
      '<label class="ctrl" style="grid-column:1/-1"><span>Slab thickness, d / λ₂</span><output id="normal-l5-od"></output><input type="range" id="normal-l5-d" min="0" max="1" step="0.005" value="0.1"></label>' +
      '<label class="ctrl"><span>εr1 (in front)</span><input type="number" id="normal-l5-e1" min="1" max="100" step="0.5" value="1"></label>' +
      '<label class="ctrl"><span>εr2 (the slab)</span><input type="number" id="normal-l5-e2" min="1" max="100" step="0.5" value="3"></label>' +
      '<label class="ctrl"><span>εr3 (behind)</span><input type="number" id="normal-l5-e3" min="1" max="100" step="0.5" value="9"></label>' +
      '</div>' +
      '<div class="readout">' +
      '<div><b style="text-transform:none">β₂d</b><span id="normal-l5-bd"></span></div><div><b style="text-transform:none">Z_in</b><span id="normal-l5-z"></span></div>' +
      '<div><b style="text-transform:none">|Γ| at the front face</b><span id="normal-l5-g"></span></div><div><b style="text-transform:none">Reflected power</b><span id="normal-l5-r"></span></div>' +
      '<div><b style="text-transform:none">Reflected with no slab</b><span id="normal-l5-r0"></span></div><div><b style="text-transform:none">Matching slab needs εr2 =</b><span id="normal-l5-m"></span></div>' +
      '</div><p class="muted small" id="normal-l5-say" style="margin:12px 0 0"></p>';
    const ds = q(el, 'normal-l5-d'), i1 = q(el, 'normal-l5-e1'), i2 = q(el, 'normal-l5-e2'), i3 = q(el, 'normal-l5-e3');
    const val = (inp, d) => { const v = Number(inp.value); return (isFinite(v) && v >= 1) ? Math.min(v, 100) : d; };
    function gam(n1, n2, n3, x) { // x = d / lambda2. Uses cos and sin so the quarter-wave point is finite.
      const c = Math.cos(2 * Math.PI * x), s = Math.sin(2 * Math.PI * x);
      const ar = n3 * c, ai = n2 * s, br = n2 * c, bi = n3 * s, den = br * br + bi * bi;
      const zr = n2 * (ar * br + ai * bi) / den, zi = n2 * (ai * br - ar * bi) / den;
      const pr = zr - n1, qr = zr + n1, d2 = qr * qr + zi * zi;
      const gr = (pr * qr + zi * zi) / d2, gi = (zi * qr - pr * zi) / d2;
      return { zr: zr, zi: zi, mag: Math.sqrt(gr * gr + gi * gi) };
    }
    function draw() {
      const a = val(i1, 1), b = val(i2, 3), c3 = val(i3, 9), x = Number(ds.value) || 0;
      const n1 = eta(a), n2 = eta(b), n3 = eta(c3), g = gam(n1, n2, n3, x), bare = Math.abs((n3 - n1) / (n3 + n1));
      q(el, 'normal-l5-od').textContent = x.toFixed(3);
      q(el, 'normal-l5-bd').textContent = (360 * x).toFixed(1) + '°';
      q(el, 'normal-l5-z').textContent = g.zr.toFixed(1) + (g.zi < 0 ? ' − j' : ' + j') + Math.abs(g.zi).toFixed(1) + ' Ω';
      q(el, 'normal-l5-g').textContent = g.mag.toFixed(3);
      q(el, 'normal-l5-r').textContent = (100 * g.mag * g.mag).toFixed(1) + ' %';
      q(el, 'normal-l5-r0').textContent = (100 * bare * bare).toFixed(1) + ' %';
      q(el, 'normal-l5-m').textContent = Math.sqrt(a * c3).toFixed(2);
      const X = (u) => 44 + 360 * u, Y = (v) => 192 - 160 * v;
      let d = '';
      for (let i = 0; i <= 200; i++) { const u = i / 200; d += (i ? 'L' : 'M') + f(X(u)) + ' ' + f(Y(gam(n1, n2, n3, u).mag)); }
      let s = `<svg viewBox="0 0 420 240" style="max-width:600px;margin:0 auto" role="img" aria-label="Size of the reflection coefficient against slab thickness in slab wavelengths. The current thickness is marked.">`;
      [0, 0.5, 1].forEach(function (v) { s += `<line x1="44" y1="${Y(v)}" x2="404" y2="${Y(v)}" stroke="var(--rule)" stroke-width="1"/>` + T(38, Y(v) + 4, v.toFixed(1), { anchor: 'end', size: 12.5, fill: 'var(--muted)' }); });
      [0, 0.25, 0.5, 0.75, 1].forEach(function (u) { s += `<line x1="${X(u)}" y1="32" x2="${X(u)}" y2="192" stroke="var(--rule)" stroke-width="1"/>` + T(X(u), 210, u.toFixed(2), { anchor: 'middle', size: 12.5, fill: 'var(--muted)' }); });
      s += `<line x1="44" y1="${f(Y(bare))}" x2="404" y2="${f(Y(bare))}" stroke="var(--e)" stroke-width="1.5" stroke-dasharray="6 4"/>`;
      s += T(400, f(Y(bare)) - 6, 'no slab', { anchor: 'end', size: 12.5, fill: 'var(--e)' });
      s += `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
      s += `<circle cx="${f(X(x))}" cy="${f(Y(g.mag))}" r="6" fill="var(--ink)" stroke="var(--card)" stroke-width="2"/>`;
      s += T(224, 232, 'slab thickness  d / λ₂', { anchor: 'middle', size: 13 }) + T(44, 20, '|Γ| seen from medium 1', { size: 13 });
      q(el, 'normal-l5-svg').innerHTML = s + '</svg>';
      const quarter = Math.abs((x % 0.5) - 0.25) < 0.0026, half = Math.abs(x % 0.5) < 0.0026 || Math.abs((x % 0.5) - 0.5) < 0.0026;
      q(el, 'normal-l5-say').textContent = g.mag < 0.005
        ? 'No reflection. The slab is matching medium 1 to medium 3.'
        : quarter ? 'Quarter-wave thickness (or an odd multiple): Z_in = η₂² / η₃. It is a perfect match only if εr2 = √(εr1·εr3).'
          : half ? 'Zero thickness or a multiple of half a wavelength: Z_in = η₃, so the reflection is the same as with no slab.'
            : 'Between the special thicknesses Z_in is complex and some of the wave reflects.';
    }
    [ds, i1, i2, i3].forEach(function (x) { x.addEventListener('input', draw); });
    draw();
  }

  /* ---------- the unit ---------- */
  LEARN.register({
    id: 'normal',
    title: 'Straight-on reflection',
    unlocks: 'HW6 8.2, 8.4 · HW7 8.9',
    intro: R`<p>These three homework problems all ask the same thing: a wave hits a flat boundary head on, so how much bounces back, how much goes through, and what does each field look like? The picture to hold is a transmission line ending in a load. Each medium has an impedance $\eta$, and a boundary between two media reflects for the same reason a mismatched load does.</p><p>Five short lessons. The first four build HW6 8.2 and 8.4 one piece at a time. The last one turns a slab into a line section, which is all of HW7 8.9.</p>`,
    lessons: [

      /* ============ 1 ============ */
      {
        id: 'normal-1',
        title: 'A boundary is a junction',
        minutes: 8,
        idea: R`Each medium has an impedance $\eta$, and where two media meet the wave reflects by the same formula as a line meeting a load.`,
        recall: [
          R`On a line, $\Gamma = \dfrac{Z_L - Z_0}{Z_L + Z_0}$ tells you how much of the voltage wave bounces back.`,
          R`$\Gamma = 0$ when the load matches the line, and $|\Gamma|$ is never more than 1.`
        ],
        steps: [
          { title: 'What η measures',
            body: R`<p>Every medium has an intrinsic impedance, written $\eta$ and measured in ohms. It is the size of $E$ divided by the size of $H$ for a wave traveling in that medium. A transmission line has the same kind of number: $Z_0$ is the voltage over the current for a wave on the line. For a lossless, nonmagnetic material you get $\eta$ by dividing the free-space value by $\sqrt{\varepsilon_r}$.</p>`,
            tex: R`\eta=\frac{|E|}{|H|}=\frac{\eta_0}{\sqrt{\varepsilon_r}},\qquad \eta_0=120\pi\approx377\ \Omega` },
          { title: 'Two media, two numbers',
            body: R`<p>Take air on one side and a dielectric with $\varepsilon_r = 9$ on the other. Air has $\eta_1 = 377\ \Omega$. The dielectric has $\eta_2 = 377/3 = 125.7\ \Omega$. A denser medium always has the smaller impedance. Keeping the values as multiples of $\pi$ pays off in the next steps, because the $\pi$ cancels.</p>`,
            tex: R`\eta_1=120\pi=377\ \Omega,\qquad \eta_2=\frac{120\pi}{\sqrt9}=40\pi=125.7\ \Omega` },
          { title: 'Two media meeting is two lines joined',
            body: R`<p>You know what happens when a wave on a line reaches a load that does not match: part of it bounces back. A plane wave that hits a flat boundary head on does the same thing, for the same reason. Medium 1, where the wave starts, plays the line. Medium 2, the one it runs into, plays the load. So swap the letters and you already have the formula.</p>`,
            fig: figJunction },
          { title: 'The reflection coefficient',
            body: R`<p>$\Gamma$ is the reflected $E$ amplitude divided by the incident $E$ amplitude, right at the boundary. Medium 2 goes first on top, the same way $Z_L$ goes first on a line. For air into $\varepsilon_r = 9$ it comes out to $-0.5$, so half of the field amplitude bounces back.</p>`,
            tex: R`\Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1}=\frac{40\pi-120\pi}{40\pi+120\pi}=\frac{-80}{160}=-0.5` },
          { title: 'What the sign tells you',
            body: R`<p>A negative $\Gamma$ means the reflected $E$ points the opposite way from the incident $E$ at the boundary. You get a negative sign every time the wave enters a denser medium, because $\eta_2$ is then the smaller number. A $75\ \Omega$ line into a $25\ \Omega$ load gives the same $-0.5$. Going the other way, from $\varepsilon_r = 9$ out into air, the two impedances trade places and $\Gamma = +0.5$.</p>`,
            tex: R`\varepsilon_r=9\ \to\ \text{air}:\qquad \Gamma=\frac{120\pi-40\pi}{120\pi+40\pi}=+0.5` },
          { title: 'The transmission coefficient',
            body: R`<p>$\tau$ is the transmitted $E$ amplitude divided by the incident one. You never need a second formula for it. The total $E$ along the boundary has to be the same on both sides, so incident plus reflected on the left must equal transmitted on the right. Divide that by $E_0$ and you get $\tau = 1 + \Gamma$. For air into $\varepsilon_r = 9$ that is $0.5$.</p>`,
            tex: [R`E_0+\Gamma E_0=\tau E_0\ \ \Rightarrow\ \ \tau=1+\Gamma`, R`\text{air}\to9:\ \ \tau=1+(-0.5)=0.5`] },
          { title: 'τ bigger than 1 is allowed',
            body: R`<p>Leaving $\varepsilon_r = 9$ for air, $\tau = 1 + 0.5 = 1.5$. The transmitted $E$ really is one and a half times the incident $E$. No energy is being created. Air has three times the impedance, so the same $E$ comes with one third of the $H$, and the power that gets through is still less than what arrived. A line shows the same thing: the voltage at a high-impedance load is larger than the incident voltage.</p>`,
            tex: R`\varepsilon_r=9\ \to\ \text{air}:\qquad \tau=1+0.5=1.5` },
          { title: 'The routine, and a quick sanity check',
            body: R`<p>Every head-on problem starts with the same three lines: both impedances, then $\Gamma$, then $\tau$. Before moving on, look at the sign. Into a denser medium $\Gamma$ must be negative and $\tau$ below 1. Into a lighter medium $\Gamma$ must be positive and $\tau$ above 1. If the two media are the same, $\Gamma$ is zero. And $|\Gamma|$ can never pass 1.</p>`,
            tex: R`\eta_1,\ \eta_2\ \ \to\ \ \Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1}\ \ \to\ \ \tau=1+\Gamma` }
        ],
        lab: {
          title: 'Slide the two media',
          hint: R`Start with air into $\varepsilon_r = 9$. Then drag medium 1 above medium 2 and watch the sign of $\Gamma$ flip and $\tau$ pass 1 while the two power percentages still add to 100.`,
          mount: mountGamma
        },
        checks: [
          { type: 'num', q: R`A wave in air hits a dielectric with $\varepsilon_r = 2.25$ head on. What is $\Gamma$? Include the sign.`, answer: -0.2, abs: 0.006, unit: '',
            why: R`$\eta_1 = 120\pi$ and $\eta_2 = 120\pi/1.5 = 80\pi$. So $\Gamma = (80\pi - 120\pi)/(80\pi + 120\pi) = -40/200 = -0.2$. Negative, because the wave is entering the denser medium.` },
          { type: 'mc', q: R`A wave inside glass with $\varepsilon_r = 9$ hits the surface and heads out into air. Which line is right?`,
            options: [
              R`$\Gamma = -0.5$ and $\tau = 0.5$`,
              R`$\Gamma = +0.5$ and $\tau = 1.5$`,
              R`$\Gamma = +0.5$ and $\tau = 0.5$`,
              R`$\tau$ would be above 1, so something is wrong with the problem`
            ], answer: 1,
            why: R`Medium 1 is now the glass, so $\eta_1 = 40\pi$ and $\eta_2 = 120\pi$. That gives $\Gamma = +80/160 = +0.5$ and $\tau = 1 + \Gamma = 1.5$. The first option is the answer for the opposite direction. A $\tau$ above 1 is fine when the wave moves into a medium with a larger $\eta$.` },
          { type: 'num', q: R`Medium 1 has $\varepsilon_r = 4$ and medium 2 is air. What is $\tau$?`, answer: 1.3333, tol: 0.03, unit: '',
            why: R`$\eta_1 = 120\pi/2 = 60\pi$ and $\eta_2 = 120\pi$. $\Gamma = (120\pi - 60\pi)/(180\pi) = 1/3$, so $\tau = 1 + 1/3 = 1.33$.` }
        ],
        unlock: [
          { label: 'HW6 8.2', tab: 'waves', note: R`The first three lines: $\eta_1$, $\eta_2$, then $\Gamma$ and $\tau$.` },
          { label: 'HW6 8.4', tab: 'waves', note: R`Part (b), the reflection and transmission coefficients.` }
        ]
      },

      /* ============ 2 ============ */
      {
        id: 'normal-2',
        title: 'Write the three waves',
        minutes: 9,
        idea: R`The reflected wave is the incident wave times $\Gamma$ running backward, and the transmitted wave is the incident wave times $\tau$ with the new medium's $k$.`,
        recall: [
          R`In $\cos(\omega t - kz)$ the minus sign means travel along $+z$. A plus sign means travel along $-z$.`,
          R`$k = \omega\sqrt{\varepsilon_r}/c$, so a denser medium has a bigger $k$ and a shorter wavelength.`,
          R`Phasor and time domain: $e^{-jkz} \leftrightarrow \cos(\omega t - kz)$.`
        ],
        steps: [
          { title: 'Three waves, every time',
            body: R`<p>A head-on reflection problem always has exactly three waves. The incident wave arrives in medium 1. The reflected wave heads back the way it came, still in medium 1. The transmitted wave carries on into medium 2. Sketch this before writing any algebra and put a travel arrow on each one. Most lost points in these problems come from a wave pointed the wrong way.</p>`,
            fig: function () { return figThree('irt'); } },
          { title: 'Read the incident wave first',
            body: R`<p>Here is the example for this lesson. A wave in air hits a dielectric with $\varepsilon_r = 9$ that fills $z \ge 0$. Pull four things out of the expression: the amplitude is 10 V/m, the field points along $\hat{\mathbf{x}}$, the minus sign on $z$ means it travels along $+z$, and the two numbers are $\omega = 3\pi\times10^9$ rad/s and $k_1 = 10\pi$ rad/m. From the last lesson, $\Gamma = -0.5$ and $\tau = 0.5$.</p>`,
            tex: R`\mathbf{E}^i=\hat{\mathbf{x}}\,10\cos(3\pi\times10^9\,t-10\pi z)\ \text{V/m}`,
            fig: function () { return figThree('i', { m1: 'air:  η₁ = 377 Ω,  k₁ = 10π', m2: 'εr = 9:  η₂ = 125.7 Ω', i: 'incident:  10 V/m', b: 'z = 0' }); } },
          { title: 'Reflected wave: change two things',
            body: R`<p>Copy the incident wave and change two things. Multiply the amplitude by $\Gamma$, and flip the sign in front of $z$ so the wave runs backward. Everything else stays. It is still in air, so it keeps $k_1 = 10\pi$. The unit vector stays $\hat{\mathbf{x}}$, and the minus sign that $\Gamma$ carries is what flips the field for you.</p>`,
            tex: R`\mathbf{E}^r=\hat{\mathbf{x}}\,(-0.5)(10)\cos(3\pi\times10^9\,t+10\pi z)=-\hat{\mathbf{x}}\,5\cos(3\pi\times10^9\,t+10\pi z)\ \text{V/m}`,
            fig: function () { return figThree('ir', { m1: 'air:  η₁ = 377 Ω,  k₁ = 10π', m2: 'εr = 9:  η₂ = 125.7 Ω', i: 'incident:  10 V/m', r: 'reflected:  −5 V/m,  k₁', b: 'z = 0' }); } },
          { title: 'Transmitted wave: change two different things',
            body: R`<p>Copy the incident wave again. Multiply the amplitude by $\tau$, and swap $k_1$ for $k_2$ because the wave now lives in medium 2. The travel direction stays forward, so the minus sign stays. The frequency $\omega$ never changes at a boundary, since the source sets it. Here $k_2$ is three times $k_1$, so the wavelength shrinks from 20 cm to 6.67 cm.</p>`,
            tex: [R`k_2=k_1\sqrt{\frac{\varepsilon_{r2}}{\varepsilon_{r1}}}=10\pi\sqrt{\frac{9}{1}}=30\pi\ \text{rad/m}`, R`\mathbf{E}^t=\hat{\mathbf{x}}\,(0.5)(10)\cos(3\pi\times10^9\,t-30\pi z)=\hat{\mathbf{x}}\,5\cos(3\pi\times10^9\,t-30\pi z)\ \text{V/m}`],
            fig: function () { return figThree('irt', { m1: 'air:  η₁ = 377 Ω,  k₁ = 10π', m2: 'εr = 9:  k₂ = 30π', i: 'incident:  10 V/m', r: 'reflected:  −5 V/m,  k₁', t: 'transmitted:  5 V/m, k₂', b: 'z = 0' }); } },
          { title: 'The phasor versions',
            body: R`<p>Some problems ask for phasors instead. Drop the $\omega t$ and turn each cosine into an exponential with the same sign on the space term. A wave moving along $+z$ gets $e^{-jkz}$, and one moving along $-z$ gets $e^{+jkz}$. Nothing else changes, so the two moves for the reflected wave and the two moves for the transmitted wave work the same way.</p>`,
            tex: R`\tilde{\mathbf{E}}^i=\hat{\mathbf{x}}\,10\,e^{-j10\pi z},\qquad \tilde{\mathbf{E}}^r=-\hat{\mathbf{x}}\,5\,e^{+j10\pi z},\qquad \tilde{\mathbf{E}}^t=\hat{\mathbf{x}}\,5\,e^{-j30\pi z}` },
          { title: 'The same moves along x',
            body: R`<p>HW6 8.2 runs along $x$ with the field along $\hat{\mathbf{y}}$, so practice that layout once. Now a wave inside $\varepsilon_r = 9$ heads for air at $x = 0$, which gives $\Gamma = +0.5$ and $\tau = 1.5$. The wave number drops this time: $k_2 = 20\pi\sqrt{1/9} = 20\pi/3$. The only thing that changed from the last example is the letter in the cosine.</p>`,
            tex: [R`\mathbf{E}^i=\hat{\mathbf{y}}\,6\cos(2\pi\times10^9\,t-20\pi x)\ \text{V/m}`, R`\mathbf{E}^r=\hat{\mathbf{y}}\,3\cos(2\pi\times10^9\,t+20\pi x),\qquad \mathbf{E}^t=\hat{\mathbf{y}}\,9\cos\!\left(2\pi\times10^9\,t-\tfrac{20\pi}{3}x\right)\ \text{V/m}`] },
          { title: 'Answer by medium, then check the boundary',
            body: R`<p>When a problem asks for the field in each medium, medium 1 holds two waves and you write their sum. Medium 2 holds only the transmitted wave. Then do a five-second check: at the boundary the amplitudes on the left must add up to the amplitude on the right. If they do not, a sign or a coefficient is wrong.</p>`,
            tex: [R`\text{medium 1: } \mathbf{E}_1=\mathbf{E}^i+\mathbf{E}^r\qquad\quad \text{medium 2: } \mathbf{E}_2=\mathbf{E}^t`, R`10+(-5)=5\ \checkmark\qquad\qquad 6+3=9\ \checkmark`] }
        ],
        lab: {
          title: 'Watch the three waves',
          hint: R`Press Play. With medium 2 denser, the dashed reflected wave is upside down at the boundary and the transmitted wave is squeezed. Then make medium 1 the denser one and see the transmitted wave grow taller than the incident one.`,
          mount: mountWaves
        },
        checks: [
          { type: 'mc', q: R`The incident wave is $\mathbf{E}^i = \hat{\mathbf{y}}\,4\cos(\omega t - 5z)$ V/m and $\Gamma = -0.25$. Which one is the reflected wave?`,
            options: [
              R`$-\hat{\mathbf{y}}\,1\cos(\omega t - 5z)$`,
              R`$\hat{\mathbf{y}}\,1\cos(\omega t + 5z)$`,
              R`$-\hat{\mathbf{y}}\,1\cos(\omega t + 5z)$`,
              R`$-\hat{\mathbf{y}}\,1\cos(\omega t + k_2 z)$`
            ], answer: 2,
            why: R`Two changes: the amplitude becomes $(-0.25)(4) = -1$, and the sign on $z$ flips to plus. The first option forgot to turn the wave around. The second lost the minus sign from $\Gamma$. The last used $k_2$, but the reflected wave never leaves medium 1.` },
          { type: 'num', q: R`A wave in air has $k_1 = 12$ rad/m. It enters a dielectric with $\varepsilon_r = 2.25$. What is $k_2$ in rad/m?`, answer: 18, tol: 0.02, unit: 'rad/m',
            why: R`$k_2 = k_1\sqrt{\varepsilon_{r2}/\varepsilon_{r1}} = 12\sqrt{2.25} = 12(1.5) = 18$ rad/m. Bigger $k$, shorter wavelength, slower wave.` },
          { type: 'mc', q: R`Which of these is the same for the incident wave and the transmitted wave?`,
            options: [R`The wave number $k$`, R`The wavelength $\lambda$`, R`The angular frequency $\omega$`, R`The amplitude`], answer: 2,
            why: R`The source sets the frequency and a boundary cannot change it. The wave number and wavelength both change with $\sqrt{\varepsilon_r}$, and the amplitude is multiplied by $\tau$.` }
        ],
        unlock: [
          { label: 'HW6 8.2', tab: 'waves', note: R`Part (a), the three electric fields and the total in each medium. It runs along $x$, like the second example.` },
          { label: 'HW6 8.4', tab: 'waves', note: R`Part (c), the reflected and transmitted phasors and the total in $z \le 0$.` }
        ]
      },

      /* ============ 3 ============ */
      {
        id: 'normal-3',
        title: 'Give each wave its own H',
        minutes: 9,
        idea: R`Run $\mathbf{H} = \frac{1}{\eta}\,\hat{\mathbf{k}}\times\mathbf{E}$ once per wave, each time with that wave's own travel direction and its own medium's $\eta$.`,
        recall: [
          R`$E$, $H$ and the travel direction are all at right angles to each other.`,
          R`From the last lesson: $\mathbf{E}^i = \hat{\mathbf{x}}\,10\cos(\omega t - 10\pi z)$, $\mathbf{E}^r = -\hat{\mathbf{x}}\,5\cos(\omega t + 10\pi z)$, $\mathbf{E}^t = \hat{\mathbf{x}}\,5\cos(\omega t - 30\pi z)$, with $\eta_1 = 377\ \Omega$ and $\eta_2 = 125.7\ \Omega$.`
        ],
        steps: [
          { title: 'One rule gives the size and the direction',
            body: R`<p>For any single plane wave, the magnetic field is the travel direction crossed with $E$, divided by the impedance of the medium the wave is in. The division gives the size: $H$ amplitude equals $E$ amplitude over $\eta$. The cross product gives the direction. You will run this rule three separate times, once for each wave.</p>`,
            tex: R`\mathbf{H}=\frac{1}{\eta}\,\hat{\mathbf{k}}\times\mathbf{E}` },
          { title: 'The cross-product cycle',
            body: R`<p>You only ever need unit vectors crossed with unit vectors. Write $x \to y \to z \to x$ in a loop. Crossing two neighbors in the direction of the arrows gives the third one with a plus sign. Going against the arrows gives a minus sign. If a vector has a minus sign of its own, pull it out front first and then use the loop.</p>`,
            tex: R`(-\hat{\mathbf{z}})\times(-\hat{\mathbf{x}})=(+1)\,\hat{\mathbf{z}}\times\hat{\mathbf{x}}=+\hat{\mathbf{y}}`,
            fig: figCycle },
          { title: 'Incident H',
            body: R`<p>The incident wave travels along $+\hat{\mathbf{z}}$ and its $E$ is along $\hat{\mathbf{x}}$. The loop gives $\hat{\mathbf{z}}\times\hat{\mathbf{x}} = +\hat{\mathbf{y}}$. The size is $10/377 = 26.5$ mA/m, using air's impedance because the wave is in air. Copy the cosine unchanged: in a lossless medium the $E$ and $H$ of one wave rise and fall together.</p>`,
            tex: R`\mathbf{H}^i=\frac{1}{377}\,(\hat{\mathbf{z}}\times\hat{\mathbf{x}})\,10\cos(\cdots)=\hat{\mathbf{y}}\,26.5\cos(3\pi\times10^9\,t-10\pi z)\ \text{mA/m}`,
            fig: function () { return tri(TRI_Z, 1); } },
          { title: 'Reflected H: do the cross product again',
            body: R`<p>The reflected wave travels along $-\hat{\mathbf{z}}$ and its $E$ is along $-\hat{\mathbf{x}}$. Two minus signs cancel, so $H$ points along $+\hat{\mathbf{y}}$ with size $5/377 = 13.3$ mA/m. It is still in air, so it still uses $\eta_1$. If you had copied the incident pattern and said "E flipped, so H flips too", you would have written $-\hat{\mathbf{y}}$ and been wrong. Turning the wave around changes how $H$ sits relative to $E$.</p>`,
            tex: R`\mathbf{H}^r=\frac{1}{377}\,(-\hat{\mathbf{z}})\times(-\hat{\mathbf{x}})\,5\cos(\cdots)=\hat{\mathbf{y}}\,13.3\cos(3\pi\times10^9\,t+10\pi z)\ \text{mA/m}`,
            fig: function () { return tri(TRI_Z, 2); } },
          { title: 'Transmitted H: new medium, new η',
            body: R`<p>The transmitted wave travels along $+\hat{\mathbf{z}}$ with $E$ along $\hat{\mathbf{x}}$, so $H$ is along $+\hat{\mathbf{y}}$ again. The size uses the second medium: $5/125.7 = 39.8$ mA/m. Notice that this $H$ is bigger than the incident $H$ even though the $E$ is smaller. A denser medium carries more $H$ for each volt per meter of $E$.</p>`,
            tex: R`\mathbf{H}^t=\frac{1}{125.7}\,(\hat{\mathbf{z}}\times\hat{\mathbf{x}})\,5\cos(\cdots)=\hat{\mathbf{y}}\,39.8\cos(3\pi\times10^9\,t-30\pi z)\ \text{mA/m}`,
            fig: function () { return tri(TRI_Z, 3); } },
          { title: 'Two tests that catch a wrong H',
            body: R`<p>First test: for each wave, $E$ and $H$ must lie along different axes, and $\hat{\mathbf{E}}\times\hat{\mathbf{H}}$ must point the way that wave travels. Second test: the $H$ amplitudes along the boundary must add up across it, the same way the $E$ amplitudes did. Here $26.5 + 13.3 = 39.8$ mA/m, so it closes. With the reflected $H$ written as $-\hat{\mathbf{y}}$ the sum would be $13.3$, and you would know something is off.</p>`,
            tex: [R`\hat{\mathbf{E}}\times\hat{\mathbf{H}}=\hat{\mathbf{k}}\quad\text{for each wave}`, R`H^i_0+H^r_0=H^t_0:\qquad 26.5+13.3=39.8\ \text{mA/m}\ \checkmark`] },
          { title: 'Along x, with a positive Γ',
            body: R`<p>Now the second example, the layout of HW6 8.2. Travel is along $\pm\hat{\mathbf{x}}$ and $E$ is along $\hat{\mathbf{y}}$, in $\varepsilon_r = 9$ heading into air. Incident: $\hat{\mathbf{x}}\times\hat{\mathbf{y}} = +\hat{\mathbf{z}}$, size $6/125.7 = 47.7$ mA/m. Reflected: $E$ is still along $+\hat{\mathbf{y}}$ because $\Gamma$ is positive, but travel is along $-\hat{\mathbf{x}}$, so $H$ lands on $-\hat{\mathbf{z}}$ with size $3/125.7 = 23.9$ mA/m. Transmitted: $+\hat{\mathbf{z}}$, size $9/377 = 23.9$ mA/m.</p>`,
            tex: [R`\mathbf{H}^i=\hat{\mathbf{z}}\,47.7\cos(\omega t-20\pi x),\qquad \mathbf{H}^r=-\hat{\mathbf{z}}\,23.9\cos(\omega t+20\pi x)\ \text{mA/m}`, R`\mathbf{H}^t=\hat{\mathbf{z}}\,23.9\cos\!\left(\omega t-\tfrac{20\pi}{3}x\right)\ \text{mA/m},\qquad 47.7-23.9=23.9\ \checkmark`],
            fig: function () { return tri(TRI_X, 3); } },
          { title: 'The slip to watch for',
            body: R`<p>A common slip, as in HW6 8.2, is writing the reflected $H$ along $\hat{\mathbf{y}}$, which is the axis $E$ was already on. That can never happen, and the first test above catches it in a few seconds. The fix is a habit: for every wave, write its travel direction, write its $E$ direction, and do the cross product fresh. Do not reuse the direction you found for a different wave.</p>` }
        ],
        lab: {
          title: 'Cross-product trainer',
          hint: R`Pick a travel direction and an $E$ direction and predict $H$ before you look. Try the reflected wave from this lesson: travel $-\hat{\mathbf{z}}$ with $E$ along $-\hat{\mathbf{x}}$.`,
          mount: mountCross
        },
        checks: [
          { type: 'mc', q: R`A wave travels along $-\hat{\mathbf{z}}$ and its $E$ points along $+\hat{\mathbf{y}}$. Which way does $H$ point?`,
            options: [R`$+\hat{\mathbf{x}}$`, R`$-\hat{\mathbf{x}}$`, R`$+\hat{\mathbf{y}}$`, R`$-\hat{\mathbf{z}}$`], answer: 0,
            why: R`$(-\hat{\mathbf{z}})\times\hat{\mathbf{y}} = -(\hat{\mathbf{z}}\times\hat{\mathbf{y}}) = -(-\hat{\mathbf{x}}) = +\hat{\mathbf{x}}$. Check: $\hat{\mathbf{y}}\times\hat{\mathbf{x}} = -\hat{\mathbf{z}}$, which is the travel direction. $H$ along $\hat{\mathbf{y}}$ is impossible because $E$ is already there.` },
          { type: 'num', q: R`A wave in a dielectric with $\varepsilon_r = 4$ has an $E$ amplitude of 12 V/m. What is its $H$ amplitude in mA/m?`, answer: 63.66, tol: 0.02, unit: 'mA/m',
            why: R`$\eta = 377/\sqrt4 = 188.5\ \Omega$, so $H = 12/188.5 = 0.0637$ A/m $= 63.7$ mA/m. Dividing by 377 (air's value) gives 31.8, which is the common wrong answer.` },
          { type: 'mc', q: R`A reflected wave travels along $-\hat{\mathbf{x}}$ and its field is $\mathbf{E}^r = -\hat{\mathbf{y}}\,2\cos(\omega t + kx)$ V/m. Its magnetic field points along:`,
            options: [R`$-\hat{\mathbf{y}}$`, R`$-\hat{\mathbf{z}}$`, R`$+\hat{\mathbf{z}}$`, R`$+\hat{\mathbf{x}}$`], answer: 2,
            why: R`$(-\hat{\mathbf{x}})\times(-\hat{\mathbf{y}}) = +(\hat{\mathbf{x}}\times\hat{\mathbf{y}}) = +\hat{\mathbf{z}}$. The first option puts $H$ on the same axis as $E$, which is a common slip. The last puts $H$ along the travel direction, which is also impossible.` }
        ],
        unlock: [
          { label: 'HW6 8.2', tab: 'waves', note: R`The rest of part (a): all three magnetic fields. Use both tests on your reflected $H$.` }
        ]
      },

      /* ============ 4 ============ */
      {
        id: 'normal-4',
        title: 'Count the power',
        minutes: 8,
        idea: R`Each wave carries $|E_0|^2/(2\eta)$ watts per square meter, a fraction $|\Gamma|^2$ bounces back, and $1-|\Gamma|^2$ goes through.`,
        recall: [
          R`On a line, the reflected power fraction is $|\Gamma|^2$.`,
          R`The running example: air into $\varepsilon_r = 9$, amplitudes 10, 5 and 5 V/m, with $\eta_1 = 377\ \Omega$ and $\eta_2 = 125.7\ \Omega$.`
        ],
        steps: [
          { title: 'Power density of one wave',
            body: R`<p>The average power a plane wave carries through each square meter is its $E$ amplitude squared over twice the impedance of its medium. It comes from one half of $E_0$ times $H_0$, with $H_0 = E_0/\eta$. It has the same shape as $V^2/(2Z_0)$ on a line. The units are W/m², and it points along the direction the wave travels.</p>`,
            tex: R`S_{av}=\frac{1}{2}E_0H_0=\frac{|E_0|^2}{2\eta}\quad\text{W/m}^2` },
          { title: 'Do it for all three waves',
            body: R`<p>Each wave uses its own amplitude and the impedance of the medium it is in. The incident and reflected waves are in air, so they use 377. The transmitted wave is in the dielectric, so it uses 125.7. The incident and transmitted power point along $+\hat{\mathbf{z}}$ and the reflected power points along $-\hat{\mathbf{z}}$.</p>`,
            tex: [R`S^i=\frac{10^2}{2(377)}=132.6\ \text{mW/m}^2,\qquad S^r=\frac{5^2}{2(377)}=33.16\ \text{mW/m}^2`, R`S^t=\frac{5^2}{2(125.7)}=99.47\ \text{mW/m}^2`] },
          { title: 'The two fractions',
            body: R`<p>Divide by the incident power and the amplitudes drop out. The reflected fraction is $|\Gamma|^2$, the same as on a line. Whatever does not bounce back has to go through, so the transmitted fraction is one minus that. Here a quarter of the power reflects and three quarters gets in. The three numbers from the last step agree: $33.16 + 99.47 = 132.6$.</p>`,
            tex: R`\frac{S^r}{S^i}=|\Gamma|^2=0.25,\qquad \frac{S^t}{S^i}=1-|\Gamma|^2=0.75` },
          { title: 'Why τ squared is the wrong fraction',
            body: R`<p>It is tempting to say the transmitted fraction is $\tau^2$. Here that gives 0.25, and the right answer is 0.75. The transmitted wave sits in a medium with a different impedance, and the impedance is in the power formula. The true relation has an extra factor $\eta_1/\eta_2$. Going the other way, out of the dielectric, $\tau^2 = 2.25$, which cannot be a fraction at all. Use $1-|\Gamma|^2$ and you never have to think about it.</p>`,
            tex: R`\frac{S^t}{S^i}=\tau^2\,\frac{\eta_1}{\eta_2}=(0.25)(3)=0.75\qquad\text{and the other way:}\quad (2.25)\left(\tfrac13\right)=0.75` },
          { title: 'A circular wave is two linear waves',
            body: R`<p>HW6 8.4 sends in a circularly polarized wave. Its phasor has two equal components a quarter cycle apart. For travel along $+z$, $\hat{\mathbf{x}} - j\hat{\mathbf{y}}$ is right-hand and $\hat{\mathbf{x}} + j\hat{\mathbf{y}}$ is left-hand. Head on, the boundary treats both components the same, so you multiply the whole vector by $\Gamma$ or $\tau$ as before. Example with $a = 4$ V/m, air into $\varepsilon_r = 9$: the power still splits 25 % and 75 %.</p>`,
            tex: [R`\tilde{\mathbf{E}}^i=4(\hat{\mathbf{x}}-j\hat{\mathbf{y}})\,e^{-jk_1z}`, R`\tilde{\mathbf{E}}^r=-2(\hat{\mathbf{x}}-j\hat{\mathbf{y}})\,e^{+jk_1z},\qquad \tilde{\mathbf{E}}^t=2(\hat{\mathbf{x}}-j\hat{\mathbf{y}})\,e^{-j3k_1z}`] },
          { title: 'The word "modulus"',
            body: R`<p>A problem may say a circular wave has "an electric field modulus of 6 V/m". That can be read two ways. One reading is that each component has amplitude $a = 6$. The other is that the length of the whole vector is 6, so $a\sqrt2 = 6$ and $a = 4.24$. On an exam, write one line saying which reading you are using and keep $a$ as a letter for as long as you can. $\Gamma$, $\tau$ and the two percentages do not depend on it.</p>`,
            tex: R`a=6\ \text{V/m}\quad\text{or}\quad a\sqrt2=6\ \Rightarrow\ a=4.24\ \text{V/m}` },
          { title: 'Close the problem',
            body: R`<p>The power part is usually the last part, and it is the one you have tended to leave unfinished. Write a number with units for every wave, or a percentage for each fraction. Then run the three sums that check the whole problem: $E$ amplitudes across the boundary, $H$ amplitudes across the boundary, and incident power equal to reflected plus transmitted.</p>`,
            tex: R`10-5=5\ \checkmark\qquad 26.5+13.3=39.8\ \checkmark\qquad 132.6=33.16+99.47\ \checkmark` }
        ],
        checks: [
          { type: 'num', q: R`A boundary has $\Gamma = -0.2$. What percentage of the incident power is reflected?`, answer: 4, tol: 0.03, unit: '%',
            why: R`$|\Gamma|^2 = (0.2)^2 = 0.04$, which is 4 %. The sign of $\Gamma$ does not matter for power. The other 96 % is transmitted.` },
          { type: 'mc', q: R`A wave leaves $\varepsilon_r = 9$ for air, so $\Gamma = +0.5$ and $\tau = 1.5$. What fraction of the incident power is transmitted?`,
            options: [R`$2.25$`, R`$1.5$`, R`$0.75$`, R`$0.5$`], answer: 2,
            why: R`$1 - |\Gamma|^2 = 1 - 0.25 = 0.75$. The first option is $\tau^2$, which forgets that air has a different impedance. With the factor in place, $\tau^2\,\eta_1/\eta_2 = 2.25/3 = 0.75$.` },
          { type: 'num', q: R`A wave in air has an $E$ amplitude of 20 V/m. What is its average power density in W/m²?`, answer: 0.5305, tol: 0.02, unit: 'W/m²',
            why: R`$S_{av} = |E_0|^2/(2\eta_0) = 400/(2\times377) = 0.531$ W/m². Forgetting the 2 gives 1.06.` }
        ],
        unlock: [
          { label: 'HW6 8.2', tab: 'waves', note: R`Part (b), the three power densities. You can now do the whole problem.` },
          { label: 'HW6 8.4', tab: 'waves', note: R`Parts (a) and (d): the incident circular phasor and the two power percentages. That finishes 8.4.` }
        ]
      },

      /* ============ 5 ============ */
      {
        id: 'normal-5',
        title: 'A slab is a piece of line',
        minutes: 9,
        idea: R`A layer of thickness $d$ between two media acts like a line section, and a quarter-wave layer with $\eta_2 = \sqrt{\eta_1\eta_3}$ removes the reflection.`,
        recall: [
          R`Input impedance of a line: $Z_{in} = Z_0\,\dfrac{Z_L + jZ_0\tan\beta l}{Z_0 + jZ_L\tan\beta l}$.`,
          R`Quarter-wave transformer: a $\lambda/4$ section turns $Z_L$ into $Z_0^2/Z_L$.`,
          R`Wavelength inside a dielectric: $\lambda = c/(f\sqrt{\varepsilon_r})$.`
        ],
        steps: [
          { title: 'Translate the picture',
            body: R`<p>Now there are three media in a row: medium 1 where the wave starts, a slab of medium 2 with thickness $d$, and medium 3 behind it. This is a line problem you have already done. The slab is a line section with characteristic impedance $\eta_2$ and length $d$. Medium 3 is its load. Medium 1 is the feed line. There is nothing new here except the letters.</p>`,
            tex: R`Z_0\to\eta_2,\qquad Z_L\to\eta_3,\qquad l\to d,\qquad \beta\to\beta_2`,
            fig: figSlab },
          { title: 'Electrical length of the slab',
            body: R`<p>The formula needs $\beta_2 d$, and $\beta_2$ uses the wavelength inside the slab, which is shorter than in air. Example: a slab with $\varepsilon_{r2} = 4$ at 10 GHz has $\lambda_2 = 15$ mm. If it is 1.875 mm thick, that is one eighth of a wavelength, so $\beta_2 d = 45^\circ$. Keep your calculator in one angle mode from here on.</p>`,
            tex: R`\lambda_2=\frac{c}{f\sqrt{\varepsilon_{r2}}}=\frac{3\times10^8}{(10^{10})(2)}=15\ \text{mm},\qquad \beta_2d=\frac{2\pi}{\lambda_2}\,d=\frac{2\pi}{8}=45^\circ` },
          { title: 'Input impedance at the front face',
            body: R`<p>$Z_{in}$ is what the wave in medium 1 sees when it looks into the slab with medium 3 behind it. Put that slab in front of $\varepsilon_{r3} = 9$, with air in front. Then $\eta_2 = 188.5\ \Omega$, $\eta_3 = 125.7\ \Omega$ and $\tan45^\circ = 1$. The result is a complex number, which is normal for a thickness that is not special.</p>`,
            tex: [R`Z_{in}=\eta_2\,\frac{\eta_3+j\eta_2\tan(\beta_2d)}{\eta_2+j\eta_3\tan(\beta_2d)}`, R`Z_{in}=188.5\,\frac{125.7+j188.5}{188.5+j125.7}=174.0+j72.5\ \Omega`] },
          { title: 'Reflection at the front face',
            body: R`<p>Now treat $Z_{in}$ as the load on medium 1 and use the usual formula. The size of $\Gamma$ is 0.388, so 15.0 % of the power reflects. For comparison, with no slab at all, air straight into $\varepsilon_r = 9$ reflects 25 %. This slab helps a little. The next steps find the slab that removes the reflection completely.</p>`,
            tex: R`\Gamma=\frac{Z_{in}-\eta_1}{Z_{in}+\eta_1}=\frac{(174.0+j72.5)-377}{(174.0+j72.5)+377}=-0.345+j0.177,\qquad |\Gamma|^2=0.150` },
          { title: 'The quarter-wave slab',
            body: R`<p>Make the slab exactly a quarter of its own wavelength thick. Then $\beta_2 d = 90^\circ$ and the tangent blows up, so only the tangent terms in the formula matter and they cancel each other. What is left is short: $Z_{in} = \eta_2^2/\eta_3$. This is the quarter-wave transformer from the Smith chart unit with new letters.</p>`,
            tex: R`d=\frac{\lambda_2}{4}\ \ \Rightarrow\ \ Z_{in}=\eta_2\,\frac{j\eta_2\tan(\beta_2d)}{j\eta_3\tan(\beta_2d)}=\frac{\eta_2^2}{\eta_3}` },
          { title: 'Choose the slab so nothing reflects',
            body: R`<p>No reflection means $\Gamma = 0$, which means $Z_{in} = \eta_1$. Set $\eta_2^2/\eta_3 = \eta_1$ and the slab impedance has to be the geometric mean of its two neighbors. In terms of permittivity the rule is $\varepsilon_{r2} = \sqrt{\varepsilon_{r1}\varepsilon_{r3}}$. For air in front of $\varepsilon_r = 9$ the slab needs $\varepsilon_{r2} = 3$, which gives $\eta_2 = 217.7\ \Omega$.</p>`,
            tex: [R`\frac{\eta_2^2}{\eta_3}=\eta_1\ \ \Rightarrow\ \ \eta_2=\sqrt{\eta_1\eta_3}\ \ \Leftrightarrow\ \ \varepsilon_{r2}=\sqrt{\varepsilon_{r1}\,\varepsilon_{r3}}`, R`\varepsilon_{r2}=\sqrt{(1)(9)}=3,\qquad \eta_2=\frac{377}{\sqrt3}=217.7\ \Omega`] },
          { title: 'Find the thickness',
            body: R`<p>The thickness is a quarter of the wavelength inside the slab, so it depends on the frequency and on $\varepsilon_{r2}$. At 10 GHz with $\varepsilon_{r2} = 3$ the wavelength in the slab is 17.32 mm and the slab is 4.33 mm thick. The tangent also blows up at $270^\circ$, $450^\circ$ and so on, so any odd number of quarter wavelengths works. That is where the $(2n+1)$ in the general answer comes from.</p>`,
            tex: R`d=(2n+1)\frac{\lambda_2}{4}=\frac{(2n+1)\,c}{4f\sqrt{\varepsilon_{r2}}},\qquad n=0:\ \ d=\frac{3\times10^8}{4(10^{10})\sqrt3}=4.33\ \text{mm}` },
          { title: 'Plug it back in',
            body: R`<p>A symbol answer is easy to get slightly wrong, so test it with the numbers. $Z_{in} = 217.7^2/125.7 = 377\ \Omega$, which equals $\eta_1$, so $\Gamma = 0$. One more fact that exams like: at a half-wavelength thickness the tangent is zero and $Z_{in} = \eta_3$, as if the slab were not there. So a quarter-wave layer used at double its design frequency does nothing, and the bare 25 % reflection comes back.</p>`,
            tex: R`Z_{in}=\frac{(217.7)^2}{125.7}=377\ \Omega=\eta_1\ \checkmark\qquad\quad d=\frac{\lambda_2}{2}\ \Rightarrow\ Z_{in}=\eta_3` }
        ],
        lab: {
          title: 'Slide the slab thickness',
          hint: R`The lab opens with air, a slab with $\varepsilon_r = 3$, then $\varepsilon_r = 9$. Drag the thickness to 0.25 and watch $|\Gamma|$ touch zero. Then change the slab to $\varepsilon_r = 4$ and see that a quarter wave no longer reaches zero.`,
          mount: mountSlab
        },
        checks: [
          { type: 'num', q: R`Medium 1 is air and medium 3 has $\varepsilon_r = 16$. What $\varepsilon_r$ must a quarter-wave slab between them have so that nothing reflects?`, answer: 4, tol: 0.02, unit: '',
            why: R`$\varepsilon_{r2} = \sqrt{\varepsilon_{r1}\varepsilon_{r3}} = \sqrt{(1)(16)} = 4$. The common slip is to take the average, 8.5, or to forget the square root and write 16.` },
          { type: 'num', q: R`A matching slab has $\varepsilon_r = 4$ and has to work at 5 GHz. What is the thinnest it can be, in mm?`, answer: 7.5, tol: 0.02, unit: 'mm',
            why: R`$\lambda_2 = c/(f\sqrt{\varepsilon_{r2}}) = 3\times10^8/((5\times10^9)(2)) = 30$ mm. A quarter of that is 7.5 mm. Using the wavelength in air (60 mm) gives 15 mm, which is the usual wrong answer.` },
          { type: 'mc', q: R`A slab with $\eta_2 = 200\ \Omega$ is a quarter wavelength thick and sits in front of a medium with $\eta_3 = 100\ \Omega$. What is $Z_{in}$ at its front face?`,
            options: [R`$50\ \Omega$`, R`$100\ \Omega$`, R`$141\ \Omega$`, R`$400\ \Omega$`], answer: 3,
            why: R`$Z_{in} = \eta_2^2/\eta_3 = 200^2/100 = 400\ \Omega$. The slab impedance is the one that gets squared. $50\ \Omega$ comes from squaring the wrong one, and $141\ \Omega$ is $\sqrt{\eta_2\eta_3}$, a mix-up with the matching rule $\eta_2=\sqrt{\eta_1\eta_3}$.` },
          { type: 'mc', q: R`A slab is designed as a quarter-wave matching layer at 10 GHz. What does it do at 20 GHz?`,
            options: [
              R`It still removes the reflection`,
              R`It is now a half-wave slab, so $Z_{in} = \eta_3$ and the reflection is the same as with no slab`,
              R`It reflects everything`,
              R`It matches twice as well`
            ], answer: 1,
            why: R`Doubling the frequency halves the wavelength, so the same thickness is now $\lambda_2/2$ and $\beta_2 d = 180^\circ$. The tangent is zero, $Z_{in} = \eta_3$, and medium 1 sees medium 3 as if the slab were missing.` }
        ],
        unlock: [
          { label: 'HW7 8.9', tab: 'waves', note: R`All of it. Write $Z_{in} = \eta_1$, use the quarter-wave result, then turn the impedances into $\varepsilon_{r1}$, $\varepsilon_{r3}$ and $f$.` }
        ]
      }
    ]
  });
})();
