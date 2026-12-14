// units/link.js : Antenna links (HW8 9.25, 9.27, 9.29, 9.30). Numbers from checks/link_check.py.
(function () {
  const R = String.raw;

  /* ---------- figures ---------- */
  const T = (x, y, s, o) => '<text x="' + x + '" y="' + y + '" font-size="' + ((o && o.size) || 13) + '" fill="' + ((o && o.fill) || 'var(--ink)') + '" text-anchor="' + ((o && o.anchor) || 'middle') + '"' + ((o && o.bold) ? ' font-weight="600"' : '') + '>' + s + '</text>';
  const arrowDefs = '<defs>' +
    '<marker id="lk-ar-k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--accent)"/></marker>' +
    '<marker id="lk-ar-e" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--e)"/></marker>' +
    '<marker id="lk-ar-m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--muted)"/></marker>' +
    '<marker id="lk-ar-i" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--ink)"/></marker>' +
    '</defs>';

  // three antennas; show = how many columns to reveal (1..3)
  function figThree(show) {
    let s = '<svg viewBox="0 0 520 200" role="img" aria-label="Three antennas side by side: a short dipole, a half-wave dipole, and a quarter-wave monopole standing on a ground plane">';
    // short dipole
    s += '<line x1="90" y1="72" x2="90" y2="86" stroke="var(--e)" stroke-width="4"/><line x1="90" y1="92" x2="90" y2="106" stroke="var(--e)" stroke-width="4"/>';
    s += '<line x1="60" y1="87" x2="88" y2="87" stroke="var(--ink)" stroke-width="1.5"/><line x1="60" y1="91" x2="88" y2="91" stroke="var(--ink)" stroke-width="1.5"/>';
    s += T(90, 30, 'Short dipole', { bold: 1 }) + T(90, 48, 'l much smaller than λ', { size: 12, fill: 'var(--muted)' });
    s += T(90, 150, 'R_rad = 80π²(l/λ)² Ω') + T(90, 170, 'D = 1.5') + T(90, 188, '1.76 dB', { size: 12, fill: 'var(--muted)' });
    if (show >= 2) {
      s += '<line x1="260" y1="58" x2="260" y2="86" stroke="var(--e)" stroke-width="4"/><line x1="260" y1="92" x2="260" y2="120" stroke="var(--e)" stroke-width="4"/>';
      s += '<line x1="230" y1="87" x2="258" y2="87" stroke="var(--ink)" stroke-width="1.5"/><line x1="230" y1="91" x2="258" y2="91" stroke="var(--ink)" stroke-width="1.5"/>';
      s += '<line x1="278" y1="58" x2="278" y2="120" stroke="var(--muted)" stroke-width="1" marker-start="url(#lk-ar-m)" marker-end="url(#lk-ar-m)"/>' + T(296, 93, 'λ/2', { size: 12, fill: 'var(--muted)' });
      s += T(260, 30, 'Half-wave dipole', { bold: 1 }) + T(260, 48, 'total length λ/2', { size: 12, fill: 'var(--muted)' });
      s += T(260, 150, 'R_rad ≈ 73 Ω') + T(260, 170, 'D = 1.64') + T(260, 188, '2.15 dB', { size: 12, fill: 'var(--muted)' });
    }
    if (show >= 3) {
      s += '<line x1="430" y1="74" x2="430" y2="118" stroke="var(--e)" stroke-width="4"/>';
      s += '<line x1="380" y1="121" x2="480" y2="121" stroke="var(--ink)" stroke-width="2.5"/>';
      for (let i = 0; i < 9; i++) s += '<line x1="' + (386 + i * 11) + '" y1="122" x2="' + (380 + i * 11) + '" y2="130" stroke="var(--muted)" stroke-width="1"/>';
      s += '<line x1="448" y1="74" x2="448" y2="118" stroke="var(--muted)" stroke-width="1" marker-start="url(#lk-ar-m)" marker-end="url(#lk-ar-m)"/>' + T(466, 100, 'λ/4', { size: 12, fill: 'var(--muted)' });
      s += T(430, 30, 'Quarter-wave monopole', { bold: 1 }) + T(430, 48, 'half a dipole over ground', { size: 12, fill: 'var(--muted)' });
      s += T(430, 150, 'R_rad ≈ 36.5 Ω') + T(430, 170, 'D = 3.28') + T(430, 188, '5.2 dB', { size: 12, fill: 'var(--muted)' });
    }
    return s + arrowDefs + '</svg>';
  }

  // sphere picture; lobe = show the gain lobe
  function figSphere(lobe) {
    let s = '<svg viewBox="0 0 520 250" role="img" aria-label="A transmitter at the center of a sphere of radius R. The power passes through the sphere surface, and a one square meter patch at the receiver catches a small share' + (lobe ? '. A lobe shows the antenna sending more power toward the receiver' : '') + '">' + arrowDefs;
    s += '<circle cx="200" cy="125" r="105" fill="none" stroke="var(--rule)" stroke-width="2"/>';
    s += '<ellipse cx="200" cy="125" rx="105" ry="30" fill="none" stroke="var(--rule)" stroke-width="1.2" stroke-dasharray="5 5"/>';
    if (lobe) s += '<ellipse cx="262" cy="125" rx="62" ry="24" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/><ellipse cx="138" cy="125" rx="62" ry="24" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>';
    else s += '<circle cx="200" cy="125" r="34" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>';
    s += '<line x1="200" y1="112" x2="200" y2="138" stroke="var(--e)" stroke-width="4"/>';
    s += '<line x1="204" y1="125" x2="302" y2="125" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#lk-ar-i)"/>' + T(252, 117, 'R');
    s += '<rect x="298" y="110" width="14" height="30" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="2"/>';
    s += '<line x1="318" y1="125" x2="352" y2="125" stroke="var(--muted)" stroke-width="1"/>';
    s += T(358, 112, 'a 1 m² patch at the', { anchor: 'start', size: 12.5 }) + T(358, 129, 'receiver catches S watts', { anchor: 'start', size: 12.5 });
    s += T(200, 14, 'sphere area = 4πR²', { fill: 'var(--muted)' });
    s += T(200, 247, lobe ? 'gain G_t: the lobe puts G_t times more power toward the receiver' : 'isotropic source: P_t spread evenly over the sphere', { size: 12.5, fill: 'var(--muted)' });
    return s + '</svg>';
  }

  // wave arriving at a receiving wire with its catching area
  function figCatch() {
    let s = '<svg viewBox="0 0 520 220" role="img" aria-label="Wavefronts carrying S watts per square meter arrive at a thin receiving wire. A dashed rectangle much wider than the wire marks the effective area A_e. The power inside that rectangle goes to the receiver">' + arrowDefs;
    for (let i = 0; i < 6; i++) s += '<line x1="' + (40 + i * 34) + '" y1="30" x2="' + (40 + i * 34) + '" y2="190" stroke="var(--rule)" stroke-width="2"/>';
    s += '<line x1="60" y1="110" x2="150" y2="110" stroke="var(--accent)" stroke-width="2.5" marker-end="url(#lk-ar-k)"/>';
    s += T(108, 22, 'passing wave: S in W/m²', { fill: 'var(--muted)', size: 12.5 });
    s += '<rect x="262" y="48" width="116" height="124" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="2" stroke-dasharray="7 5"/>';
    s += '<line x1="320" y1="72" x2="320" y2="106" stroke="var(--e)" stroke-width="4"/><line x1="320" y1="114" x2="320" y2="148" stroke="var(--e)" stroke-width="4"/>';
    s += T(320, 40, 'effective area A_e', { fill: 'var(--warn)', bold: 1 });
    s += T(320, 192, 'the wire itself is thin', { size: 12, fill: 'var(--muted)' });
    s += '<line x1="324" y1="110" x2="420" y2="110" stroke="var(--ink)" stroke-width="1.5" marker-end="url(#lk-ar-i)"/>';
    s += T(470, 104, 'P_rec', { bold: 1 }) + T(470, 122, '= S · A_e', {});
    return s + '</svg>';
  }

  // the whole link, labels
  function figLink() {
    let s = '<svg viewBox="0 0 520 170" role="img" aria-label="A transmitting antenna on the left with power P_t and gain G_t, a receiving antenna on the right with gain G_r, separated by distance R, with wavelength lambda set by the frequency">' + arrowDefs;
    s += '<line x1="80" y1="50" x2="80" y2="76" stroke="var(--e)" stroke-width="4"/><line x1="80" y1="84" x2="80" y2="110" stroke="var(--e)" stroke-width="4"/>';
    s += '<line x1="440" y1="50" x2="440" y2="76" stroke="var(--e)" stroke-width="4"/><line x1="440" y1="84" x2="440" y2="110" stroke="var(--e)" stroke-width="4"/>';
    for (let i = 0; i < 5; i++) s += '<path d="M' + (110 + i * 28) + ' ' + (58 - i * 5) + ' Q' + (124 + i * 30) + ' 80 ' + (110 + i * 28) + ' ' + (102 + i * 5) + '" fill="none" stroke="var(--rule)" stroke-width="2"/>';
    s += '<line x1="96" y1="80" x2="424" y2="80" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 5" marker-end="url(#lk-ar-k)"/>';
    s += '<line x1="80" y1="138" x2="440" y2="138" stroke="var(--muted)" stroke-width="1" marker-start="url(#lk-ar-m)" marker-end="url(#lk-ar-m)"/>' + T(260, 156, 'R, in meters');
    s += T(80, 22, 'transmit', { bold: 1 }) + T(80, 38, 'P_t (W), G_t', { size: 12.5 });
    s += T(440, 22, 'receive', { bold: 1 }) + T(440, 38, 'G_r → P_rec', { size: 12.5 });
    s += T(300, 68, 'λ = c / f', { fill: 'var(--muted)', size: 12.5 });
    return s + '</svg>';
  }

  // two rays over ground
  function figTwoRay() {
    let s = '<svg viewBox="0 0 520 200" role="img" aria-label="Two towers with antennas on top. A direct ray goes straight across. A second ray goes down to the ground midway, reflects, and comes up to the receiver along a slightly longer path">' + arrowDefs;
    s += '<line x1="20" y1="170" x2="500" y2="170" stroke="var(--ink)" stroke-width="2.5"/>';
    s += '<line x1="70" y1="170" x2="70" y2="60" stroke="var(--muted)" stroke-width="5"/><line x1="450" y1="170" x2="450" y2="60" stroke="var(--muted)" stroke-width="5"/>';
    s += '<line x1="70" y1="44" x2="70" y2="62" stroke="var(--e)" stroke-width="4"/><line x1="450" y1="44" x2="450" y2="62" stroke="var(--e)" stroke-width="4"/>';
    s += '<line x1="78" y1="54" x2="440" y2="54" stroke="var(--accent)" stroke-width="2.5" marker-end="url(#lk-ar-k)"/>';
    s += '<polyline points="78,58 260,168 440,60" fill="none" stroke="var(--e)" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#lk-ar-e)"/>';
    s += T(260, 44, 'direct ray, length R₁', { fill: 'var(--accent)' });
    s += T(260, 98, 'reflected ray, R₂ = R₁ + ΔR', { fill: 'var(--e)', size: 12.5 });
    s += T(260, 190, 'ground scales it by ρ and may flip its sign', { size: 12.5, fill: 'var(--muted)' });
    return s + '</svg>';
  }

  // phasor addition: direct = 1 along +x; reflected 0.6 at -60 deg (no flip) and at -240 deg (flip)
  function figPhasor() {
    const ox = 150, oy = 120, sc = 130;
    const tipD = [ox + sc, oy];
    const nf = [tipD[0] + 0.3 * sc, oy + 0.5196 * sc];   // 0.6 at -60 deg
    const fl = [tipD[0] - 0.3 * sc, oy - 0.5196 * sc];   // 0.6 at -240 deg
    let s = '<svg viewBox="0 0 520 240" role="img" aria-label="Phasor addition. The direct field is an arrow of length 1. Adding the reflected field of length 0.6 at minus 60 degrees gives a long resultant of length 1.4. Adding it at minus 240 degrees gives a short resultant of length 0.87">' + arrowDefs;
    s += '<line x1="30" y1="' + oy + '" x2="400" y2="' + oy + '" stroke="var(--rule)" stroke-width="1"/><line x1="' + ox + '" y1="20" x2="' + ox + '" y2="225" stroke="var(--rule)" stroke-width="1"/>';
    s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + tipD[0] + '" y2="' + tipD[1] + '" stroke="var(--accent)" stroke-width="3" marker-end="url(#lk-ar-k)"/>';
    s += T(ox + 84, oy - 8, 'direct, 1', { fill: 'var(--accent)' });
    s += '<line x1="' + tipD[0] + '" y1="' + tipD[1] + '" x2="' + nf[0].toFixed(1) + '" y2="' + nf[1].toFixed(1) + '" stroke="var(--muted)" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#lk-ar-m)"/>';
    s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + nf[0].toFixed(1) + '" y2="' + nf[1].toFixed(1) + '" stroke="var(--muted)" stroke-width="1.5"/>';
    s += T(nf[0] + 8, nf[1] + 4, 'no flip: 0.6 at −60°', { anchor: 'start', size: 12.5, fill: 'var(--muted)' }) + T(nf[0] + 8, nf[1] + 20, 'sum 1.40, power ×1.96', { anchor: 'start', size: 12.5, fill: 'var(--muted)' });
    s += '<line x1="' + tipD[0] + '" y1="' + tipD[1] + '" x2="' + fl[0].toFixed(1) + '" y2="' + fl[1].toFixed(1) + '" stroke="var(--e)" stroke-width="3" marker-end="url(#lk-ar-e)"/>';
    s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + fl[0].toFixed(1) + '" y2="' + fl[1].toFixed(1) + '" stroke="var(--ink)" stroke-width="2.5" marker-end="url(#lk-ar-i)"/>';
    s += T(fl[0] + 14, fl[1] - 8, 'with flip: 0.6 at −240°', { anchor: 'start', size: 12.5, fill: 'var(--e)' }) + T(fl[0] + 14, fl[1] + 9, 'sum 0.87, power ×0.76', { anchor: 'start', size: 12.5 });
    return s + '</svg>';
  }

  /* ---------- lab: Friis sliders ---------- */
  function mountFriis(el) {
    const c = 3e8;
    function eng(v, unit) {
      if (!isFinite(v) || v === 0) return '0 ' + unit;
      const pre = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f'], [1e-18, 'a']];
      for (let i = 0; i < pre.length; i++) if (Math.abs(v) >= pre[i][0]) return (v / pre[i][0]).toPrecision(3) + ' ' + pre[i][1] + unit;
      return v.toExponential(2) + ' ' + unit;
    }
    function n3(v) { return v >= 100 ? v.toFixed(0) : v.toPrecision(3); }
    function sci(v) {
      const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
      const sup = String(e).replace(/-/g, '⁻').replace(/0/g, '⁰').replace(/1/g, '¹').replace(/2/g, '²').replace(/3/g, '³').replace(/4/g, '⁴').replace(/5/g, '⁵').replace(/6/g, '⁶').replace(/7/g, '⁷').replace(/8/g, '⁸').replace(/9/g, '⁹');
      return m.toFixed(2) + ' × 10' + sup;
    }
    el.innerHTML =
      '<div id="link-lab-fig"></div>' +
      '<div class="ctrls">' +
        '<label class="ctrl"><span>Transmit power P_t</span><output id="link-o-p"></output><input type="range" id="link-s-p" min="-1" max="3" step="0.01" value="1"></label>' +
        '<label class="ctrl"><span>Frequency f</span><output id="link-o-f"></output><input type="range" id="link-s-f" min="7" max="10" step="0.001" value="8.477"></label>' +
        '<label class="ctrl"><span>Distance R</span><output id="link-o-r"></output><input type="range" id="link-s-r" min="2" max="5" step="0.001" value="3.699"></label>' +
        '<label class="ctrl"><span>Transmit gain G_t</span><output id="link-o-gt"></output><input type="range" id="link-s-gt" min="0" max="30" step="0.05" value="2.15"></label>' +
        '<label class="ctrl"><span>Receive gain G_r</span><output id="link-o-gr"></output><input type="range" id="link-s-gr" min="0" max="30" step="0.05" value="2.15"></label>' +
      '</div>' +
      '<div class="readout">' +
        '<div><b style="text-transform:none">λ = c / f</b><span id="link-r-lam"></span></div>' +
        '<div><b style="text-transform:none">Gains as plain numbers</b><span id="link-r-g"></span></div>' +
        '<div><b style="text-transform:none">S at the receiver</b><span id="link-r-s"></span></div>' +
        '<div><b style="text-transform:none">A_e of the receiver</b><span id="link-r-ae"></span></div>' +
        '<div><b style="text-transform:none">(λ / 4πR)²</b><span id="link-r-br"></span></div>' +
        '<div><b style="text-transform:none">P_rec</b><span id="link-r-p"></span></div>' +
      '</div>' +
      '<p class="muted small" id="link-r-say" style="margin:12px 0 0"></p>';
    const $ = (id) => el.querySelector('#' + id);
    function draw() {
      const Pt = Math.pow(10, parseFloat($('link-s-p').value));
      const f = Math.pow(10, parseFloat($('link-s-f').value));
      const Rm = Math.pow(10, parseFloat($('link-s-r').value));
      const gtdb = parseFloat($('link-s-gt').value), grdb = parseFloat($('link-s-gr').value);
      const lam = c / f, Gt = Math.pow(10, gtdb / 10), Gr = Math.pow(10, grdb / 10);
      const S = Pt * Gt / (4 * Math.PI * Rm * Rm), Ae = lam * lam * Gr / (4 * Math.PI), br = Math.pow(lam / (4 * Math.PI * Rm), 2), P = S * Ae;
      $('link-o-p').textContent = eng(Pt, 'W');
      $('link-o-f').textContent = eng(f, 'Hz');
      $('link-o-r').textContent = eng(Rm, 'm');
      $('link-o-gt').textContent = gtdb.toFixed(2) + ' dBi';
      $('link-o-gr').textContent = grdb.toFixed(2) + ' dBi';
      $('link-r-lam').textContent = eng(lam, 'm');
      $('link-r-g').textContent = 'G_t = ' + n3(Gt) + ',  G_r = ' + n3(Gr);
      $('link-r-s').textContent = eng(S, 'W/m²');
      $('link-r-ae').textContent = Ae >= 0.01 ? n3(Ae) + ' m²' : n3(Ae * 1e4) + ' cm²';
      $('link-r-br').textContent = sci(br);
      const dbmT = 10 * Math.log10(Pt / 1e-3), dbmR = 10 * Math.log10(P / 1e-3);
      $('link-r-p').textContent = eng(P, 'W') + '  (' + dbmR.toFixed(1) + ' dBm)';
      $('link-r-say').textContent = 'Out of every watt sent, ' + eng(P / Pt, 'W') + ' arrives. That is ' + (dbmT - dbmR).toFixed(1) + ' dB down. Double R and it drops another 6 dB.';
      // power ladder, -150 dBm .. +70 dBm
      const lo = -150, hi = 70, x0 = 24, x1 = 376, X = (d) => x0 + (Math.max(lo, Math.min(hi, d)) - lo) / (hi - lo) * (x1 - x0);
      let s = '<svg viewBox="0 0 400 118" style="max-width:560px;margin:0 auto" role="img" aria-label="Sent power and received power marked on one logarithmic power scale from one attowatt to one kilowatt">';
      s += '<line x1="' + x0 + '" y1="80" x2="' + x1 + '" y2="80" stroke="var(--ink)" stroke-width="1.5"/>';
      const marks = [[-150, ''], [-120, '1 fW'], [-90, ''], [-60, '1 nW'], [-30, ''], [0, '1 mW'], [30, ''], [60, '1 kW']];
      marks.forEach(function (m) { const x = X(m[0]); s += '<line x1="' + x.toFixed(1) + '" y1="' + (m[1] ? 74 : 77) + '" x2="' + x.toFixed(1) + '" y2="' + (m[1] ? 86 : 83) + '" stroke="var(--ink)" stroke-width="1.5"/>'; if (m[1]) s += '<text x="' + x.toFixed(1) + '" y="103" font-size="12.5" fill="var(--muted)" text-anchor="middle">' + m[1] + '</text>'; });
      const xt = X(dbmT), xr = X(dbmR);
      s += '<rect x="' + Math.min(xt, xr).toFixed(1) + '" y="50" width="' + Math.abs(xt - xr).toFixed(1) + '" height="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1"/>';
      s += '<circle cx="' + xt.toFixed(1) + '" cy="56" r="7" fill="var(--e)"/><circle cx="' + xr.toFixed(1) + '" cy="56" r="7" fill="var(--h)"/>';
      const tA = xt > 350 ? 'end' : 'middle', rA = xr < 50 ? 'start' : 'middle';
      const close = Math.abs(xt - xr) < 46;
      s += '<text x="' + (xt + (close ? 6 : 0)).toFixed(1) + '" y="38" font-size="13" fill="var(--e)" text-anchor="' + (close ? 'start' : tA) + '" font-weight="600">sent</text>';
      s += '<text x="' + (xr - (close ? 6 : 0)).toFixed(1) + '" y="38" font-size="13" fill="var(--h)" text-anchor="' + (close ? 'end' : rA) + '" font-weight="600">received</text>';
      if (Math.abs(xt - xr) > 110) s += '<text x="' + ((xt + xr) / 2).toFixed(1) + '" y="18" font-size="12.5" fill="var(--accent)" text-anchor="middle">' + (dbmT - dbmR).toFixed(0) + ' dB lost on the way</text>';
      s += '</svg>';
      $('link-lab-fig').innerHTML = s;
    }
    ['link-s-p', 'link-s-f', 'link-s-r', 'link-s-gt', 'link-s-gr'].forEach(function (id) { $(id).addEventListener('input', draw); });
    draw();
  }

  /* ---------- the unit ---------- */
  LEARN.register({
    id: 'link',
    title: 'Antenna links',
    unlocks: 'HW8 9.25, 9.27, 9.29, 9.30',
    intro: R`<p>These homework problems all ask one question: a transmitter sends some power, a receiver sits a distance $R$ away, how many watts arrive? The picture to hold is a sphere. The transmitted power spreads over a sphere of radius $R$, the transmit antenna's gain pushes extra power toward the receiver, and the receive antenna catches a patch of it. Five short lessons. The last one is optional.</p>`,
    lessons: [

      /* ================= link-1 ================= */
      {
        id: 'link-1',
        title: 'Three antennas, three facts each',
        minutes: 8,
        idea: R`Every link problem starts by naming the antenna, and each of the three antennas in this course comes with a radiation resistance and a directivity you copy from a small table.`,
        recall: [
          R`$\lambda = c/f$, with $c = 3\times10^8$ m/s`,
          R`$P_{rad} = \tfrac12 I_0^2 R_{rad}$: radiated power from the current amplitude`,
          R`$G = \xi D$: gain is efficiency times directivity`,
          R`$G_{dB} = 10\log_{10}G$ and $G = 10^{G_{dB}/10}$`
        ],
        steps: [
          { title: 'Start by naming the antenna',
            body: R`<p>Lazzi said he can hand you four antennas on the exam: the Hertzian dipole, the short dipole, the half-wave dipole and the quarter-wave monopole. The first two share one row, so there are three rows to know. For each row you need two numbers: the radiation resistance $R_{rad}$ and the directivity $D$. Everything else in a link problem is built from those.</p>`,
            fig: figThree(3) },
          { title: 'Row 1: the short dipole',
            body: R`<p>Compute $l/\lambda$ first. If the wire is much shorter than a wavelength, you are in this row. The book's rule of thumb is $l \le \lambda/50$. Its radiation resistance depends on how long the wire is compared with the wave, and it comes out small, a few ohms at most. Its directivity is always 1.5.</p>`,
            tex: R`l \ll \lambda:\qquad R_{rad} = 80\pi^2\left(\frac{l}{\lambda}\right)^2\ \Omega, \qquad D = 1.5\ \ (1.76\ \text{dB})`,
            fig: figThree(1) },
          { title: 'Row 2: the half-wave dipole',
            body: R`<p>When the problem says "half-wave dipole", the antenna is exactly half a wavelength long at whatever frequency is given. That fixes its shape relative to the wave, so its two facts are fixed numbers. You do not compute them and you do not need the length in meters. Copy them from your sheet.</p>`,
            tex: R`R_{rad} \approx 73\ \Omega, \qquad D = 1.64\ \ (2.15\ \text{dB})`,
            fig: figThree(2) },
          { title: 'Row 3: the quarter-wave monopole',
            body: R`<p>A monopole is the top half of a half-wave dipole standing on a conducting ground. Lazzi's rule: half the impedance, double the gain. With the same current it radiates only into the upper half of space, so it sends out half the power, which means half the resistance. That power fills half the space, so it is twice as concentrated.</p>`,
            tex: R`R_{rad} \approx \tfrac12(73) = 36.5\ \Omega, \qquad D = 2(1.64) = 3.28\ \ (5.2\ \text{dB})`,
            fig: figThree(3) },
          { title: 'Lossless means gain equals directivity',
            body: R`<p>Link formulas use the gain $G$, and the table gives the directivity $D$. They are tied by $G = \xi D$. If the problem says the antenna is lossless, or says nothing about loss, then $\xi = 1$ and $G = D$. If it gives an efficiency such as 90%, multiply before you go on. A gain quoted as one number always means the maximum, which is the value you want when the two antennas face each other.</p>`,
            tex: R`G = \xi D \qquad \text{lossless: } G = D` },
          { title: 'From a current to transmitted power',
            body: R`<p>Some problems give a current amplitude where you expect a power. The resistance row of the table turns it into watts. Try $I_0 = 0.5$ A at 300 MHz, so $\lambda = 1$ m, into each antenna. For the short dipole take $l = 3$ cm, so $l/\lambda = 0.03$ and $R_{rad} = 80\pi^2(0.03)^2 = 0.711\ \Omega$. Same current, very different power: the half-wave dipole radiates about 100 times more than the 3 cm wire. Strictly this is the radiated power. It equals the transmitted power $P_t$ only for a lossless antenna, which is what these problems assume.</p>`,
            tex: [R`P_t = \tfrac12 I_0^2 R_{rad}`,
                  R`\begin{array}{l|c|c} & R_{rad} & P_t\ \text{for}\ I_0 = 0.5\ \text{A} \\ \hline \text{short dipole, } l = 3\ \text{cm} & 0.711\ \Omega & 0.0888\ \text{W} \\ \text{half-wave dipole} & 73\ \Omega & 9.13\ \text{W} \\ \text{quarter-wave monopole} & 36.5\ \Omega & 4.56\ \text{W} \end{array}`] }
        ],
        checks: [
          { type: 'mc',
            q: R`A dipole made of 1.5 m of wire is used at 1 MHz. Which row of the table does it belong to?`,
            options: [R`Short dipole`, R`Half-wave dipole`, R`Quarter-wave monopole`],
            answer: 0,
            why: R`At 1 MHz, $\lambda = 300$ m, so $l/\lambda = 1.5/300 = 0.005$. That is far below one tenth, so it is a short dipole. A half-wave dipole at 1 MHz would be 150 m long. Always turn the length into $l/\lambda$ before picking formulas.` },
          { type: 'num',
            q: R`A lossless quarter-wave monopole carries a current of amplitude $I_0 = 3$ A. How much power does it radiate, in watts?`,
            answer: 164.25, tol: 0.02, unit: 'W',
            why: R`$P_t = \tfrac12 I_0^2 R_{rad} = \tfrac12 (3)^2 (36.5) = 164$ W. If you got 329 W you used the half-wave dipole's 73 Ω. The monopole has half of that.` },
          { type: 'mc',
            q: R`A lossless half-wave dipole goes into a link formula. What number do you plug in for its gain?`,
            options: [R`$1.64$`, R`$2.15$`, R`$1.5$`, R`$73$`],
            answer: 0,
            why: R`Lossless means $G = D = 1.64$. The $2.15$ is the same gain written in dB, and dB values never go into a product. $1.5$ is the short dipole's directivity, and 73 is a resistance in ohms.` },
          { type: 'num',
            q: R`Find $R_{rad}$ in ohms for a 6 cm dipole at 100 MHz.`,
            answer: 0.3158, tol: 0.03, unit: 'Ω',
            why: R`$\lambda = 3$ m, so $l/\lambda = 0.06/3 = 0.02$, which is short. $R_{rad} = 80\pi^2(0.02)^2 = 0.316\ \Omega$. Watch the units: 6 cm is 0.06 m.` }
        ],
        unlock: [
          { label: 'HW8 9.27', tab: 'antennas', note: R`The setup: which gain belongs to a half-wave dipole, and what the receiver's 3 dB becomes as a plain number. The power formula comes in lesson 4.` },
          { label: 'HW8 9.30(a)', tab: 'antennas', note: R`The first half: turning a current into $P_t$ with the half-wave row, and reading both gains off the table.` }
        ]
      },

      /* ================= link-2 ================= */
      {
        id: 'link-2',
        title: 'Power density at the receiver',
        minutes: 7,
        idea: R`The transmitted power spreads over a sphere of area $4\pi R^2$, and the gain multiplies how much of it heads toward the receiver.`,
        recall: [
          R`Power density $S$ is power per area, in W/m²`,
          R`$G = \xi D$, as a plain number`
        ],
        steps: [
          { title: 'Picture a bare light bulb',
            body: R`<p>Start with the simplest source: one that sends its power equally in every direction. This is called an isotropic source. Draw a sphere of radius $R$ around it. All of the power $P_t$ has to pass through that sphere, and it is spread evenly over the surface. The farther out you go, the bigger the sphere and the thinner the power is spread.</p>`,
            fig: figSphere(false) },
          { title: 'Power per square meter',
            body: R`<p>Divide the power by the area of the sphere and you get the power density $S$. Its units are watts per square meter, so it tells you how many watts cross each square meter of surface at that distance. This is the same $S$ as the average Poynting vector of the wave arriving there.</p>`,
            tex: R`S_{iso} = \frac{P_t}{4\pi R^2}\quad \left[\frac{\text{W}}{\text{m}^2}\right]` },
          { title: 'Gain aims the power',
            body: R`<p>A real antenna does not radiate evenly. It sends more power in some directions and less in others. The gain $G_t$ is the factor by which it beats the isotropic source in its best direction. So in that direction you multiply by $G_t$. When the antennas point at each other, the best direction is the one you want.</p>`,
            tex: R`S = \frac{P_t\, G_t}{4\pi R^2}`,
            fig: figSphere(true) },
          { title: 'A worked link',
            body: R`<p>A lossless half-wave dipole is fed $P_t = 50$ W. A receiver sits 4 km away, broadside to the wire. Lossless half-wave means $G_t = 1.64$. Put the distance in meters, find the sphere area, and divide. The answer is under half a microwatt per square meter. Tiny numbers are normal here.</p>`,
            tex: [R`4\pi R^2 = 4\pi(4000)^2 = 2.01\times10^{8}\ \text{m}^2`,
                  R`S = \frac{(50)(1.64)}{2.01\times10^{8}} = 4.08\times10^{-7}\ \text{W/m}^2`] },
          { title: 'Distance is squared, and in meters',
            body: R`<p>Two things to watch. First, $R$ goes in meters. Leaving 4 km as a 4 makes the answer a million times too big. Second, $R$ is squared, so doubling the distance cuts $S$ to one quarter. Move the same receiver out to 8 km and $S$ drops from $4.08\times10^{-7}$ to $1.02\times10^{-7}$ W/m².</p>`,
            tex: R`R \to 2R \quad\Rightarrow\quad S \to \frac{S}{4}` },
          { title: 'If the antenna has loss',
            body: R`<p>The formula wants gain, which already counts the heat lost in the wire. Say the same dipole is only 80% efficient. Then $G_t = \xi D = (0.8)(1.64) = 1.31$, and the power density falls by the same 0.8. Using $D$ when an efficiency is given is one of the slips to check for before you move on.</p>`,
            tex: R`S = \frac{(50)(0.8)(1.64)}{4\pi(4000)^2} = 3.26\times10^{-7}\ \text{W/m}^2` }
        ],
        checks: [
          { type: 'num',
            q: R`A transmitter sends 20 W through an antenna with 13 dB gain. What is the power density 2 km away in the direction of maximum gain? Answer in µW/m².`,
            answer: 7.939, tol: 0.03, unit: 'µW/m²',
            why: R`13 dB is $10^{1.3} = 19.95$, call it 20. $S = (20)(19.95)/(4\pi\,(2000)^2) = 7.94\times10^{-6}$ W/m², which is 7.94 µW/m². If you got 5.17 you plugged in 13 as if it were a plain number.` },
          { type: 'mc',
            q: R`The receiver moves from 2 km to 6 km. The power density there becomes`,
            options: [R`one third of what it was`, R`one ninth of what it was`, R`one sixth of what it was`],
            answer: 1,
            why: R`$S$ goes as $1/R^2$. Three times the distance means $3^2 = 9$ times less. One third would be right only if $R$ were not squared.` },
          { type: 'mc',
            q: R`For the 20 W, 13 dB, 2 km link a student writes $S = \dfrac{(20)(19.95)}{4\pi(2)^2} = 7.94$ W/m². What went wrong?`,
            options: [R`The gain should have stayed as 13`, R`The distance was left in km`, R`The sphere area should be $(4\pi R)^2$`],
            answer: 1,
            why: R`The 2 should be 2000 m. Squaring makes the error a factor of $10^6$, which is why the answer came out in whole watts per square meter. For $S$ the sphere area $4\pi R^2$ is correct. The $(4\pi R)^2$ form belongs to the Friis formula in lesson 4.` }
        ],
        unlock: [
          { label: 'HW8 9.29(a)', tab: 'antennas', note: R`All of part (a): convert the 20 dB transmit gain to a plain number, put 20 km in meters, and divide by the sphere area.` }
        ]
      },

      /* ================= link-3 ================= */
      {
        id: 'link-3',
        title: 'Effective area: what the receiver catches',
        minutes: 8,
        idea: R`A receiving antenna acts like a window of area $A_e = \lambda^2 G_r/4\pi$, and the power it delivers is the passing power density times that area.`,
        recall: [
          R`$S = P_t G_t/(4\pi R^2)$ from the last lesson, in W/m²`,
          R`$\lambda = c/f$`
        ],
        steps: [
          { title: 'You have W/m². You need W.',
            body: R`<p>The last lesson ended with a power density at the receiver, in watts per square meter. A receiver delivers watts. To get from one to the other you multiply by an area. So the question for this lesson is: how big an area does a receiving antenna collect from?</p>`,
            fig: figCatch() },
          { title: 'The effective area formula',
            body: R`<p>Every antenna has an effective area $A_e$, also called effective aperture or receiving cross-section. It is the area that, multiplied by $S$, gives the power the antenna hands to a matched receiver. One formula covers every antenna. It needs only the wavelength and the antenna's gain as a plain number. For a lossless antenna the gain is the directivity.</p>`,
            tex: R`A_e = \frac{\lambda^2\, G_r}{4\pi}\quad[\text{m}^2]` },
          { title: 'It is not the physical size',
            body: R`<p>Take a half-wave dipole at 300 MHz, so $\lambda = 1$ m and $G_r = 1.64$. Its effective area is 0.131 m². The wire itself is 0.5 m long and maybe 2 mm thick, a shadow of only 0.001 m². The antenna collects from an area about 130 times bigger than the metal, because the wire disturbs the fields in a region roughly a wavelength across. HW8 9.25 asks for this same comparison, and a ratio in the tens is the expected kind of answer.</p>`,
            tex: [R`A_e = \frac{(1)^2(1.64)}{4\pi} = 0.131\ \text{m}^2`,
                  R`\frac{A_e}{\text{wire shadow}} = \frac{0.131}{(0.5)(0.002)} \approx 130`] },
          { title: 'Received power',
            body: R`<p>Now finish the link from the last lesson. The 50 W transmitter put $S = 4.08\times10^{-7}$ W/m² at the receiver 4 km away. Let the receiver be that half-wave dipole at 300 MHz. Multiply the density by the area. About 53 nanowatts arrive out of the 50 watts sent.</p>`,
            tex: [R`P_{rec} = S\, A_e`,
                  R`P_{rec} = (4.08\times10^{-7})(0.131) = 5.32\times10^{-8}\ \text{W} = 53.2\ \text{nW}`] },
          { title: 'Lower frequency, bigger window',
            body: R`<p>The area goes as $\lambda^2$. Keep the same kind of antenna, with the same gain, and drop the frequency from 300 MHz to 30 MHz. The wavelength grows from 1 m to 10 m, so the effective area grows by 100, from 0.131 m² to 13.1 m². This is why long-wavelength links collect more power with simple antennas.</p>`,
            tex: R`A_e \propto \lambda^2: \qquad \lambda \to 10\lambda \ \Rightarrow\ A_e \to 100\,A_e` },
          { title: 'Two things to check',
            body: R`<p>First, $\lambda$ is squared and the gain is a plain number, so convert any dB value before you start. Second, if the receiving antenna has an efficiency, use $G_r = \xi D$ here too. The units should come out in square meters, and it can be small: about 1 cm² for a half-wave dipole at 10 GHz.</p>` }
        ],
        checks: [
          { type: 'num',
            q: R`A receiving antenna has a gain of 10 dB at 1.5 GHz. Find its effective area in m².`,
            answer: 0.03183, tol: 0.03, unit: 'm²',
            why: R`$\lambda = 3\times10^8/1.5\times10^9 = 0.2$ m and 10 dB is a factor of 10. $A_e = (0.2)^2(10)/(4\pi) = 0.0318$ m². If you got 0.159 you forgot to square $\lambda$.` },
          { type: 'num',
            q: R`The power density at a receiver is 2 µW/m² and the antenna's effective area is 0.25 m². How much power does it receive, in µW?`,
            answer: 0.5, tol: 0.02, unit: 'µW',
            why: R`$P_{rec} = S A_e = (2)(0.25) = 0.5$ µW. Density times area, nothing else.` },
          { type: 'mc',
            q: R`Two receiving antennas have the same gain. One works at 100 MHz and the other at 200 MHz. Compared with the 100 MHz one, the 200 MHz antenna's effective area is`,
            options: [R`the same, because the gains match`, R`half as big`, R`one quarter as big`, R`four times as big`],
            answer: 2,
            why: R`Double the frequency halves $\lambda$, and $A_e$ goes as $\lambda^2$, so the area drops to one quarter. Equal gain does not mean equal area. The wavelength matters too.` }
        ],
        unlock: [
          { label: 'HW8 9.25', tab: 'antennas', note: R`All of it: $A_e$ of a half-wave dipole from $\lambda$ and $D = 1.64$, then the ratio to the wire's physical cross section.` },
          { label: 'HW8 9.29(b)', tab: 'antennas', note: R`Part (b): the receiver's $A_e$ from its 23 dB gain, then $P_{rec} = S A_e$ using your $S$ from part (a).` }
        ]
      },

      /* ================= link-4 ================= */
      {
        id: 'link-4',
        title: 'Friis in one line',
        minutes: 12,
        idea: R`Multiply the power density by the effective area and you get the Friis formula: $P_{rec} = P_t\,G_t\,G_r\,(\lambda/4\pi R)^2$.`,
        recall: [
          R`$S = P_t G_t/(4\pi R^2)$`,
          R`$A_e = \lambda^2 G_r/(4\pi)$ and $P_{rec} = S A_e$`,
          R`$G = 10^{G_{dB}/10}$: 3 dB is $\times 2$, 10 dB is $\times 10$, 20 dB is $\times 100$`
        ],
        steps: [
          { title: 'Glue the last two lessons together',
            body: R`<p>You already know both pieces. The transmitter makes a power density $S$ at the receiver. The receiver catches it with area $A_e$. Write the product with both formulas filled in. Nothing new is being added here. Friis is the two steps you have already done, written as one.</p>`,
            tex: R`P_{rec} = S\,A_e = \frac{P_t\,G_t}{4\pi R^2}\cdot\frac{\lambda^2\,G_r}{4\pi}`,
            fig: figLink() },
          { title: 'Tidy it up',
            body: R`<p>The bottom has $4\pi R^2$ times $4\pi$. That is $(4\pi)^2R^2$, which is $(4\pi R)^2$. The top has $\lambda^2$. So the whole geometry part collapses into one squared bracket. This is the Friis transmission formula. Lazzi said outright that it will be on the exam as a numbers problem.</p>`,
            tex: R`\frac{P_{rec}}{P_t} = G_t\,G_r\left(\frac{\lambda}{4\pi R}\right)^2` },
          { title: 'Check it on the link you already solved',
            body: R`<p>The link from lessons 2 and 3 had 50 W, two half-wave dipoles with gain 1.64, $\lambda = 1$ m and $R = 4000$ m. The two-step route gave 53.2 nW. The one-line route gives the same number, as it must. Use two steps when a part asks for $S$ along the way, and one line when it only asks for received power.</p>`,
            tex: [R`\frac{\lambda}{4\pi R} = \frac{1}{4\pi(4000)} = 1.99\times10^{-5}`,
                  R`P_{rec} = (50)(1.64)(1.64)\left(1.99\times10^{-5}\right)^2 = 5.32\times10^{-8}\ \text{W}`] },
          { title: 'A three-line routine',
            body: R`<p>Do every Friis problem the same way. Line one: the wavelength from the frequency, in meters. Line two: both gains as plain numbers, converting from dB if needed, and $R$ in meters. Line three: plug in. Writing lines one and two before touching the formula is how you catch a gain left in dB or a distance left in km.</p>`,
            tex: R`\text{(1)}\ \lambda = \frac{c}{f} \qquad \text{(2)}\ G = 10^{G_{dB}/10},\ \ R\ \text{in m} \qquad \text{(3)}\ P_{rec} = P_t\,G_t\,G_r\left(\frac{\lambda}{4\pi R}\right)^2` },
          { title: 'Worked example with dB gains',
            body: R`<p>A 5 W transmitter at 600 MHz uses a 20 dBi antenna. The receiver, 8 km away, has a 6 dBi antenna. Line one: $\lambda = 0.5$ m. Line two: 20 dBi is 100, 6 dBi is 3.98, and $R = 8000$ m. Line three gives 49.2 nW. Plugging in 20 and 6 as plain numbers would give 14.8 nW, more than three times too small.</p>`,
            tex: [R`\left(\frac{\lambda}{4\pi R}\right)^2 = \left(\frac{0.5}{4\pi(8000)}\right)^2 = \left(4.97\times10^{-6}\right)^2 = 2.47\times10^{-11}`,
                  R`P_{rec} = (5)(100)(3.98)(2.47\times10^{-11}) = 4.92\times10^{-8}\ \text{W} = 49.2\ \text{nW}`] },
          { title: 'What moves the answer',
            body: R`<p>Read the formula as a designer would. Distance is squared, so doubling $R$ cuts the received power to one quarter: at 16 km this link delivers 12.3 nW. Each gain multiplies directly, so 3 dB more on either antenna doubles the power. The wavelength is squared too, so with the gains held fixed a higher frequency means less received power.</p>`,
            tex: R`R \to 2R:\ \div 4 \qquad\quad G\ {+}3\ \text{dB}:\ \times 2 \qquad\quad f \to 2f\ (\text{same gains}):\ \div 4` },
          { title: 'Twenty-second check',
            body: R`<p>Three things before you box the answer. The bracket is $(\lambda/4\pi R)^2$ with the whole $4\pi R$ squared. Your Week 15 notes had $4\pi R^2$ there, which belongs only in the formula for $S$. Each gain is the value toward the other antenna, which is the maximum when they face each other. And the result should be a tiny fraction of $P_t$. Nanowatts or microwatts over kilometers is the normal size.</p>`,
            tex: R`\left(\frac{\lambda}{4\pi R}\right)^2 = \frac{\lambda^2}{(4\pi R)^2} \ \ne\ \frac{\lambda^2}{4\pi R^2}` }
        ],
        lab: {
          title: 'Move one thing at a time',
          hint: R`Slide the distance and watch P_rec drop four times for every doubling. Then add 3 dB to either gain and watch it double. The dots show sent and received power on one scale.`,
          mount: mountFriis
        },
        checks: [
          { type: 'num',
            q: R`Two lossless half-wave dipoles face each other 10 km apart. The transmitter sends 10 W at 150 MHz. Find the received power in nW.`,
            answer: 6.813, tol: 0.03, unit: 'nW',
            why: R`$\lambda = 2$ m, both gains are 1.64, $R = 10^4$ m. $(\lambda/4\pi R)^2 = (1.59\times10^{-5})^2 = 2.53\times10^{-10}$. $P_{rec} = (10)(1.64)^2(2.53\times10^{-10}) = 6.81\times10^{-9}$ W, or 6.81 nW.` },
          { type: 'mc',
            q: R`Which of these is the geometry factor in the Friis formula?`,
            options: [R`$\dfrac{\lambda^2}{4\pi R^2}$`, R`$\left(\dfrac{\lambda}{4\pi R}\right)^2$`, R`$\dfrac{\lambda}{(4\pi R)^2}$`],
            answer: 1,
            why: R`The whole ratio $\lambda/(4\pi R)$ is squared. It has no units, because it is a length over a length. The first option has only one factor of $4\pi$ and is the classic slip. The third has units of 1/m, so it cannot be right.` },
          { type: 'mc',
            q: R`A receive antenna is listed with a gain of 20 dB. What goes into the Friis formula for $G_r$?`,
            options: [R`$20$`, R`$100$`, R`$10^{20}$`, R`$2$`],
            answer: 1,
            why: R`$G = 10^{20/10} = 10^2 = 100$. Friis is a product, so it needs plain numbers. Every 10 dB is one factor of 10.` },
          { type: 'mc',
            q: R`A link delivers 80 nW. The receiver is moved to twice the distance and nothing else changes. Now it delivers`,
            options: [R`40 nW`, R`20 nW`, R`10 nW`],
            answer: 1,
            why: R`$R$ is squared in the bracket, so twice the distance means one quarter of the power: 20 nW.` }
        ],
        unlock: [
          { label: 'HW8 9.27', tab: 'antennas', note: R`All of it. One Friis line once the transmit dipole's gain is 1.64 and the receiver's 3 dB is a plain 2.` },
          { label: 'HW8 9.30(a)', tab: 'antennas', note: R`All of part (a): $P_t$ from the current with lesson 1, then Friis with two half-wave dipoles.` },
          { label: 'HW8 9.29(b)', tab: 'antennas', note: R`A second way to check your part (b): Friis in one line should match $S A_e$.` }
        ]
      },

      /* ================= link-5 ================= */
      {
        id: 'link-5',
        title: 'Two extras: noise and a ground bounce',
        minutes: 10,
        idea: R`Optional, for the two homework parts that go past Friis: compare received power with the noise power $K\,T_{sys}\,B$, and when a second ray arrives off the ground, add the two fields as phasors before squaring.`,
        recall: [
          R`$P_{rec}$ from Friis`,
          R`Ratios in dB: $10\log_{10}$ of a power ratio`,
          R`Phase from extra path: $k\,\Delta R$ with $k = 2\pi/\lambda$`,
          R`Adding two phasors: $|1 + \rho e^{-j\phi}|^2 = 1 + \rho^2 + 2\rho\cos\phi$`
        ],
        steps: [
          { title: 'Why received power is not the whole story',
            body: R`<p>A receiver is useful only if the signal stands above the receiver's own noise. So after Friis, a problem may ask for the signal-to-noise ratio. HW8 9.29(c) does. It needs one new formula and one division. Lazzi may not have covered noise in lecture, so treat this as lower priority than lessons 1 to 4.</p>` },
          { title: 'Noise power',
            body: R`<p>The noise power is Boltzmann's constant times the system noise temperature times the bandwidth. The temperature is in kelvin and the bandwidth in hertz, and both are handed to you. Example: $T_{sys} = 500$ K and $B = 5$ MHz. The result is a few hundredths of a picowatt.</p>`,
            tex: [R`P_n = K\,T_{sys}\,B, \qquad K = 1.38\times10^{-23}\ \text{J/K}`,
                  R`P_n = (1.38\times10^{-23})(500)(5\times10^{6}) = 3.45\times10^{-14}\ \text{W}`] },
          { title: 'Signal-to-noise ratio',
            body: R`<p>Divide the received power by the noise power. Use the 49.2 nW from the last lesson's worked link. The ratio is a plain number, about 1.4 million. Problems usually want it in dB, and since it is a ratio of powers you take ten times the log.</p>`,
            tex: [R`\text{SNR} = \frac{P_{rec}}{P_n} = \frac{4.92\times10^{-8}}{3.45\times10^{-14}} = 1.43\times10^{6}`,
                  R`\text{SNR}_{dB} = 10\log_{10}(1.43\times10^{6}) = 61.5\ \text{dB}`] },
          { title: 'A second ray off the ground',
            body: R`<p>Now the other extra, the idea behind HW8 9.30(b). Friis assumes one straight path. Over flat ground a second copy of the wave reaches the receiver by reflecting off the surface. It travels a little farther, so it arrives a little later, and the reflection changes its size. The receiver gets the sum of the two fields.</p>`,
            fig: figTwoRay() },
          { title: 'Add fields, then square',
            body: R`<p>Power adds only for unrelated signals. These two are the same wave, so you add the fields as phasors first. Call the direct field 1. The reflected one has relative size $\rho$ and lags by a phase $\phi$. The received power is the direct-path power times the squared size of the sum. The cross term with $\cos\phi$ is what makes the two rays help or hurt.</p>`,
            tex: R`\frac{P_{rec}}{P_{direct}} = \left|1 + \rho\,e^{-j\phi}\right|^2 = 1 + \rho^2 + 2\rho\cos\phi` },
          { title: 'Where the phase comes from',
            body: R`<p>Two things set $\phi$. The extra path length $\Delta R$ delays the wave by $k\,\Delta R$. And if the reflection flips the sign of the field, that adds 180°. Example: $\lambda = 3$ m, $\Delta R = 0.5$ m, $\rho = 0.6$. The path alone gives 60°. With a sign flip the total is 240°. The factor is 0.76 with the flip and 1.96 without it, so getting the flip right changes the answer by more than double.</p>`,
            tex: [R`k\,\Delta R = \frac{2\pi}{3}(0.5) = 60^\circ`,
                  R`\text{with flip: } 1 + 0.6^2 + 2(0.6)\cos 240^\circ = 0.76 \qquad \text{no flip: } 1 + 0.6^2 + 2(0.6)\cos 60^\circ = 1.96`],
            fig: figPhasor() },
          { title: 'Finish and sanity check',
            body: R`<p>Multiply the direct-path power by the factor. If Friis alone gave 40 nW, the flipped case gives $(40)(0.76) = 30.4$ nW. The factor can never leave the range from $(1-\rho)^2$ to $(1+\rho)^2$, here 0.16 to 2.56, so check your number against those limits. In 9.30(b) the geometry gives you $\Delta R$, the ground's reflection coefficient gives $\rho$, and the playbook walkthrough shows why the vertical field picks up the flip.</p>`,
            tex: R`(1-\rho)^2 \ \le\ \left|1 + \rho\,e^{-j\phi}\right|^2 \ \le\ (1+\rho)^2` }
        ],
        checks: [
          { type: 'num',
            q: R`A receiver has $T_{sys} = 290$ K and a bandwidth of 1 MHz. Find the noise power, in units of $10^{-15}$ W.`,
            answer: 4.002, tol: 0.03, unit: '× 10⁻¹⁵ W',
            why: R`$P_n = (1.38\times10^{-23})(290)(10^{6}) = 4.00\times10^{-15}$ W. Bandwidth goes in hertz, so 1 MHz is $10^6$.` },
          { type: 'num',
            q: R`The received power is 2 nW and the noise power is $2\times10^{-14}$ W. What is the signal-to-noise ratio in dB?`,
            answer: 50, abs: 0.5, unit: 'dB',
            why: R`The ratio is $2\times10^{-9}/2\times10^{-14} = 10^{5}$, and $10\log_{10}(10^5) = 50$ dB. Powers use $10\log$. Getting 100 means you used $20\log$, which is for field ratios.` },
          { type: 'mc',
            q: R`A reflected ray arrives with relative size $\rho = 0.5$ and a total phase lag of 180°. The received power, compared with the direct ray alone, is multiplied by`,
            options: [R`$2.25$`, R`$0.25$`, R`$1.25$`, R`$0.5$`],
            answer: 1,
            why: R`At 180° the two fields point opposite ways, so the sum is $1 - 0.5 = 0.5$ and the power factor is $0.5^2 = 0.25$. The 2.25 is what you get at 0°, when they line up. The 1.25 adds powers and ignores the phase. The 0.5 forgets to square.` },
          { type: 'num',
            q: R`A reflected ray has $\rho = 0.8$ and total phase $\phi = 60^\circ$. By what factor is the direct-path power multiplied?`,
            answer: 2.44, tol: 0.02, unit: '',
            why: R`$1 + \rho^2 + 2\rho\cos\phi = 1 + 0.64 + 2(0.8)(0.5) = 2.44$. It sits inside the limits $(0.2)^2 = 0.04$ and $(1.8)^2 = 3.24$.` }
        ],
        unlock: [
          { label: 'HW8 9.29(c)', tab: 'antennas', note: R`All of part (c): $P_n = K T_{sys} B$ with 1000 K and 20 MHz, then the ratio to your $P_{rec}$ in dB.` },
          { label: 'HW8 9.30(b)', tab: 'antennas', note: R`The last two steps: adding the two rays and scaling the part (a) power. The playbook walkthrough covers the geometry and the ground's reflection coefficient. It is marked only if time.` }
        ]
      }
    ]
  });
})();
