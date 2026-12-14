// sections/waves.js : plane waves, polarization, loss, normal incidence, three-layer slab
// Every number here is computed in checks/waves_check.py
(function () {
  const R = String.raw;

  /* ------------------------------------------------------------------ svg helpers */
  const INK = 'var(--ink)', MUT = 'var(--muted)', RULE = 'var(--rule)', CARD = 'var(--card)';
  const EC = 'var(--e)', HC = 'var(--h)', ACC = 'var(--accent)';
  const n1 = (v) => (Math.round(v * 10) / 10).toString();

  function svg(w, h, label, inner) {
    return '<svg class="diagram" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (o.size || 13) + '" fill="' + (o.fill || INK) + '" text-anchor="' + (o.anchor || 'start') + '"' + (o.bold ? ' font-weight="600"' : '') + '>' + s + '</text>';
  }
  function sup(base, s, rest) { return base + '<tspan dy="-5" font-size="10">' + s + '</tspan><tspan dy="5"' + (rest ? ' dx="3">' + rest : '>') + '</tspan>'; }
  function line(x1, y1, x2, y2, col, w, dash) {
    return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + col + '" stroke-width="' + (w || 1.5) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }
  function arrow(x1, y1, x2, y2, col, w) {
    w = w || 2.5;
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10, W = 4.5;
    const bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    const p1 = n1(bx + W * Math.sin(a)) + ',' + n1(by - W * Math.cos(a));
    const p2 = n1(bx - W * Math.sin(a)) + ',' + n1(by + W * Math.cos(a));
    return line(x1, y1, bx, by, col, w) + '<polygon points="' + n1(x2) + ',' + n1(y2) + ' ' + p1 + ' ' + p2 + '" fill="' + col + '"/>';
  }
  function outSym(x, y, col) { // vector pointing out of the page
    return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + CARD + '" stroke="' + col + '" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="' + col + '"/>';
  }
  function inSym(x, y, col) { // vector pointing into the page
    return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + CARD + '" stroke="' + col + '" stroke-width="2"/>' + line(x - 5, y - 5, x + 5, y + 5, col, 2) + line(x - 5, y + 5, x + 5, y - 5, col, 2);
  }

  // The cross-product cycle
  function figCycle() {
    const X = [110, 38], Y = [176, 146], Z = [44, 146];
    function node(p, s) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="' + CARD + '" stroke="' + INK + '" stroke-width="1.5"/>' + T(p[0], p[1] + 5, s, { anchor: 'middle', size: 15, bold: true }); }
    function seg(a, b) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
      return arrow(a[0] + ux * 24, a[1] + uy * 24, b[0] - ux * 24, b[1] - uy * 24, ACC, 2.5);
    }
    return svg(520, 185, 'The cross product cycle: x to y to z and back to x',
      seg(X, Y) + seg(Y, Z) + seg(Z, X) + node(X, 'x̂') + node(Y, 'ŷ') + node(Z, 'ẑ') +
      T(250, 40, 'Go with the arrows: plus sign', { bold: true }) +
      T(250, 62, 'x̂ × ŷ = ẑ,   ŷ × ẑ = x̂,   ẑ × x̂ = ŷ'.replace(/   /g, '\u00A0\u00A0\u00A0')) +
      T(250, 104, 'Go against the arrows: minus sign', { bold: true }) +
      T(250, 126, 'ŷ × x̂ = −ẑ,   ẑ × ŷ = −x̂,   x̂ × ẑ = −ŷ'.replace(/   /g, '\u00A0\u00A0\u00A0')) +
      T(250, 162, 'Same vector twice gives zero.', { fill: MUT }));
  }

  // Three waves at a boundary. Page axes: travel axis to the right, E axis up, third axis in or out.
  function figNormal(o) {
    const pos = o.gammaSign >= 0;
    let s = '';
    s += line(280, 28, 280, 258, INK, 2);
    s += T(288, 42, 'boundary', { size: 12, fill: MUT });
    s += T(20, 18, o.m1, { size: 12.5, bold: true }) + T(500, 18, o.m2, { size: 12.5, bold: true, anchor: 'end' });
    // incident
    s += arrow(110, 108, 196, 108, INK, 2.5) + arrow(110, 108, 110, 48, EC, 3) + outSym(110, 108, HC);
    s += T(120, 56, sup('E', 'i'), { fill: EC, bold: true }) + T(200, 112, sup('k̂', 'i')) + T(110, 134, sup('H', 'i', 'out of page'), { fill: HC, anchor: 'middle', size: 12 });
    s += T(110, 150, 'incident', { anchor: 'middle', size: 12, fill: MUT });
    // reflected
    s += arrow(160, 212, 74, 212, INK, 2.5);
    if (pos) { s += arrow(160, 212, 160, 172, EC, 3) + inSym(160, 212, HC); s += T(170, 180, sup('E', 'r'), { fill: EC, bold: true }); }
    else { s += arrow(160, 212, 160, 250, EC, 3) + outSym(160, 212, HC); s += T(170, 250, sup('E', 'r'), { fill: EC, bold: true }); }
    s += T(60, 216, sup('k̂', 'r'), { anchor: 'end' });
    s += T(176, 216, sup('H', 'r', pos ? 'into page' : 'out of page'), { fill: HC, size: 12 });
    s += T(100, 234, 'reflected', { anchor: 'middle', size: 12, fill: MUT });
    // transmitted
    s += arrow(360, 108, 446, 108, INK, 2.5) + arrow(360, 108, 360, 54, EC, 3) + outSym(360, 108, HC);
    s += T(370, 62, sup('E', 't'), { fill: EC, bold: true }) + T(450, 112, sup('k̂', 't')) + T(360, 134, sup('H', 't', 'out of page'), { fill: HC, anchor: 'middle', size: 12 });
    s += T(360, 150, 'transmitted', { anchor: 'middle', size: 12, fill: MUT });
    // axes glyph
    const ax = 372, ay = 228;
    s += arrow(ax, ay, ax + 44, ay, MUT, 1.5) + arrow(ax, ay, ax, ay - 40, MUT, 1.5);
    s += (o.third.dir === 'out' ? outSym(ax, ay, MUT) : inSym(ax, ay, MUT));
    s += T(ax + 50, ay + 4, o.right, { size: 12, fill: MUT }) + T(ax + 8, ay - 34, o.up, { size: 12, fill: MUT });
    s += T(ax - 12, ay + 24, o.third.label + (o.third.dir === 'out' ? ' out of page' : ' into page'), { size: 12, fill: MUT });
    if (o.note) s += T(20, 282, o.note, { size: 12, fill: MUT });
    return svg(520, 292, o.label, s);
  }

  // Three-layer slab and its transmission-line twin
  function figSlab(o) {
    o = o || {};
    let s = '';
    s += '<rect x="180" y="24" width="160" height="92" fill="' + RULE + '" opacity="0.45"/>';
    s += '<rect x="20" y="24" width="480" height="92" fill="none" stroke="' + INK + '" stroke-width="1.5"/>';
    s += line(180, 24, 180, 116, INK, 1.5) + line(340, 24, 340, 116, INK, 1.5);
    s += T(100, 46, 'Medium 1', { anchor: 'middle', bold: true }) + T(100, 64, o.l1 || 'η₁', { anchor: 'middle' });
    s += T(260, 46, 'Medium 2 (slab)', { anchor: 'middle', bold: true }) + T(260, 64, o.l2 || 'η₂, β₂', { anchor: 'middle' });
    s += T(420, 46, 'Medium 3', { anchor: 'middle', bold: true }) + T(420, 64, o.l3 || 'η₃', { anchor: 'middle' });
    s += arrow(40, 92, 120, 92, INK, 2.5) + T(40, 108, 'incident wave', { size: 12, fill: MUT });
    s += arrow(186, 92, 232, 92, ACC, 2.5) + T(238, 96, 'Z in', { fill: ACC, bold: true });
    s += T(180, 132, 'z = −d', { anchor: 'middle', size: 12, fill: MUT }) + T(340, 132, 'z = 0', { anchor: 'middle', size: 12, fill: MUT });
    s += arrow(260, 142, 184, 142, MUT, 1.2) + arrow(260, 142, 336, 142, MUT, 1.2) + T(260, 157, o.d || 'thickness d', { anchor: 'middle', size: 12, fill: MUT });
    // transmission line twin
    s += line(20, 186, 180, 186, INK, 2, '5 4') + line(20, 214, 180, 214, INK, 2, '5 4');
    s += line(180, 186, 340, 186, INK, 2.5) + line(180, 214, 340, 214, INK, 2.5);
    s += '<rect x="340" y="180" width="46" height="40" fill="' + CARD + '" stroke="' + INK + '" stroke-width="2"/>' + T(363, 205, 'η₃', { anchor: 'middle', bold: true });
    s += T(100, 180, 'feed line, Z₀ = η₁', { anchor: 'middle', size: 12 });
    s += T(260, 180, 'line: Z₀ = η₂, length d', { anchor: 'middle', size: 12 });
    s += T(396, 205, 'load', { size: 12, fill: MUT });
    s += T(20, 236, 'Same math as a line of impedance η₂ and length d ending in a load η₃.', { size: 12, fill: MUT });
    return svg(520, 244, o.label || 'A slab between two media, and the transmission line that behaves the same way', s);
  }

  // Tip of E in the x-y plane seen from +z. pts in units, scale px per unit.
  function figPol(o) {
    const cx = 130, cy = 132, sc = o.scale;
    let s = '';
    s += arrow(14, cy, 262, cy, MUT, 1.2) + arrow(cx, 248, cx, 14, MUT, 1.2);
    s += T(266, cy + 4, 'x', { size: 12, fill: MUT }) + T(cx - 8, 22, 'y', { size: 12, fill: MUT, anchor: 'end' });
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + n1(o.rx * sc) + '" ry="' + n1(o.ry * sc) + '" fill="none" stroke="' + EC + '" stroke-width="2.5"/>';
    const P = o.pts.map((p) => [cx + p.x * sc, cy - p.y * sc]);
    // chord arrow from the first point to the second point
    const d = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), ux = (P[1][0] - P[0][0]) / d, uy = (P[1][1] - P[0][1]) / d;
    s += arrow(P[0][0] + ux * 12, P[0][1] + uy * 12, P[1][0] - ux * 12, P[1][1] - uy * 12, ACC, 2.5);
    o.pts.forEach((p, i) => {
      s += '<circle cx="' + n1(P[i][0]) + '" cy="' + n1(P[i][1]) + '" r="5" fill="' + INK + '"/>';
      s += T(P[i][0] + (p.dx || 8), P[i][1] + (p.dy || -8), p.label, { size: 12, anchor: p.anchor || 'start' });
    });
    o.lines.forEach((t, i) => { s += T(296, 50 + i * 24, t, { size: 13, bold: i === o.lines.length - 1 }); });
    const ty = 50 + o.lines.length * 24 + 16;
    s += (o.out ? outSym(306, ty, MUT) : inSym(306, ty, MUT)) + T(322, ty + 4, o.travel, { size: 12, fill: MUT });
    return svg(520, 260, o.label, s);
  }

  // Wave in the x-z plane with H out of the page (made-up problem v3)
  function figAngle() {
    const ox = 120, oy = 178;
    let s = '';
    s += arrow(ox, oy, 296, oy, MUT, 1.2) + arrow(ox, oy, ox, 22, MUT, 1.2);
    s += T(300, oy + 4, 'z', { size: 12, fill: MUT }) + T(ox + 8, 28, 'x', { size: 12, fill: MUT });
    s += '<path d="M ' + (ox + 44) + ' ' + oy + ' A 44 44 0 0 0 ' + n1(ox + 44 * 0.8) + ' ' + n1(oy - 44 * 0.6) + '" fill="none" stroke="' + MUT + '" stroke-width="1.5"/>';
    s += T(ox + 52, oy - 12, '36.9°', { size: 12 });
    s += arrow(ox, oy, ox + 0.8 * 130, oy - 0.6 * 130, INK, 2.5) + T(ox + 0.8 * 130, oy - 0.6 * 130 - 12, 'k̂ = 0.6x̂ + 0.8ẑ', { anchor: 'middle' });
    s += arrow(ox, oy, ox - 0.6 * 110, oy - 0.8 * 110, EC, 3) + T(ox - 0.6 * 110 - 6, oy - 0.8 * 110 - 8, 'E', { fill: EC, bold: true, anchor: 'end' });
    s += outSym(ox, oy, HC) + T(ox, oy + 28, 'H along ŷ, out of page', { fill: HC, size: 12, anchor: 'middle' });
    s += T(322, 56, 'E lies in the x-z plane,') + T(322, 76, 'at a right angle to k̂.');
    s += T(322, 110, 'E direction:', { bold: true }) + T(322, 130, '0.8x̂ − 0.6ẑ', { bold: true });
    s += T(322, 164, 'Check: E × H is along k̂.', { fill: MUT, size: 12 });
    return svg(520, 222, 'Wave vector at 36.9 degrees from the z axis in the x-z plane, E perpendicular to it in the same plane, H out of the page', s);
  }

  const FIG_GENERIC = figNormal({
    gammaSign: 1, m1: 'Medium 1: η₁, k₁', m2: 'Medium 2: η₂, k₂', right: 'travel axis', up: 'E axis',
    third: { label: 'third axis', dir: 'out' },
    label: 'Incident, reflected and transmitted waves at a boundary, each with its own E, H and k directions',
    note: 'Drawn for positive Γ. With negative Γ, the reflected E and H both reverse.'
  });
  const FIG_HW82 = figNormal({
    gammaSign: -1, m1: 'Medium 1: εr = 2.25, η₁ = 80π Ω', m2: 'Medium 2: εr = 4, η₂ = 60π Ω', right: 'x', up: 'y',
    third: { label: 'z', dir: 'out' },
    label: 'HW6 8.2: the incident wave has E along y and H along z. The reflected E points along minus y and its H still points along plus z',
    note: 'Γ = −1/7: the reflected E points along −ŷ. Its H still points along +ẑ.'
  });
  const FIG_V1 = figNormal({
    gammaSign: 1, m1: 'Dielectric: εr = 4, η₁ = 60π Ω', m2: 'Air: η₂ = 120π Ω', right: 'z', up: 'y',
    third: { label: 'x', dir: 'in' },
    label: 'Made-up problem: wave leaves a dielectric into air. E along y, incident H along minus x, reflected H along plus x',
    note: 'Here +x̂ points into the page, so "out of page" means −x̂.'
  });
  const FIG_LHC = figPol({
    rx: 1, ry: 1, scale: 80, out: true, travel: 'travels +z, toward you',
    pts: [{ x: 1, y: 0, label: 't = 0', dx: 10, dy: -8 }, { x: 0, y: -1, label: 'quarter period later', dx: 10, dy: 16 }],
    lines: ['Phasor (x̂ + jŷ):', 'E starts on +x,', 'then swings to −y.', 'Thumb along +z, toward you:', 'only the left hand fits.', 'Left-hand circular (LHC)'],
    label: 'Tip of E for the phasor x hat plus j y hat: it starts on plus x and moves to minus y, clockwise seen from plus z'
  });
  const FIG_RHC79 = figPol({
    rx: 1, ry: 1, scale: 80, out: false, travel: 'travels −z, away from you',
    pts: [{ x: 1, y: 0, label: 't = 0', dx: 10, dy: -8 }, { x: 0, y: -1, label: 'quarter period later', dx: 10, dy: 16 }],
    lines: ['Same rotation as HW6 8.4:', '+x first, then −y.', 'Thumb along −z (into page):', 'now the right hand fits.', 'Right-hand circular (RHC)'],
    label: 'Tip of E moving from plus x to minus y while the wave travels into the page: right-hand circular'
  });
  const FIG_716 = figPol({
    rx: 1, ry: 2, scale: 48, out: false, travel: 'travels −z, away from you',
    pts: [{ x: 0, y: 2, label: 'ωt = 0', dx: 10, dy: -6 }, { x: 1, y: 0, label: 'ωt = π/2', dx: 10, dy: 16 }, { x: 0, y: -2, label: 'ωt = π', dx: 10, dy: 14 }, { x: -1, y: 0, label: 'ωt = 3π/2', dx: -10, dy: 16, anchor: 'end' }],
    lines: ['Semi-axes: 1 on x, 2 on y.', 'Order: +y, +x, −y, −x.', 'Clockwise seen from +z.', 'Thumb along −z: right hand.', 'Right-hand elliptical'],
    label: 'Ellipse traced by E for homework 7.16, with points at omega t equal to 0, pi over 2, pi and 3 pi over 2, going clockwise'
  });
  const FIG_SLAB = figSlab();
  const FIG_COAT = figSlab({ l1: 'air, η₁ = 377 Ω', l2: 'coating, εr2 = ?', l3: 'panel, εr3 = 6.25', d: 'd = ? mm', label: 'Air, an unknown coating of thickness d, then a panel with relative permittivity 6.25' });
  const FIG_CYCLE = figCycle();
  const FIG_ANGLE = figAngle();

  /* ------------------------------------------------------------------ section */
  EE370.register({
    id: 'waves',
    title: 'Plane waves',
    blurb: R`<p>This is the wildcard slot. Normal incidence has never been on the exams so far, so if a plane-wave question shows up next to the oblique one, this is the most likely form: a wave hits a flat boundary head on, and you find $\Gamma$, $\tau$, every field, and the power split. Most of the points sit in the directions of the reflected wave and in finishing the power part. The slab and the lossy-medium questions are shorter and run on one formula each.</p>`,

    procedures: [
      {
        title: 'Read any plane wave',
        steps: [
          { title: 'Find the travel direction first',
            body: R`<p>Look inside the cosine or the exponent. The space variable that appears there is the axis the wave moves along. A minus sign between $\omega t$ and that variable means travel in the plus direction, and a plus sign means the minus direction. Write the unit vector $\hat{\mathbf{k}}$ down before anything else, because every later step uses it.</p>`,
            tex: [R`\cos(\omega t - kz)\ \leftrightarrow\ e^{-jkz}\ \Rightarrow\ \hat{\mathbf{k}}=+\hat{\mathbf{z}}`, R`\cos(\omega t + kx)\ \leftrightarrow\ e^{+jkx}\ \Rightarrow\ \hat{\mathbf{k}}=-\hat{\mathbf{x}}`] },
          { title: 'Pull out the two numbers: ω and k',
            body: R`<p>The number multiplying $t$ is $\omega$ in rad/s. The number multiplying the space variable is $k$ in rad/m (the course also calls it $\beta$ when there is no loss). These two are tied together by the medium, so you can check one against the other. If the problem gives both and no $\varepsilon_r$, their ratio hands you the speed and from that $\varepsilon_r$.</p>`,
            tex: R`k=\frac{\omega\sqrt{\varepsilon_r}}{c},\qquad u_p=\frac{\omega}{k}=\frac{c}{\sqrt{\varepsilon_r}}` },
          { title: 'Get f, λ and the speed',
            body: R`<p>These are quick and often worth a point each. Frequency comes from $\omega$, wavelength comes from $k$. A wave in a dielectric is slower and shorter than in air by the same factor $\sqrt{\varepsilon_r}$, while its frequency never changes when it crosses a boundary.</p>`,
            tex: R`f=\frac{\omega}{2\pi},\qquad \lambda=\frac{2\pi}{k}=\frac{u_p}{f}` },
          { title: 'Find the impedance of the medium',
            body: R`<p>The intrinsic impedance $\eta$ is the ratio of the $E$ amplitude to the $H$ amplitude. In air it is $120\pi \approx 377\ \Omega$. In a nonmagnetic lossless dielectric you divide by $\sqrt{\varepsilon_r}$. A denser medium has a smaller $\eta$.</p>`,
            tex: R`\eta=\frac{\eta_0}{\sqrt{\varepsilon_r}}=\frac{377}{\sqrt{\varepsilon_r}}\ \Omega,\qquad |E|=\eta\,|H|` },
          { title: 'Get H from E with a cross product',
            body: R`<p>$E$, $H$ and the travel direction are all at right angles to each other. The rule below gives both the size and the direction of $H$ in one line. Do the cross product with the cycle in the picture: going with the arrows gives a plus sign, going against them gives a minus sign.</p>`,
            tex: R`\mathbf{H}=\frac{1}{\eta}\,\hat{\mathbf{k}}\times\mathbf{E}`,
            fig: FIG_CYCLE },
          { title: 'Or get E from H',
            body: R`<p>When the problem hands you $H$ and asks for $E$, use the mirror image of the same rule. Notice the minus sign and that $\eta$ now multiplies. Midterm 2 Problem 4 was this move: size from $|E|=\eta|H|$, direction from the cross product.</p>`,
            tex: R`\mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}` },
          { title: 'Switch between phasor and time domain',
            body: R`<p>To go to the time domain, multiply the phasor by $e^{j\omega t}$ and keep the real part. In practice the exponent goes inside a cosine next to $\omega t$. A factor of $j$ in front of a component adds $90^\circ$ to that component, and $-j$ subtracts $90^\circ$. The vector direction and the amplitude carry over unchanged.</p>`,
            tex: [R`\tilde{\mathbf{E}}=\hat{\mathbf{x}}\,E_0e^{-jkz}\ \leftrightarrow\ \mathbf{E}(z,t)=\hat{\mathbf{x}}\,E_0\cos(\omega t-kz)`, R`j=e^{j\pi/2}:\quad j\,E_0e^{-jkz}\ \leftrightarrow\ E_0\cos(\omega t-kz+90^\circ)=-E_0\sin(\omega t-kz)`] },
          { title: 'Twenty-second check',
            body: R`<p>Before you move on, test the triad. $E$ and $H$ must point along different axes, and neither may point along the travel direction. Then cross them in your head: $\mathbf{E}\times\mathbf{H}$ has to point the way the wave travels. If it points backward, one sign is wrong.</p>`,
            tex: R`\hat{\mathbf{E}}\times\hat{\mathbf{H}}=\hat{\mathbf{k}}` }
        ]
      },
      {
        title: 'Normal incidence, start to finish',
        steps: [
          { title: 'Draw the boundary and three waves',
            body: R`<p>A wave in medium 1 hits a flat boundary head on. Part of it bounces straight back and part goes through. So there are always three waves to write: incident and reflected in medium 1, transmitted in medium 2. Sketch this picture on the exam page before any algebra, with a travel arrow on each wave.</p>`,
            fig: FIG_GENERIC },
          { title: 'Compute both impedances',
            body: R`<p>Everything at the boundary depends on the two impedances and nothing else. Use $\eta = 377/\sqrt{\varepsilon_r}$ for each side. Keeping them as multiples of $\pi$, like $80\pi$ and $60\pi$, makes the next step cleaner because the $\pi$ cancels.</p>`,
            tex: R`\eta_1=\frac{120\pi}{\sqrt{\varepsilon_{r1}}},\qquad \eta_2=\frac{120\pi}{\sqrt{\varepsilon_{r2}}}` },
          { title: 'Reflection and transmission coefficients',
            body: R`<p>These are the same formulas as a transmission line with $Z_0=\eta_1$ and load $\eta_2$. Medium 2 goes first in the numerator. If the wave enters a denser medium, $\eta_2$ is smaller and $\Gamma$ comes out negative. If it enters a lighter medium, $\Gamma$ is positive and $\tau$ is bigger than 1, which is allowed.</p>`,
            tex: R`\Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1},\qquad \tau=1+\Gamma=\frac{2\eta_2}{\eta_2+\eta_1}` },
          { title: 'Write the reflected E',
            body: R`<p>Take the incident $E$ and change two things. Multiply the amplitude by $\Gamma$, and flip the sign in front of the space term so the wave runs backward. It stays in medium 1, so it keeps $k_1$. The vector direction stays the same, and a negative $\Gamma$ takes care of any flip on its own.</p>`,
            tex: R`\mathbf{E}^i=\hat{\mathbf{y}}\,E_0\cos(\omega t-k_1x)\ \Rightarrow\ \mathbf{E}^r=\hat{\mathbf{y}}\,\Gamma E_0\cos(\omega t+k_1x)` },
          { title: 'Write the transmitted E',
            body: R`<p>Take the incident $E$ again and change two different things. Multiply the amplitude by $\tau$, and swap $k_1$ for $k_2$ because the wave is now in medium 2. The frequency $\omega$ never changes across a boundary. The travel direction stays forward.</p>`,
            tex: R`\mathbf{E}^t=\hat{\mathbf{y}}\,\tau E_0\cos(\omega t-k_2x),\qquad k_2=k_1\sqrt{\frac{\varepsilon_{r2}}{\varepsilon_{r1}}}` },
          { title: 'Give each wave its own H',
            body: R`<p>Run $\mathbf{H}=\frac{1}{\eta}\hat{\mathbf{k}}\times\mathbf{E}$ three separate times. Each wave uses its own travel direction and the impedance of the medium it lives in. The reflected wave travels backward, so its $H$ comes out flipped compared with what you would get by copying the incident pattern. Your HW6 8.2 lost this step: the reflected $H$ was written along $\hat{\mathbf{y}}$, the same axis as $E$, which can never happen.</p>`,
            tex: [R`\mathbf{H}^i=\tfrac{1}{\eta_1}(+\hat{\mathbf{x}})\times\mathbf{E}^i,\quad \mathbf{H}^r=\tfrac{1}{\eta_1}(-\hat{\mathbf{x}})\times\mathbf{E}^r,\quad \mathbf{H}^t=\tfrac{1}{\eta_2}(+\hat{\mathbf{x}})\times\mathbf{E}^t`] },
          { title: 'Check the boundary',
            body: R`<p>At the boundary the total tangential $E$ on one side must equal the total on the other, and the same for $H$. With amplitudes only, that is two quick sums. If either sum fails, a sign or an impedance is wrong, and you know before the grader does.</p>`,
            tex: R`E^i_0+E^r_0=E^t_0,\qquad H^i_0+H^r_0=H^t_0\quad(\text{signed amplitudes along the same axis})` },
          { title: 'Do the power part',
            body: R`<p>Average power density of each wave is its own amplitude squared over twice its own impedance, pointing along its own travel direction. The reflected fraction is $|\Gamma|^2$ and the rest goes through. The transmitted $E$ can be larger than the incident $E$ and power is still conserved, because medium 2 then has a larger $\eta$.</p>`,
            tex: [R`S_{av}=\frac{|E_0|^2}{2\eta}`, R`\frac{S^r}{S^i}=|\Gamma|^2,\qquad \frac{S^t}{S^i}=1-|\Gamma|^2=|\tau|^2\,\frac{\eta_1}{\eta_2}`] },
          { title: 'Standing wave in medium 1, if asked',
            body: R`<p>The incident and reflected waves overlap in medium 1 and make a standing-wave pattern, the same as on a mismatched line. The total field there is simply the sum of the two expressions you already wrote. The ratio of the largest to the smallest $E$ amplitude is the standing-wave ratio. With positive $\Gamma$ the maximum sits on the boundary, and with negative $\Gamma$ the minimum does.</p>`,
            tex: R`S=\frac{1+|\Gamma|}{1-|\Gamma|},\qquad |E_1|_{max}=E_0(1+|\Gamma|),\quad |E_1|_{min}=E_0(1-|\Gamma|)` }
        ]
      },
      {
        title: 'A slab is a transmission line',
        steps: [
          { title: 'Translate the picture',
            body: R`<p>Three media in a row behave exactly like a transmission line problem you already know. The middle slab is a line with characteristic impedance $\eta_2$ and length $d$. Medium 3 is the load $\eta_3$. Medium 1 is the feed line with impedance $\eta_1$. Nothing new to learn, only new letters.</p>`,
            fig: FIG_SLAB },
          { title: 'Find the electrical length of the slab',
            body: R`<p>You need $\beta_2 d$, using the wavelength inside the slab and not the one in air. Decide now whether your calculator is in radians or degrees and stay there. A quarter wavelength is $\pi/2$ or $90^\circ$, a half wavelength is $\pi$ or $180^\circ$.</p>`,
            tex: R`\beta_2=\frac{2\pi}{\lambda_2}=\frac{2\pi f\sqrt{\varepsilon_{r2}}}{c},\qquad \lambda_2=\frac{c}{f\sqrt{\varepsilon_{r2}}}` },
          { title: 'Input impedance at the front face',
            body: R`<p>This is the line formula from the first half of the course with the letters swapped. It tells you what the wave in medium 1 sees when it looks into the slab with medium 3 behind it. In general it is a complex number.</p>`,
            tex: R`Z_{in}=\eta_2\,\frac{\eta_3+j\eta_2\tan(\beta_2d)}{\eta_2+j\eta_3\tan(\beta_2d)}` },
          { title: 'Reflection at the front face',
            body: R`<p>Now treat $Z_{in}$ as the load on medium 1. The reflected power fraction is $|\Gamma|^2$ as always. Zero reflection means $Z_{in}=\eta_1$ exactly.</p>`,
            tex: R`\Gamma=\frac{Z_{in}-\eta_1}{Z_{in}+\eta_1}` },
          { title: 'Quarter-wave slab: the matching layer',
            body: R`<p>When the slab is a quarter wavelength thick, the tangent blows up and the formula collapses to $\eta_2^2/\eta_3$. Setting that equal to $\eta_1$ gives the design rule: the slab impedance is the geometric mean of its neighbors. In terms of permittivity the square root moves, so watch which form you write. Any odd number of quarter wavelengths works too.</p>`,
            tex: [R`d=\frac{\lambda_2}{4}\ \Rightarrow\ Z_{in}=\frac{\eta_2^2}{\eta_3}`, R`\Gamma=0\ \Rightarrow\ \eta_2=\sqrt{\eta_1\eta_3}\ \Leftrightarrow\ \varepsilon_{r2}=\sqrt{\varepsilon_{r1}\varepsilon_{r3}}`] },
          { title: 'Half-wave slab: the invisible window',
            body: R`<p>When the slab is a half wavelength thick, the tangent is zero and $Z_{in}=\eta_3$. The slab might as well not be there. If media 1 and 3 are the same, as with a window in air, that means no reflection at all for any slab material.</p>`,
            tex: R`d=\frac{\lambda_2}{2}\ \Rightarrow\ Z_{in}=\eta_3` },
          { title: 'Remember it only works at one frequency',
            body: R`<p>The thickness is a quarter of a wavelength at the design frequency only. Change the frequency and $\beta_2 d$ changes with it. At double the frequency a quarter-wave layer has become a half-wave layer, so it does nothing and the full bare-surface reflection comes back. Exams like to ask this as a last part.</p>`,
            tex: R`\beta_2d\ \text{at}\ 2f\ =\ 2\times\frac{\pi}{2}=\pi\ \Rightarrow\ Z_{in}=\eta_3` }
        ]
      },
      {
        title: 'Polarization and loss in two minutes',
        steps: [
          { title: 'Name the polarization from the two components',
            body: R`<p>Freeze the position at $z=0$ and look at the two perpendicular components of $E$. If they rise and fall together, or exactly opposite, the tip moves on a straight line: linear. If they have equal amplitudes and are a quarter cycle apart, the tip moves on a circle: circular. Anything else is elliptical.</p>`,
            tex: R`\text{in phase or } 180^\circ:\ \text{linear}\qquad \text{equal size and } \pm90^\circ:\ \text{circular}\qquad \text{otherwise: elliptical}` },
          { title: 'Find the handedness with your thumb',
            body: R`<p>Point a thumb along the travel direction. Mark where $E$ points at $t=0$ and where it points a quarter period later. If the fingers of your right hand curl from the first to the second, it is right-handed. If only the left hand works, it is left-handed. The same phasor changes hand when the travel direction reverses, which is why a circular wave swaps hand on reflection.</p>`,
            tex: [R`+z:\ \ \text{RHC}=a(\hat{\mathbf{x}}-j\hat{\mathbf{y}})e^{-jkz},\qquad \text{LHC}=a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{-jkz}`, R`-z:\ \ \text{RHC}=a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{+jkz},\qquad \text{LHC}=a(\hat{\mathbf{x}}-j\hat{\mathbf{y}})e^{+jkz}`],
            fig: FIG_LHC },
          { title: 'Spot a good conductor',
            body: R`<p>A lossy medium shows up as a decaying factor $e^{-\alpha z}$ in front of the usual $e^{-j\beta z}$. If $\sigma/(\omega\varepsilon)$ is much bigger than 1 (the book uses 100), the medium is a good conductor. Then $\alpha$ and $\beta$ are equal and come from one formula. Seeing $\alpha=\beta$ in a given phasor is the same clue read backward.</p>`,
            tex: R`\alpha=\beta=\sqrt{\pi f\mu\sigma},\qquad \delta_s=\frac{1}{\alpha}` },
          { title: 'Impedance of a good conductor',
            body: R`<p>The impedance is now complex with equal real and imaginary parts. Its angle is always $45^\circ$, which means $H$ lags $E$ by an eighth of a cycle. Its magnitude is tiny compared with $377\ \Omega$, so the magnetic field is large for a given electric field.</p>`,
            tex: R`\eta_c=(1+j)\frac{\alpha}{\sigma},\qquad |\eta_c|=\frac{\sqrt{2}\,\alpha}{\sigma},\qquad \theta_\eta=45^\circ` },
          { title: 'Power density in a lossy medium',
            body: R`<p>Two things change from the lossless formula. The field decays as $e^{-\alpha z}$, so the power decays twice as fast, as $e^{-2\alpha z}$. And because $E$ and $H$ are out of step, a factor $\cos\theta_\eta$ appears, the same idea as a power factor in circuits.</p>`,
            tex: R`\mathbf{S}_{av}=\hat{\mathbf{z}}\,\frac{|E_0|^2}{2|\eta_c|}\,e^{-2\alpha z}\cos\theta_\eta` },
          { title: 'Turn decay into decibels',
            body: R`<p>Decibels turn the exponential into a straight line, so depth questions become one division. The power drops $8.68\alpha$ dB for every meter. To lose $N$ dB you need $N/(8.68\alpha)$ meters. A field ratio and the matching power ratio give the same dB number, since fields use $20\log$ and power uses $10\log$.</p>`,
            tex: [R`\text{loss in dB}=10\log_{10}\!\left(e^{2\alpha z}\right)=8.68\,\alpha z`, R`z_{N\,\text{dB}}=\frac{N}{8.68\,\alpha}`] }
        ]
      }
    ],

    traps: [
      R`<b>H along the same axis as E.</b> It can never happen. If your $E$ is along $\hat{\mathbf{y}}$ and your $H$ is too, redo the cross product. This is a common slip in HW6 8.2.`,
      R`<b>Copying the incident H pattern for the reflected wave.</b> The reflected wave travels backward, so run $\hat{\mathbf{k}}\times\mathbf{E}$ again with $\hat{\mathbf{k}}$ reversed. Then check $\mathbf{E}\times\mathbf{H}$ points backward.`,
      R`<b>Using $\eta_1$ for the transmitted H.</b> The transmitted wave lives in medium 2, so divide by $\eta_2$. The reflected wave uses $\eta_1$.`,
      R`<b>Keeping $k_1$ in medium 2.</b> The transmitted phase uses $k_2=k_1\sqrt{\varepsilon_{r2}/\varepsilon_{r1}}$. Only $\omega$ is shared.`,
      R`<b>Thinking $\tau>1$ is an error.</b> Going into a lighter medium gives $\tau>1$. Power is still conserved because $S=|E|^2/2\eta$ and $\eta_2$ is larger. Check with $1-|\Gamma|^2$.`,
      R`<b>Order in Γ.</b> Medium 2 comes first: $(\eta_2-\eta_1)/(\eta_2+\eta_1)$. Denser medium ahead means negative $\Gamma$.`,
      R`<b>Degrees versus radians in $\tan(\beta_2 d)$.</b> $\beta_2 d$ comes out in radians. Either set the calculator to radians or convert first.`,
      R`<b>The word "modulus" for a circular wave.</b> "Modulus 5" can mean the length of the phasor vector, $a\sqrt{2}=5$, so each component is $3.54$. Or it can mean 5 per component. Write one line on the exam saying which reading you took.`,
      R`<b>Field decay versus power decay.</b> Fields fall as $e^{-\alpha z}$, power as $e^{-2\alpha z}$. In dB both give $8.68\,\alpha z$.`
    ],

    sheet: [
      { label: 'Wave numbers', tex: R`k=\frac{\omega\sqrt{\varepsilon_r}}{c},\quad \lambda=\frac{2\pi}{k},\quad u_p=\frac{c}{\sqrt{\varepsilon_r}},\quad \eta=\frac{377}{\sqrt{\varepsilon_r}}`, note: 'nonmagnetic, lossless' },
      { label: 'H from E, E from H', tex: R`\mathbf{H}=\tfrac{1}{\eta}\hat{\mathbf{k}}\times\mathbf{E},\qquad \mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}`, note: 'each wave uses its own k-hat and its own η' },
      { label: 'Cross-product cycle', tex: R`\hat{\mathbf{x}}\times\hat{\mathbf{y}}=\hat{\mathbf{z}},\quad \hat{\mathbf{y}}\times\hat{\mathbf{z}}=\hat{\mathbf{x}},\quad \hat{\mathbf{z}}\times\hat{\mathbf{x}}=\hat{\mathbf{y}}`, note: 'reverse the order, add a minus' },
      { label: 'Phasor to time', tex: R`E_0e^{\mp jkz}\leftrightarrow E_0\cos(\omega t\mp kz),\qquad j\leftrightarrow +90^\circ`, note: 'minus sign: travels +z' },
      { label: 'Normal incidence', tex: R`\Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1},\qquad \tau=1+\Gamma`, note: 'reflected: ×Γ, flip travel, keep k1. Transmitted: ×τ, use k2 and η2' },
      { label: 'Power at a boundary', tex: R`S_{av}=\frac{|E_0|^2}{2\eta},\quad \frac{S^r}{S^i}=|\Gamma|^2,\quad \frac{S^t}{S^i}=1-|\Gamma|^2,\quad S=\frac{1+|\Gamma|}{1-|\Gamma|}` },
      { label: 'Boundary check', tex: R`E^i_0+E^r_0=E^t_0,\qquad H^i_0+H^r_0=H^t_0`, note: 'signed amplitudes along the same axis' },
      { label: 'Slab input impedance', tex: R`Z_{in}=\eta_2\frac{\eta_3+j\eta_2\tan\beta_2d}{\eta_2+j\eta_3\tan\beta_2d},\qquad \Gamma=\frac{Z_{in}-\eta_1}{Z_{in}+\eta_1}` },
      { label: 'Quarter-wave and half-wave slabs', tex: R`\tfrac{\lambda_2}{4}:\ Z_{in}=\frac{\eta_2^2}{\eta_3},\ \ \eta_2=\sqrt{\eta_1\eta_3},\ \ \varepsilon_{r2}=\sqrt{\varepsilon_{r1}\varepsilon_{r3}}\qquad \tfrac{\lambda_2}{2}:\ Z_{in}=\eta_3`, note: 'λ2 = c / (f √εr2)' },
      { label: 'Circular polarization', tex: R`+z:\ \text{RHC}\ (\hat{\mathbf{x}}-j\hat{\mathbf{y}})e^{-jkz},\ \ \text{LHC}\ (\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{-jkz}\qquad -z:\ \text{hands swap}`, note: 'thumb along travel, fingers follow E from t = 0 to a quarter period later' },
      { label: 'Good conductor', tex: R`\alpha=\beta=\sqrt{\pi f\mu\sigma},\quad \delta_s=\frac{1}{\alpha},\quad \eta_c=(1+j)\frac{\alpha}{\sigma}`, note: 'valid when σ/(ωε) > 100. μ0 = 4π × 10⁻⁷' },
      { label: 'Lossy power and dB', tex: R`S_{av}=\frac{|E_0|^2}{2|\eta_c|}e^{-2\alpha z}\cos\theta_\eta,\qquad \text{dB loss}=8.68\,\alpha z`, note: 'power dB = 10 log, field dB = 20 log' }
    ],

    lookup: [
      { label: 'Plane Waves, Step by Step (reading a wave, phasors, H from E, polarization, loss)', url: '../plane-waves-step-by-step/' },
      { label: 'Layers and Oblique Incidence (Week 12 lesson: the three-layer slab)', url: '../layers-oblique-incidence/' },
      { label: 'Plane Waves, Part Five (normal incidence derivation. Dense: look up one step, do not reread)', url: '../plane-waves-5/' }
    ],

    tools: [
      { id: 'waves-ni-check', title: 'Normal incidence number checker',
        mount: function (el) {
          el.innerHTML =
            '<p class="muted" style="font-size:14.5px;margin:0 0 10px">Type the two permittivities and the incident E amplitude. Use it to check a problem after you have worked it on paper.</p>' +
            '<div class="ctrls">' +
            '<label class="ctrl" for="waves-ni-er1"><span>εr of medium 1</span><input type="number" id="waves-ni-er1" value="2.25" min="1" step="0.05"></label>' +
            '<label class="ctrl" for="waves-ni-er2"><span>εr of medium 2</span><input type="number" id="waves-ni-er2" value="4" min="1" step="0.05"></label>' +
            '<label class="ctrl" for="waves-ni-e0"><span>Incident E amplitude (V/m)</span><input type="number" id="waves-ni-e0" value="8" min="0" step="0.5"></label>' +
            '</div><div class="readout" id="waves-ni-out"></div>';
          const q = (id) => el.querySelector('#' + id);
          const fmt = (v) => {
            if (!isFinite(v)) return 'n/a';
            const a = Math.abs(v);
            if (a !== 0 && (a < 0.001 || a >= 100000)) return v.toExponential(3);
            return String(Number(v.toPrecision(4)));
          };
          function run() {
            const e1 = parseFloat(q('waves-ni-er1').value), e2 = parseFloat(q('waves-ni-er2').value), E0 = parseFloat(q('waves-ni-e0').value);
            const out = q('waves-ni-out');
            if (!(e1 >= 1) || !(e2 >= 1) || !(E0 >= 0)) { out.innerHTML = '<div><b>Check the inputs</b><span>εr must be 1 or more</span></div>'; return; }
            const h1 = 120 * Math.PI / Math.sqrt(e1), h2 = 120 * Math.PI / Math.sqrt(e2);
            const G = (h2 - h1) / (h2 + h1), Tt = 1 + G;
            const Er = G * E0, Et = Tt * E0;
            const Si = E0 * E0 / (2 * h1), Sr = Er * Er / (2 * h1), St = Et * Et / (2 * h2);
            const rows = [
              ['η₁ (Ω)', fmt(h1)], ['η₂ (Ω)', fmt(h2)], ['Γ', fmt(G)], ['τ', fmt(Tt)],
              ['Reflected E (V/m)', fmt(Er)], ['Transmitted E (V/m)', fmt(Et)],
              ['|H| incident (mA/m)', fmt(1000 * E0 / h1)], ['|H| reflected (mA/m)', fmt(1000 * Math.abs(Er) / h1)], ['|H| transmitted (mA/m)', fmt(1000 * Et / h2)],
              ['S incident (W/m²)', fmt(Si)], ['S reflected (W/m²)', fmt(Sr)], ['S transmitted (W/m²)', fmt(St)],
              ['Reflected power (%)', fmt(100 * G * G)], ['Transmitted power (%)', fmt(100 * (1 - G * G))],
              ['SWR in medium 1', fmt((1 + Math.abs(G)) / (1 - Math.abs(G)))], ['k₂ / k₁', fmt(Math.sqrt(e2 / e1))]
            ];
            out.innerHTML = rows.map((r) => '<div><b style="text-transform:none">' + r[0] + '</b><span>' + r[1] + '</span></div>').join('');
          }
          ['waves-ni-er1', 'waves-ni-er2', 'waves-ni-e0'].forEach((id) => q(id).addEventListener('input', run));
          run();
        } }
    ],

    problems: [
      /* ============================================================ HW6 8.2 */
      {
        id: 'waves-hw82', kind: 'homework', source: 'HW6 8.2', title: 'Head on into a denser dielectric', minutes: 18, priority: 'core',
        statement: R`<p>Medium 1 has $\varepsilon_{r1}=2.25$ and medium 2 has $\varepsilon_{r2}=4$. Both are nonmagnetic and lossless. A plane wave in medium 1 hits the flat boundary between them at normal incidence. Take the boundary at $x=0$. Its electric field is</p>
$$\mathbf{E}^i=\hat{\mathbf{y}}\,8\cos(6\pi\times10^9\,t-30\pi x)\ \text{V/m}.$$
<ol type="a"><li>Write the time-domain electric and magnetic fields in each of the two media.</li><li>Find the average power density of the incident, reflected and transmitted waves.</li></ol>`,
        fig: FIG_HW82,
        steps: [
          { title: 'Read the incident wave',
            body: R`<p>The space variable is $x$ and the sign in front of it is minus, so the wave travels along $+\hat{\mathbf{x}}$. The number on $t$ gives $\omega=6\pi\times10^9$ rad/s, which is 3 GHz. The number on $x$ gives $k_1=30\pi$ rad/m. The amplitude is 8 V/m along $\hat{\mathbf{y}}$. A quick check that the givens agree: $\omega\sqrt{\varepsilon_{r1}}/c$ should equal $k_1$.</p>`,
            tex: R`k_1=\frac{\omega\sqrt{\varepsilon_{r1}}}{c}=\frac{(6\pi\times10^9)(1.5)}{3\times10^8}=30\pi\ \text{rad/m}\ \checkmark` },
          { title: 'Compute the two impedances',
            body: R`<p>The boundary only cares about $\eta_1$ and $\eta_2$. Divide $120\pi$ by the square root of each permittivity. Leaving them as multiples of $\pi$ keeps the next step to simple fractions.</p>`,
            tex: R`\eta_1=\frac{120\pi}{\sqrt{2.25}}=80\pi=251.3\ \Omega,\qquad \eta_2=\frac{120\pi}{\sqrt{4}}=60\pi=188.5\ \Omega` },
          { title: 'Find Γ and τ',
            body: R`<p>Medium 2 goes first in the numerator. The wave is entering a denser medium, so $\eta_2 \lt \eta_1$ and $\Gamma$ must come out negative. It does. Then $\tau$ is one plus that.</p>`,
            tex: R`\Gamma=\frac{60\pi-80\pi}{60\pi+80\pi}=-\frac{1}{7}=-0.143,\qquad \tau=1+\Gamma=\frac{6}{7}=0.857` },
          { title: 'Incident H',
            body: R`<p>The incident wave travels along $+\hat{\mathbf{x}}$ and its $E$ is along $\hat{\mathbf{y}}$. The cycle gives $\hat{\mathbf{x}}\times\hat{\mathbf{y}}=+\hat{\mathbf{z}}$. The size is the $E$ amplitude over $\eta_1$. The cosine is copied unchanged because $E$ and $H$ of one wave are in step in a lossless medium.</p>`,
            tex: R`\mathbf{H}^i=\hat{\mathbf{z}}\,\frac{8}{80\pi}\cos(6\pi\times10^9t-30\pi x)=\hat{\mathbf{z}}\,31.8\cos(6\pi\times10^9t-30\pi x)\ \text{mA/m}` },
          { title: 'Reflected E',
            body: R`<p>Multiply the amplitude by $\Gamma$ and flip the sign of the $x$ term so the wave runs along $-\hat{\mathbf{x}}$. It is still in medium 1, so $30\pi$ stays. The amplitude is $8\times(-1/7)=-1.14$ V/m, and the minus sign means the reflected $E$ points along $-\hat{\mathbf{y}}$ at the moment the incident one points along $+\hat{\mathbf{y}}$.</p>`,
            tex: R`\mathbf{E}^r=-\hat{\mathbf{y}}\,1.14\cos(6\pi\times10^9t+30\pi x)\ \text{V/m}` },
          { title: 'Reflected H, done with its own cross product',
            body: R`<p>This is the step that is easy to get wrong. The reflected wave travels along $-\hat{\mathbf{x}}$ and its $E$ is along $-\hat{\mathbf{y}}$. Two minus signs: $(-\hat{\mathbf{x}})\times(-\hat{\mathbf{y}})=+\hat{\mathbf{z}}$. So the reflected $H$ points along $+\hat{\mathbf{z}}$, the same way as the incident $H$, with size $1.143/(80\pi)$. It cannot be along $\hat{\mathbf{y}}$, because that is where $E$ already is.</p>`,
            tex: R`\mathbf{H}^r=\frac{1}{\eta_1}(-\hat{\mathbf{x}})\times\mathbf{E}^r=\hat{\mathbf{z}}\,4.55\cos(6\pi\times10^9t+30\pi x)\ \text{mA/m}` },
          { title: 'Transmitted E and H',
            body: R`<p>Multiply the incident amplitude by $\tau$ to get $6.86$ V/m. The wave is now in medium 2, so it needs $k_2$, which is $k_1$ scaled by $\sqrt{4/2.25}=2/1.5$. Its $H$ uses the forward direction again, so it is along $+\hat{\mathbf{z}}$, and the size uses $\eta_2=60\pi$.</p>`,
            tex: [R`k_2=30\pi\cdot\frac{2}{1.5}=40\pi\ \text{rad/m}`, R`\mathbf{E}^t=\hat{\mathbf{y}}\,6.86\cos(6\pi\times10^9t-40\pi x)\ \text{V/m}`, R`\mathbf{H}^t=\hat{\mathbf{z}}\,\frac{6.857}{60\pi}\cos(\cdots)=\hat{\mathbf{z}}\,36.4\cos(6\pi\times10^9t-40\pi x)\ \text{mA/m}`] },
          { title: 'Assemble the answer by medium',
            body: R`<p>The question asks for the fields in each medium, so say it in that form. Medium 1 holds two waves and the field there is their sum. Medium 2 holds only the transmitted wave. Writing this out is what finishes part (a).</p>`,
            tex: [R`x\le0:\ \ \mathbf{E}_1=\hat{\mathbf{y}}\left[8\cos(\omega t-30\pi x)-1.14\cos(\omega t+30\pi x)\right]\ \text{V/m}`, R`x\le0:\ \ \mathbf{H}_1=\hat{\mathbf{z}}\left[31.8\cos(\omega t-30\pi x)+4.55\cos(\omega t+30\pi x)\right]\ \text{mA/m}`, R`x\ge0:\ \ \mathbf{E}_2=\mathbf{E}^t,\quad \mathbf{H}_2=\mathbf{H}^t,\qquad \omega=6\pi\times10^9`] },
          { title: 'Power densities',
            body: R`<p>Each wave gets its own amplitude squared over twice its own impedance, and its own direction. The incident and transmitted waves carry power along $+\hat{\mathbf{x}}$ and the reflected wave along $-\hat{\mathbf{x}}$. The reflected one is small because $|\Gamma|^2=1/49$, about 2 percent.</p>`,
            tex: [R`\mathbf{S}^i_{av}=\hat{\mathbf{x}}\frac{8^2}{2(80\pi)}=\hat{\mathbf{x}}\,0.127\ \text{W/m}^2`, R`\mathbf{S}^r_{av}=-\hat{\mathbf{x}}\,|\Gamma|^2(0.1273)=-\hat{\mathbf{x}}\,2.60\ \text{mW/m}^2`, R`\mathbf{S}^t_{av}=\hat{\mathbf{x}}\frac{6.857^2}{2(60\pi)}=\hat{\mathbf{x}}\,0.125\ \text{W/m}^2`] },
          { title: 'Check the boundary and the power',
            body: R`<p>Three sums, twenty seconds. The $E$ amplitudes on the left must add to the one on the right, the $H$ amplitudes must do the same, and incident power minus reflected power must equal transmitted power. All three close, so the signs and impedances are right. With $H^r$ along $\hat{\mathbf{y}}$ the second sum could not even be written.</p>`,
            tex: [R`8-1.143=6.857\ \checkmark\qquad 31.83+4.55=36.38\ \text{mA/m}\ \checkmark`, R`0.1273-0.0026=0.1247\ \text{W/m}^2\ \checkmark`] }
        ],
        answers: [
          { label: R`$\Gamma$, $\tau$, $k_2$`, value: R`$-1/7$, $6/7$, $40\pi$ rad/m` },
          { label: R`(a) Medium 1, $\mathbf{E}_1$`, value: R`$\hat{\mathbf{y}}\,[8\cos(\omega t-30\pi x)-1.14\cos(\omega t+30\pi x)]$ V/m` },
          { label: R`(a) Medium 1, $\mathbf{H}_1$`, value: R`$\hat{\mathbf{z}}\,[31.8\cos(\omega t-30\pi x)+4.55\cos(\omega t+30\pi x)]$ mA/m` },
          { label: R`(a) Medium 2`, value: R`$\mathbf{E}_2=\hat{\mathbf{y}}\,6.86\cos(\omega t-40\pi x)$ V/m, $\mathbf{H}_2=\hat{\mathbf{z}}\,36.4\cos(\omega t-40\pi x)$ mA/m, with $\omega=6\pi\times10^9$` },
          { label: R`(b) $\mathbf{S}^i_{av}$, $\mathbf{S}^r_{av}$, $\mathbf{S}^t_{av}$`, value: R`$\hat{\mathbf{x}}\,0.127$ W/m², $-\hat{\mathbf{x}}\,2.60$ mW/m², $\hat{\mathbf{x}}\,0.125$ W/m²` }
        ],
        yourWork: R`<p>The values to match: $\Gamma=-1/7$, $\tau=0.857$, $k_2=40\pi$. One real trap: the reflected magnetic field is $+\hat{\mathbf{z}}\,4.55$ mA/m, not along $-\hat{\mathbf{y}}$, which is the same axis as $E$. Also write out the medium 1 totals as incident + reflected, and take care that the incident power direction comes out as $+\hat{\mathbf{x}}$.</p>`
      },

      /* ============================================================ HW6 8.4 */
      {
        id: 'waves-hw84', kind: 'homework', source: 'HW6 8.4', title: 'Circular wave onto a dielectric', minutes: 15, priority: 'core',
        statement: R`<p>A 200 MHz left-hand circularly polarized plane wave in air has an electric field modulus of 5 V/m. It hits a dielectric with $\varepsilon_r=4$ that fills $z\ge0$, at normal incidence.</p>
<ol type="a"><li>Write the phasor of the incident electric field, given that the field is at a positive maximum at $z=0$ and $t=0$.</li><li>Find the reflection and transmission coefficients.</li><li>Write the phasors of the reflected wave, the transmitted wave, and the total field in $z\le0$.</li><li>Find the percentage of the incident average power that is reflected and the percentage that is transmitted.</li></ol>`,
        steps: [
          { title: 'Wave numbers and impedances',
            body: R`<p>Start with the numbers every later part needs. In air $k_1=2\pi f/c$. In the dielectric the wave number is larger by $\sqrt{\varepsilon_r}=2$ and the impedance is smaller by the same factor.</p>`,
            tex: [R`k_1=\frac{2\pi(2\times10^8)}{3\times10^8}=\frac{4\pi}{3}=4.19\ \text{rad/m},\qquad k_2=2k_1=\frac{8\pi}{3}=8.38\ \text{rad/m}`, R`\eta_1=120\pi\ \Omega,\qquad \eta_2=60\pi\ \Omega`] },
          { title: 'Build the left-hand circular phasor',
            body: R`<p>Circular means two equal components a quarter cycle apart, so the vector part is $\hat{\mathbf{x}}\pm j\hat{\mathbf{y}}$. To pick the sign, test $\hat{\mathbf{x}}+j\hat{\mathbf{y}}$. At $t=0$ the field points along $+\hat{\mathbf{x}}$. A quarter period later it points along $-\hat{\mathbf{y}}$. With a thumb along $+\hat{\mathbf{z}}$, only the left hand curls from $+x$ to $-y$. So the plus sign is the left-hand one for travel along $+z$.</p>`,
            tex: R`\tilde{\mathbf{E}}^i=a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})\,e^{-j4\pi z/3}`,
            fig: FIG_LHC },
          { title: 'Decide what "modulus 5" means',
            body: R`<p>There are two readings and they differ by $\sqrt2$. One reading takes the modulus as the length of the phasor vector, $\sqrt{a^2+a^2}=a\sqrt2=5$, so $a=3.54$ V/m. The other takes it as the amplitude of each component, $a=5$ V/m, which is the simpler reading. Both give the same coefficients and percentages. On the exam, write one line saying which reading you are using, then carry $a$ as a symbol as long as you can. "Positive maximum at $z=0$, $t=0$" only says there is no extra phase angle.</p>`,
            tex: R`a\sqrt{2}=5\ \Rightarrow\ a=3.54\ \text{V/m}\quad(\text{vector length})\qquad\text{or}\qquad a=5\ \text{V/m}\quad(\text{per component})` },
          { title: 'Γ and τ',
            body: R`<p>Same two formulas as any normal incidence problem. The wave enters a denser medium, so expect a negative $\Gamma$. The coefficients do not care about polarization at normal incidence, so the $x$ and $y$ components are treated the same way.</p>`,
            tex: R`\Gamma=\frac{60\pi-120\pi}{60\pi+120\pi}=-\frac{1}{3},\qquad \tau=1+\Gamma=\frac{2}{3}` },
          { title: 'Reflected phasor',
            body: R`<p>Multiply by $\Gamma$ and flip the sign of the exponent so it travels along $-z$. The vector part stays $\hat{\mathbf{x}}+j\hat{\mathbf{y}}$. Because the rotation is the same and the travel direction reversed, the reflected wave is right-hand circular. A circular wave always swaps hand when it bounces.</p>`,
            tex: R`\tilde{\mathbf{E}}^r=-\frac{a}{3}(\hat{\mathbf{x}}+j\hat{\mathbf{y}})\,e^{+j4\pi z/3}\ \ \Rightarrow\ \ \frac{a}{3}=1.18\ \text{V/m (book)}\ \text{or}\ 1.67\ \text{V/m}` },
          { title: 'Transmitted phasor',
            body: R`<p>Multiply by $\tau$ and use $k_2$ in the exponent. It keeps traveling along $+z$ with the same vector part, so it is still left-hand circular.</p>`,
            tex: R`\tilde{\mathbf{E}}^t=\frac{2a}{3}(\hat{\mathbf{x}}+j\hat{\mathbf{y}})\,e^{-j8\pi z/3}\ \ \Rightarrow\ \ \frac{2a}{3}=2.36\ \text{V/m (book)}\ \text{or}\ 3.33\ \text{V/m}` },
          { title: 'Total field in air',
            body: R`<p>The region $z\le0$ holds the incident and the reflected wave together. Add the two phasors and factor out the common vector. Do not stop before writing this line, because part (c) asks for it by name.</p>`,
            tex: R`\tilde{\mathbf{E}}_1=a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})\left[e^{-j4\pi z/3}-\tfrac{1}{3}e^{+j4\pi z/3}\right],\qquad z\le0` },
          { title: 'Power percentages',
            body: R`<p>The reflected fraction is $|\Gamma|^2$ and whatever is left is transmitted. Neither depends on $a$, so the modulus question does not touch this part.</p>`,
            tex: R`\frac{S^r_{av}}{S^i_{av}}=\frac{1}{9}=11.1\%,\qquad \frac{S^t_{av}}{S^i_{av}}=1-\frac{1}{9}=\frac{8}{9}=88.9\%` },
          { title: 'Check at the boundary',
            body: R`<p>Put $z=0$ in the total field for air: the bracket becomes $1-\frac13=\frac23$. That equals the transmitted amplitude factor, so tangential $E$ is continuous. A second check on the power: $\tau^2\eta_1/\eta_2=(4/9)(2)=8/9$, which matches the 88.9 percent.</p>`,
            tex: R`a\left(1-\tfrac13\right)=\tfrac{2a}{3}\ \checkmark\qquad \tau^2\frac{\eta_1}{\eta_2}=\frac{4}{9}\cdot2=\frac{8}{9}\ \checkmark` }
        ],
        answers: [
          { label: R`(a) $\tilde{\mathbf{E}}^i$`, value: R`$a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{-j4\pi z/3}$ V/m, with $a=3.54$ (vector-length reading) or $a=5$ (per component)` },
          { label: R`(b) $\Gamma$, $\tau$`, value: R`$-1/3$, $2/3$` },
          { label: R`(c) $\tilde{\mathbf{E}}^r$`, value: R`$-\tfrac{a}{3}(\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{+j4\pi z/3}$: amplitude $1.18$ or $1.67$ V/m` },
          { label: R`(c) $\tilde{\mathbf{E}}^t$`, value: R`$\tfrac{2a}{3}(\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{-j8\pi z/3}$: amplitude $2.36$ or $3.33$ V/m` },
          { label: R`(c) Total in $z\le0$`, value: R`$a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})\left[e^{-j4\pi z/3}-\tfrac13e^{+j4\pi z/3}\right]$ V/m` },
          { label: R`(d) Reflected, transmitted`, value: R`$11.1\%$, $88.9\%$` }
        ],
        yourWork: R`<p>The procedure: the left-hand phasor $(\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{-jkz}$, $\Gamma=-1/3$, $\tau=2/3$, the flipped exponent on the reflected wave, $k_2$ on the transmitted wave, the total field and both percentages. The one open point is the amplitude: 5 V/m per component, versus the vector-length reading, which gives $5/\sqrt2=3.54$. Reflected and transmitted amplitudes ($5/3$ and $10/3$) follow the per-component reading.</p>`
      },

      /* ============================================================ HW7 8.9 */
      {
        id: 'waves-hw89', kind: 'homework', source: 'HW7 8.9', title: 'Slab that reflects nothing', minutes: 12, priority: 'core',
        statement: R`<p>Three lossless, nonmagnetic dielectrics sit in a row. Medium 1 ($\varepsilon_{r1}$) fills $z \lt -d$, medium 2 ($\varepsilon_{r2}$) is a slab from $z=-d$ to $z=0$, and medium 3 ($\varepsilon_{r3}$) fills $z>0$. A wave in medium 1 hits the face at $z=-d$ at normal incidence. What combination of $\varepsilon_{r2}$ and $d$ gives no reflection? Answer in terms of $\varepsilon_{r1}$, $\varepsilon_{r3}$ and the frequency $f$.</p>`,
        fig: FIG_SLAB,
        steps: [
          { title: 'Turn it into a line problem',
            body: R`<p>The slab is a transmission line with $Z_0=\eta_2$ and length $d$. Medium 3 is its load, $\eta_3$. Medium 1 is the feed line, $\eta_1$. Once you say this, the rest is the quarter-wave transformer from the Smith chart unit, done with algebra.</p>`,
            tex: R`Z_0\to\eta_2,\qquad Z_L\to\eta_3,\qquad l\to d,\qquad \beta\to\beta_2` },
          { title: 'State the goal as an equation',
            body: R`<p>No reflection means $\Gamma=0$ at the front face. Since $\Gamma=(Z_{in}-\eta_1)/(Z_{in}+\eta_1)$, that happens only when the input impedance looking into the slab equals $\eta_1$. So the whole problem is: make $Z_{in}=\eta_1$.</p>`,
            tex: R`\Gamma\big|_{z=-d}=\frac{Z_{in}-\eta_1}{Z_{in}+\eta_1}=0\ \Rightarrow\ Z_{in}=\eta_1` },
          { title: 'Write Zin and pick the thickness that simplifies it',
            body: R`<p>The general $Z_{in}$ is complex, and $\eta_1$ is real. The clean way to get a real answer that differs from $\eta_3$ is to make the tangent infinite, which happens when $\beta_2d$ is $\pi/2$. Then only the tangent terms survive and they cancel to leave $\eta_2^2/\eta_3$.</p>`,
            tex: [R`Z_{in}=\eta_2\,\frac{\eta_3+j\eta_2\tan(\beta_2d)}{\eta_2+j\eta_3\tan(\beta_2d)}`, R`\beta_2d=\frac{\pi}{2}\ \Rightarrow\ Z_{in}=\eta_2\frac{j\eta_2}{j\eta_3}=\frac{\eta_2^2}{\eta_3}`] },
          { title: 'Match it to medium 1',
            body: R`<p>Set that result equal to $\eta_1$. The slab impedance has to be the geometric mean of the two outer impedances. This is the same rule as the quarter-wave transformer, $Z_{01}=\sqrt{Z_0Z_L}$.</p>`,
            tex: R`\frac{\eta_2^2}{\eta_3}=\eta_1\ \Rightarrow\ \eta_2^2=\eta_1\eta_3` },
          { title: 'Convert impedances to permittivities',
            body: R`<p>The answer has to be in terms of $\varepsilon_r$. Substitute $\eta_i=\eta_0/\sqrt{\varepsilon_{ri}}$ in each spot. The $\eta_0^2$ cancels from both sides. Notice that squaring $\eta_2$ removes its square root, so $\varepsilon_{r2}$ ends up as a square root of the product, with no fourth root.</p>`,
            tex: R`\frac{\eta_0^2}{\varepsilon_{r2}}=\frac{\eta_0^2}{\sqrt{\varepsilon_{r1}\varepsilon_{r3}}}\ \Rightarrow\ \varepsilon_{r2}=\sqrt{\varepsilon_{r1}\varepsilon_{r3}}` },
          { title: 'Solve for the thickness',
            body: R`<p>The tangent is infinite at $\pi/2$ and again every $\pi$ after that, so $\beta_2d=(2n+1)\pi/2$ with $n=0,1,2,\dots$ Use $\beta_2=2\pi f\sqrt{\varepsilon_{r2}}/c$ and solve for $d$. Then replace $\sqrt{\varepsilon_{r2}}$ using the last step, which is where the fourth root appears. The thinnest slab is $n=0$, one quarter of the wavelength inside the slab.</p>`,
            tex: [R`\frac{2\pi f\sqrt{\varepsilon_{r2}}}{c}\,d=\frac{(2n+1)\pi}{2}\ \Rightarrow\ d=\frac{(2n+1)\,c}{4f\sqrt{\varepsilon_{r2}}}`, R`d=\frac{(2n+1)\,c}{4f\,(\varepsilon_{r1}\varepsilon_{r3})^{1/4}},\qquad n=0,1,2,\dots`] },
          { title: 'Test it with numbers',
            body: R`<p>A symbolic answer is easy to get slightly wrong, so plug in a case. Take air, then a slab, then $\varepsilon_{r3}=4$, at 3 GHz. The formulas give $\varepsilon_{r2}=2$ and $d=17.7$ mm. Putting those back into $Z_{in}$ gives $377\ \Omega$, which is $\eta_1$, so $\Gamma=0$. One more fact for completeness: if media 1 and 3 are identical, a half-wave slab of any material also gives no reflection.</p>`,
            tex: R`\varepsilon_{r2}=\sqrt{1\cdot4}=2,\quad d=\frac{3\times10^8}{4(3\times10^9)\sqrt2}=17.7\ \text{mm},\quad Z_{in}=\frac{(377/\sqrt2)^2}{377/2}=377\ \Omega\ \checkmark` }
        ],
        answers: [
          { label: R`$\varepsilon_{r2}$`, value: R`$\sqrt{\varepsilon_{r1}\varepsilon_{r3}}$` },
          { label: R`$d$`, value: R`$\dfrac{(2n+1)\,c}{4f\,(\varepsilon_{r1}\varepsilon_{r3})^{1/4}}$, $n=0,1,2,\dots$ (thinnest: $\lambda_2/4$)` }
        ],
        yourWork: R`<p>The derivation: $Z_{in}=\eta_1$, the quarter-wave limit $\eta_2^2/\eta_3$, $\varepsilon_{r2}=\sqrt{\varepsilon_{r1}\varepsilon_{r3}}$ and the final $d$. Two small writing slips to avoid: the thickness condition should start at $n=0$, not $n=1$, and the phase condition is $(2n+1)\pi/2$, not $2(n+1)\pi/2$.</p>`
      },

      /* ============================================================ HW6 7.35 */
      {
        id: 'waves-hw735', kind: 'homework', source: 'HW6 7.35', title: 'Wave sinking into water', minutes: 12, priority: 'core',
        statement: R`<p>A uniform plane wave travels straight down into water. Take $\hat{\mathbf{z}}$ pointing down with $z=0$ at the surface. Its electric field phasor is</p>
$$\tilde{\mathbf{E}}=\hat{\mathbf{x}}\,5\,e^{-0.2z}e^{-j0.2z}\ \text{V/m},$$
<p>and the water has $\sigma=4$ S/m.</p>
<ol type="a"><li>Write an expression for the average power density.</li><li>Find the attenuation rate.</li><li>Find the depth at which the power density has dropped by 40 dB.</li></ol>`,
        steps: [
          { title: 'Read α and β off the phasor',
            body: R`<p>The real exponent is the decay and the imaginary exponent is the phase. So $\alpha=0.2$ Np/m, $\beta=0.2$ rad/m and $E_0=5$ V/m. The two being equal is the fingerprint of a good conductor, which tells you which impedance formula to use next.</p>`,
            tex: R`\tilde{\mathbf{E}}=\hat{\mathbf{x}}E_0e^{-\alpha z}e^{-j\beta z}\ \Rightarrow\ E_0=5,\quad \alpha=\beta=0.2` },
          { title: 'Impedance of the water',
            body: R`<p>For a good conductor the impedance is $(1+j)\alpha/\sigma$. You need two things from it for the power formula: its magnitude and its angle. Equal real and imaginary parts always give $45^\circ$.</p>`,
            tex: R`\eta_c=(1+j)\frac{0.2}{4}=0.05+j0.05\ \Omega,\qquad |\eta_c|=0.0707\ \Omega,\qquad \theta_\eta=45^\circ` },
          { title: 'Average power density',
            body: R`<p>Use the lossy version of the power formula. The power decays with $2\alpha$ in the exponent because power goes as the field squared. The cosine of the impedance angle is there because $E$ and $H$ are $45^\circ$ out of step. The wave carries power downward, along $+\hat{\mathbf{z}}$.</p>`,
            tex: [R`\mathbf{S}_{av}=\hat{\mathbf{z}}\,\frac{|E_0|^2}{2|\eta_c|}\,e^{-2\alpha z}\cos\theta_\eta=\hat{\mathbf{z}}\,\frac{25}{2(0.0707)}\,e^{-0.4z}\cos45^\circ`, R`\mathbf{S}_{av}=\hat{\mathbf{z}}\,125\,e^{-0.4z}\ \text{W/m}^2`] },
          { title: 'Attenuation rate in dB per meter',
            body: R`<p>Ask how many dB the power loses over one meter. Over 1 m the power is multiplied by $e^{-2\alpha}$, and ten times the log of that is $-8.68\alpha$. The minus sign just says it is a loss. Quote it as 1.74 dB/m of attenuation.</p>`,
            tex: R`10\log_{10}\!\left(e^{-2\alpha}\right)=-8.68\,\alpha=-8.68(0.2)=-1.74\ \text{dB/m}` },
          { title: 'Depth for a 40 dB drop',
            body: R`<p>In dB the loss grows in a straight line with depth, so divide the total loss you want by the loss per meter. This is the whole reason to convert to dB first.</p>`,
            tex: R`z=\frac{40\ \text{dB}}{1.737\ \text{dB/m}}=23.0\ \text{m}` },
          { title: 'Check against the exponential',
            body: R`<p>40 dB is a power factor of $10^{-4}$. Put the depth back in: $e^{-0.4\times23.03}$ should be $10^{-4}$, and it is. So at 23 m the power density is $125\times10^{-4}=0.0125$ W/m². The skin depth is $1/\alpha=5$ m, so 23 m is about 4.6 skin depths, a sensible size.</p>`,
            tex: R`e^{-0.4(23.03)}=1.0\times10^{-4}\ \checkmark\qquad S_{av}(23\ \text{m})=0.0125\ \text{W/m}^2` }
        ],
        answers: [
          { label: R`(a) $\mathbf{S}_{av}$`, value: R`$\hat{\mathbf{z}}\,125\,e^{-0.4z}$ W/m²` },
          { label: R`(b) Attenuation rate`, value: R`$-1.74$ dB/m (a loss of 1.74 dB per meter)` },
          { label: R`(c) Depth for 40 dB`, value: R`$23.0$ m` }
        ],
        yourWork: R`<p>The results: $\eta_c=0.05+j0.05$, the $45^\circ$ angle, $125\,e^{-0.4z}$ W/m², $-1.737$ dB/m and 23.03 m. Redo it cold once so the $\cos\theta_\eta$ factor and the $2\alpha$ in the exponent come from memory.</p>`
      },

      /* ============================================================ V1 */
      {
        id: 'waves-v1', kind: 'variant', source: 'Like HW6 8.2', title: 'Out of a dielectric into air', minutes: 18, priority: 'core',
        statement: R`<p>The region $z \lt 0$ is a lossless, nonmagnetic dielectric with $\varepsilon_r=4$. The region $z>0$ is air. A plane wave in the dielectric hits the boundary at normal incidence with</p>
$$\mathbf{E}^i=\hat{\mathbf{y}}\,9\cos(3\pi\times10^9\,t-20\pi z)\ \text{V/m}.$$
<ol type="a"><li>Find $\Gamma$ and $\tau$.</li><li>Write the time-domain $\mathbf{E}$ and $\mathbf{H}$ of the incident, reflected and transmitted waves (six fields).</li><li>Find the average power density of each wave and the percentages reflected and transmitted.</li><li>Find the standing-wave ratio in the dielectric and the largest and smallest $E$ amplitude there.</li></ol>`,
        fig: FIG_V1,
        steps: [
          { title: 'Read the incident wave',
            body: R`<p>The space variable is $z$ with a minus sign, so the wave travels along $+\hat{\mathbf{z}}$. From the numbers, $\omega=3\pi\times10^9$ rad/s (1.5 GHz), $k_1=20\pi$ rad/m and the amplitude is 9 V/m along $\hat{\mathbf{y}}$. The check $\omega\sqrt{\varepsilon_r}/c$ gives $20\pi$, so the givens agree.</p>`,
            tex: R`k_1=\frac{(3\pi\times10^9)(2)}{3\times10^8}=20\pi\ \text{rad/m}\ \checkmark` },
          { title: 'Impedances, Γ and τ',
            body: R`<p>This time the wave leaves the dense medium, so $\eta_2$ is the bigger one and $\Gamma$ is positive. That also makes $\tau$ larger than 1. Nothing is wrong with that, and the power part will show why.</p>`,
            tex: [R`\eta_1=\frac{120\pi}{2}=60\pi=188.5\ \Omega,\qquad \eta_2=120\pi=377\ \Omega`, R`\Gamma=\frac{120\pi-60\pi}{120\pi+60\pi}=+\frac13,\qquad \tau=1+\Gamma=\frac43`] },
          { title: 'Incident H',
            body: R`<p>Travel is along $+\hat{\mathbf{z}}$ and $E$ is along $\hat{\mathbf{y}}$. Going from $z$ to $y$ runs against the cycle, so $\hat{\mathbf{z}}\times\hat{\mathbf{y}}=-\hat{\mathbf{x}}$. The incident $H$ points along $-\hat{\mathbf{x}}$ with size $9/(60\pi)$.</p>`,
            tex: R`\mathbf{H}^i=-\hat{\mathbf{x}}\,\frac{9}{60\pi}\cos(3\pi\times10^9t-20\pi z)=-\hat{\mathbf{x}}\,47.7\cos(3\pi\times10^9t-20\pi z)\ \text{mA/m}` },
          { title: 'Reflected E and H',
            body: R`<p>For $E$: multiply by $\Gamma=1/3$ to get 3 V/m, and flip the sign of the $z$ term. For $H$: the travel direction is now $-\hat{\mathbf{z}}$, and $(-\hat{\mathbf{z}})\times\hat{\mathbf{y}}=+\hat{\mathbf{x}}$. So the reflected $H$ points opposite to the incident $H$, while the reflected $E$ points the same way as the incident $E$. Divide by $\eta_1$, since the wave is still in the dielectric.</p>`,
            tex: [R`\mathbf{E}^r=\hat{\mathbf{y}}\,3\cos(3\pi\times10^9t+20\pi z)\ \text{V/m}`, R`\mathbf{H}^r=+\hat{\mathbf{x}}\,\frac{3}{60\pi}\cos(\cdots)=\hat{\mathbf{x}}\,15.9\cos(3\pi\times10^9t+20\pi z)\ \text{mA/m}`] },
          { title: 'Transmitted E and H',
            body: R`<p>Multiply by $\tau=4/3$ to get 12 V/m. In air the wave number drops to $k_2=k_1/\sqrt4=10\pi$, so the wavelength doubles. The wave still travels along $+\hat{\mathbf{z}}$, so $H$ is along $-\hat{\mathbf{x}}$ again, and now you divide by $\eta_2=120\pi$.</p>`,
            tex: [R`\mathbf{E}^t=\hat{\mathbf{y}}\,12\cos(3\pi\times10^9t-10\pi z)\ \text{V/m}`, R`\mathbf{H}^t=-\hat{\mathbf{x}}\,\frac{12}{120\pi}\cos(\cdots)=-\hat{\mathbf{x}}\,31.8\cos(3\pi\times10^9t-10\pi z)\ \text{mA/m}`] },
          { title: 'Power densities and percentages',
            body: R`<p>Each wave: its amplitude squared over twice its own impedance. The transmitted $E$ is bigger than the incident $E$, yet its power is smaller, because air has twice the impedance. The reflected share is $|\Gamma|^2=1/9$.</p>`,
            tex: [R`\mathbf{S}^i_{av}=\hat{\mathbf{z}}\frac{81}{2(60\pi)}=\hat{\mathbf{z}}\,0.215\ \text{W/m}^2,\qquad \mathbf{S}^r_{av}=-\hat{\mathbf{z}}\frac{9}{2(60\pi)}=-\hat{\mathbf{z}}\,0.0239\ \text{W/m}^2`, R`\mathbf{S}^t_{av}=\hat{\mathbf{z}}\frac{144}{2(120\pi)}=\hat{\mathbf{z}}\,0.191\ \text{W/m}^2`, R`\text{reflected}=11.1\%,\qquad \text{transmitted}=88.9\%`] },
          { title: 'Standing wave in the dielectric',
            body: R`<p>The incident and reflected waves overlap for $z \lt 0$. The standing-wave ratio depends only on $|\Gamma|$. The largest amplitude is where the two add, the smallest where they subtract. Since $\Gamma$ is positive, the maximum sits right on the boundary, which fits: the 12 V/m there equals the transmitted amplitude.</p>`,
            tex: R`S=\frac{1+\frac13}{1-\frac13}=2,\qquad |E_1|_{max}=9\left(1+\tfrac13\right)=12\ \text{V/m},\qquad |E_1|_{min}=9\left(1-\tfrac13\right)=6\ \text{V/m}` },
          { title: 'Check the boundary and the power',
            body: R`<p>Signed amplitudes along $\hat{\mathbf{y}}$ for $E$ and along $\hat{\mathbf{x}}$ for $H$ must match across $z=0$. Then incident minus reflected power must equal transmitted power. All three close.</p>`,
            tex: [R`9+3=12\ \checkmark\qquad -47.75+15.92=-31.83\ \text{mA/m}\ \checkmark`, R`0.2149-0.0239=0.1910\ \text{W/m}^2\ \checkmark`] }
        ],
        answers: [
          { label: R`(a) $\Gamma$, $\tau$`, value: R`$+1/3$, $4/3$` },
          { label: R`(b) Incident`, value: R`$\mathbf{E}^i=\hat{\mathbf{y}}\,9\cos(\omega t-20\pi z)$ V/m, $\mathbf{H}^i=-\hat{\mathbf{x}}\,47.7\cos(\omega t-20\pi z)$ mA/m` },
          { label: R`(b) Reflected`, value: R`$\mathbf{E}^r=\hat{\mathbf{y}}\,3\cos(\omega t+20\pi z)$ V/m, $\mathbf{H}^r=+\hat{\mathbf{x}}\,15.9\cos(\omega t+20\pi z)$ mA/m` },
          { label: R`(b) Transmitted`, value: R`$\mathbf{E}^t=\hat{\mathbf{y}}\,12\cos(\omega t-10\pi z)$ V/m, $\mathbf{H}^t=-\hat{\mathbf{x}}\,31.8\cos(\omega t-10\pi z)$ mA/m, with $\omega=3\pi\times10^9$` },
          { label: R`(c) Power densities`, value: R`$\hat{\mathbf{z}}\,0.215$, $-\hat{\mathbf{z}}\,0.0239$, $\hat{\mathbf{z}}\,0.191$ W/m². Reflected $11.1\%$, transmitted $88.9\%$` },
          { label: R`(d) SWR, $|E_1|_{max}$, $|E_1|_{min}$`, value: R`$2$, $12$ V/m, $6$ V/m` }
        ]
      },

      /* ============================================================ V2 */
      {
        id: 'waves-v2', kind: 'variant', source: 'Like HW7 8.9', title: 'Design an anti-reflection coating', minutes: 15, priority: 'core',
        statement: R`<p>A 6 GHz plane wave in air hits a thick dielectric panel with $\varepsilon_r=6.25$ at normal incidence. Everything is lossless and nonmagnetic.</p>
<ol type="a"><li>What percentage of the power reflects off the bare panel?</li><li>Choose the permittivity and the thinnest thickness, in mm, of a coating that removes the reflection at 6 GHz.</li><li>Confirm that the input impedance at the front of the coating equals the impedance of air.</li><li>The coated panel is then used at 12 GHz. Find $\Gamma$ and the percentage of power reflected.</li></ol>`,
        fig: FIG_COAT,
        steps: [
          { title: 'Bare panel first',
            body: R`<p>Without a coating this is plain two-medium normal incidence. Air is medium 1 and the panel is the far medium, which the slab formulas call medium 3. The panel is much denser than air, so a good share bounces back.</p>`,
            tex: [R`\eta_1=377\ \Omega,\qquad \eta_3=\frac{377}{\sqrt{6.25}}=150.8\ \Omega`, R`\Gamma=\frac{150.8-377}{150.8+377}=-\frac37=-0.429,\qquad |\Gamma|^2=18.4\%`] },
          { title: 'Pick the coating permittivity',
            body: R`<p>A quarter-wave matching layer needs an impedance equal to the geometric mean of its neighbors. In permittivity terms that is the square root of the product. Check the choice by squaring $\eta_2$ and comparing with $\eta_1\eta_3$.</p>`,
            tex: [R`\varepsilon_{r2}=\sqrt{(1)(6.25)}=2.5,\qquad \eta_2=\frac{377}{\sqrt{2.5}}=238.4\ \Omega`, R`\eta_2^2=56{,}850\ \Omega^2=\eta_1\eta_3\ \checkmark`] },
          { title: 'Pick the thickness',
            body: R`<p>The layer must be a quarter of the wavelength inside the coating, not in air. At 6 GHz the wavelength in air is 50 mm. Inside the coating it shrinks by $\sqrt{2.5}$. A quarter of that is the thinnest layer that works.</p>`,
            tex: R`\lambda_2=\frac{50\ \text{mm}}{\sqrt{2.5}}=31.62\ \text{mm},\qquad d=\frac{\lambda_2}{4}=7.91\ \text{mm}` },
          { title: 'Confirm Zin at 6 GHz',
            body: R`<p>With $\beta_2d=90^\circ$ the tangent is infinite and the slab formula reduces to $\eta_2^2/\eta_3$. That comes out to $377\ \Omega$, the impedance of air. The wave in air sees no change at the front face, so nothing reflects.</p>`,
            tex: R`Z_{in}=\frac{\eta_2^2}{\eta_3}=\frac{238.4^2}{150.8}=377\ \Omega=\eta_1\ \Rightarrow\ \Gamma=0` },
          { title: 'Now double the frequency',
            body: R`<p>The coating is still 7.91 mm thick, yet the wavelength inside it has halved. So the same layer is now half a wavelength, $\beta_2d=180^\circ$, and the tangent is zero. The slab formula returns $Z_{in}=\eta_3$: the coating has become invisible and the wave sees the bare panel again.</p>`,
            tex: [R`\beta_2d=2\times90^\circ=180^\circ\ \Rightarrow\ \tan(\beta_2d)=0\ \Rightarrow\ Z_{in}=\eta_3=150.8\ \Omega`, R`\Gamma=\frac{150.8-377}{150.8+377}=-\frac37=-0.429,\qquad |\Gamma|^2=18.4\%`] },
          { title: 'Sanity check and meaning',
            body: R`<p>The answers at 6 GHz and 12 GHz bracket the two extremes: perfect match and no help at all. That is what you should expect from a layer tuned to one frequency. It would match again at 18 GHz, where it is three quarter wavelengths thick. Also check units: millimeters at gigahertz frequencies is the right scale.</p>`,
            tex: R`f=6\ \text{GHz}:\ 0\%\qquad f=12\ \text{GHz}:\ 18.4\%\qquad f=18\ \text{GHz}:\ 0\%` }
        ],
        answers: [
          { label: R`(a) Bare panel`, value: R`$\Gamma=-3/7$, $18.4\%$ reflected` },
          { label: R`(b) Coating`, value: R`$\varepsilon_{r2}=2.5$, $d=7.91$ mm` },
          { label: R`(c) $Z_{in}$ at 6 GHz`, value: R`$377\ \Omega=\eta_1$, so $\Gamma=0$` },
          { label: R`(d) At 12 GHz`, value: R`$Z_{in}=150.8\ \Omega$, $\Gamma=-3/7=-0.429$, $18.4\%$ reflected` }
        ]
      },

      /* ============================================================ V3 */
      {
        id: 'waves-v3', kind: 'variant', source: 'Like Midterm 2 P4', title: 'H given at an angle, find E', minutes: 12, priority: 'core',
        statement: R`<p>A plane wave travels in a lossless, nonmagnetic dielectric with $\varepsilon_r=2.25$. Its magnetic field phasor is</p>
$$\tilde{\mathbf{H}}=\hat{\mathbf{y}}\,20\,e^{-j\pi(0.6x+0.8z)}\ \text{mA/m}.$$
<ol type="a"><li>Find the unit vector along the travel direction and its angle from the $z$ axis.</li><li>Find $k$, $\lambda$ and $f$.</li><li>Find the electric field phasor $\tilde{\mathbf{E}}$.</li><li>Write $\mathbf{E}(x,z,t)$.</li><li>Find the average power density vector.</li></ol>`,
        fig: FIG_ANGLE,
        steps: [
          { title: 'Read the wave vector from the exponent',
            body: R`<p>When two space variables appear, the exponent is $-j(k_xx+k_zz)$ and the numbers in front of $x$ and $z$ are the components of the wave vector. Here $k_x=0.6\pi$ and $k_z=0.8\pi$. The length of that vector is $k$, and dividing by the length gives the unit vector. The angle from the $z$ axis comes from the two components.</p>`,
            tex: [R`k=\pi\sqrt{0.6^2+0.8^2}=\pi\ \text{rad/m},\qquad \hat{\mathbf{k}}=0.6\,\hat{\mathbf{x}}+0.8\,\hat{\mathbf{z}}`, R`\theta=\tan^{-1}\!\left(\frac{0.6}{0.8}\right)=36.9^\circ\ \text{from the } z \text{ axis}`] },
          { title: 'Wavelength and frequency',
            body: R`<p>Wavelength comes from $k$. For the frequency you need the speed in this dielectric, which is $c$ divided by $\sqrt{2.25}=1.5$. Then $f=u_p/\lambda$. You will need $\omega$ for the time-domain answer, so write it now.</p>`,
            tex: R`\lambda=\frac{2\pi}{\pi}=2\ \text{m},\qquad u_p=\frac{3\times10^8}{1.5}=2\times10^8\ \text{m/s},\qquad f=\frac{u_p}{\lambda}=100\ \text{MHz},\qquad \omega=2\pi\times10^8` },
          { title: 'Size of E',
            body: R`<p>The amplitudes are tied by the impedance of the medium, $|E|=\eta|H|$. Compute $\eta$ for $\varepsilon_r=2.25$ and convert the 20 mA/m to amperes before multiplying.</p>`,
            tex: R`\eta=\frac{377}{1.5}=251.3\ \Omega,\qquad |E|=(251.3)(0.020)=5.03\ \text{V/m}` },
          { title: 'Direction of E',
            body: R`<p>Use $\mathbf{E}=-\eta\,\hat{\mathbf{k}}\times\mathbf{H}$. Do the cross product one term at a time with the cycle: $\hat{\mathbf{x}}\times\hat{\mathbf{y}}=\hat{\mathbf{z}}$ and $\hat{\mathbf{z}}\times\hat{\mathbf{y}}=-\hat{\mathbf{x}}$. Then apply the minus sign out front. The result lies in the $x$-$z$ plane, at a right angle to the travel direction.</p>`,
            tex: [R`\hat{\mathbf{k}}\times\hat{\mathbf{y}}=0.6(\hat{\mathbf{x}}\times\hat{\mathbf{y}})+0.8(\hat{\mathbf{z}}\times\hat{\mathbf{y}})=0.6\,\hat{\mathbf{z}}-0.8\,\hat{\mathbf{x}}`, R`\hat{\mathbf{E}}=-(0.6\,\hat{\mathbf{z}}-0.8\,\hat{\mathbf{x}})=0.8\,\hat{\mathbf{x}}-0.6\,\hat{\mathbf{z}}`] },
          { title: 'Write the phasor',
            body: R`<p>Multiply the unit direction by the size, and copy the exponent from $H$ unchanged. $E$ and $H$ of one wave always share the same phase factor in a lossless medium.</p>`,
            tex: R`\tilde{\mathbf{E}}=5.03\,(0.8\,\hat{\mathbf{x}}-0.6\,\hat{\mathbf{z}})\,e^{-j\pi(0.6x+0.8z)}=(4.02\,\hat{\mathbf{x}}-3.02\,\hat{\mathbf{z}})\,e^{-j\pi(0.6x+0.8z)}\ \text{V/m}` },
          { title: 'Go to the time domain',
            body: R`<p>The phasor has no $j$ in front, so the amplitude vector is real and the exponent drops straight into a cosine next to $\omega t$. Keep both space terms with their minus signs.</p>`,
            tex: R`\mathbf{E}(x,z,t)=(4.02\,\hat{\mathbf{x}}-3.02\,\hat{\mathbf{z}})\cos(2\pi\times10^8\,t-0.6\pi x-0.8\pi z)\ \text{V/m}` },
          { title: 'Average power density',
            body: R`<p>The size is $|E|^2/2\eta$ and the direction is the travel direction. If a vector answer is wanted, multiply the size by the components of $\hat{\mathbf{k}}$.</p>`,
            tex: [R`S_{av}=\frac{5.027^2}{2(251.3)}=50.3\ \text{mW/m}^2`, R`\mathbf{S}_{av}=50.3\,(0.6\,\hat{\mathbf{x}}+0.8\,\hat{\mathbf{z}})=(30.2\,\hat{\mathbf{x}}+40.2\,\hat{\mathbf{z}})\ \text{mW/m}^2`] },
          { title: 'Check the triad',
            body: R`<p>Two dot-and-cross checks catch nearly every sign error here. $E$ must be perpendicular to the travel direction, so their dot product is zero. And $\mathbf{E}\times\mathbf{H}$ must point along $\hat{\mathbf{k}}$. Both hold, and the amplitude ratio is $\eta$ by construction.</p>`,
            tex: [R`\hat{\mathbf{E}}\cdot\hat{\mathbf{k}}=(0.8)(0.6)+(-0.6)(0.8)=0\ \checkmark`, R`(0.8\,\hat{\mathbf{x}}-0.6\,\hat{\mathbf{z}})\times\hat{\mathbf{y}}=0.8\,\hat{\mathbf{z}}+0.6\,\hat{\mathbf{x}}=\hat{\mathbf{k}}\ \checkmark`] }
        ],
        answers: [
          { label: R`(a) $\hat{\mathbf{k}}$, angle`, value: R`$0.6\,\hat{\mathbf{x}}+0.8\,\hat{\mathbf{z}}$, $36.9^\circ$ from the $z$ axis` },
          { label: R`(b) $k$, $\lambda$, $f$`, value: R`$\pi$ rad/m, $2$ m, $100$ MHz` },
          { label: R`(c) $\tilde{\mathbf{E}}$`, value: R`$(4.02\,\hat{\mathbf{x}}-3.02\,\hat{\mathbf{z}})\,e^{-j\pi(0.6x+0.8z)}$ V/m` },
          { label: R`(d) $\mathbf{E}(x,z,t)$`, value: R`$(4.02\,\hat{\mathbf{x}}-3.02\,\hat{\mathbf{z}})\cos(2\pi\times10^8t-0.6\pi x-0.8\pi z)$ V/m` },
          { label: R`(e) $\mathbf{S}_{av}$`, value: R`$50.3$ mW/m² along $\hat{\mathbf{k}}$, that is $(30.2\,\hat{\mathbf{x}}+40.2\,\hat{\mathbf{z}})$ mW/m²` }
        ]
      },

      /* ============================================================ HW6 7.9 (extra) */
      {
        id: 'waves-hw79', kind: 'homework', source: 'HW6 7.9', title: 'Write a right-hand circular wave', minutes: 8, priority: 'extra',
        statement: R`<p>A right-hand circularly polarized wave with a modulus of 2 V/m travels in free space in the $-z$ direction. Its wavelength is 6 cm. Write the expression for its electric field vector.</p>`,
        steps: [
          { title: 'Get k and ω from the wavelength',
            body: R`<p>In free space the speed is $c$, so the wavelength gives both numbers you need for the phase. Convert centimeters to meters first.</p>`,
            tex: R`k=\frac{2\pi}{0.06}=104.7\ \text{rad/m}\ (=33.3\pi),\qquad f=\frac{3\times10^8}{0.06}=5\ \text{GHz},\qquad \omega=\pi\times10^{10}\ \text{rad/s}` },
          { title: 'Set the travel direction',
            body: R`<p>Travel along $-z$ means a plus sign between $\omega t$ and $kz$ in the time domain, and $e^{+jkz}$ in the phasor. Put that in before thinking about polarization, so the two questions stay separate.</p>`,
            tex: R`\cos(\omega t+kz)\ \leftrightarrow\ e^{+jkz}` },
          { title: 'Choose the rotation with your right thumb',
            body: R`<p>Point the right thumb along $-z$, into the page. Seen from the $+z$ side, the fingers curl clockwise, so a field that starts on $+x$ must move toward $-y$. That means the $y$ component is $-\sin$ when the $x$ component is $\cos$, which is a $+90^\circ$ phase, a factor of $+j$.</p>`,
            tex: R`\tilde{\mathbf{E}}=a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})\,e^{+jkz}`,
            fig: FIG_RHC79 },
          { title: 'Set the amplitude',
            body: R`<p>Same convention question as HW6 8.4. The vector-length reading is $a\sqrt2=2$, so $a=\sqrt2=1.41$ V/m. You used $a=2$ V/m on each component. Say which reading you take.</p>`,
            tex: R`a=\frac{2}{\sqrt2}=1.41\ \text{V/m}\ (\text{vector length})\qquad\text{or}\qquad a=2\ \text{V/m}` },
          { title: 'Write the field',
            body: R`<p>Put the pieces together in the time domain. The two forms of the $y$ component below are the same thing, since $\cos(\theta+90^\circ)=-\sin\theta$.</p>`,
            tex: [R`\mathbf{E}(z,t)=a\left[\hat{\mathbf{x}}\cos(\omega t+kz)-\hat{\mathbf{y}}\sin(\omega t+kz)\right]`, R`=a\left[\hat{\mathbf{x}}\cos(\pi\times10^{10}t+104.7z)+\hat{\mathbf{y}}\cos(\pi\times10^{10}t+104.7z+90^\circ)\right]\ \text{V/m}`] },
          { title: 'Check by tracing two instants',
            body: R`<p>At $z=0$ and $t=0$ the field is along $+\hat{\mathbf{x}}$. A quarter period later it is along $-\hat{\mathbf{y}}$. With the right thumb into the page, the fingers go from $+x$ to $-y$, so it is right-handed. Compare with HW6 8.4: the same $\hat{\mathbf{x}}+j\hat{\mathbf{y}}$ was left-handed there because that wave traveled along $+z$.</p>`,
            tex: R`\omega t=0:\ \mathbf{E}=a\,\hat{\mathbf{x}}\qquad \omega t=\tfrac{\pi}{2}:\ \mathbf{E}=-a\,\hat{\mathbf{y}}` }
        ],
        answers: [
          { label: R`$\mathbf{E}(z,t)$`, value: R`$a\left[\hat{\mathbf{x}}\cos(\pi\times10^{10}t+104.7z)-\hat{\mathbf{y}}\sin(\pi\times10^{10}t+104.7z)\right]$ V/m` },
          { label: R`Phasor`, value: R`$a(\hat{\mathbf{x}}+j\hat{\mathbf{y}})e^{+j104.7z}$ V/m` },
          { label: R`Amplitude $a$`, value: R`$1.41$ V/m (vector-length reading, $a\sqrt2=2$) or $2$ V/m (per component)` }
        ],
        yourWork: R`<p>The answer has the travel direction (plus sign on the $z$ term), $k=33.33\pi$, $\omega=\pi\times10^{10}$, and the hand: $\hat{\mathbf{x}}\cos(\cdot)+\hat{\mathbf{y}}\cos(\cdot+\pi/2)$. State the amplitude convention: 2 V/m per component, versus $\sqrt2$ for the vector-length reading. Start from the phase, spatial term included, rather than adding it afterward.</p>`
      },

      /* ============================================================ HW6 7.16 (extra) */
      {
        id: 'waves-hw716', kind: 'homework', source: 'HW6 7.16', title: 'Trace the tip and name it', minutes: 8, priority: 'extra',
        statement: R`<p>A plane wave has</p>
$$\mathbf{E}(z,t)=\hat{\mathbf{x}}\sin(\omega t+kz)+\hat{\mathbf{y}}\,2\cos(\omega t+kz).$$
<p>Plot the path of the tip of $\mathbf{E}(0,t)$ and use the plot to state the polarization.</p>`,
        fig: FIG_716,
        steps: [
          { title: 'Freeze the position',
            body: R`<p>Polarization is about how the field at one point changes in time. Set $z=0$ so only $\omega t$ is left. Now you have an $x$ value and a $y$ value for every instant.</p>`,
            tex: R`E_x=\sin\omega t,\qquad E_y=2\cos\omega t` },
          { title: 'Tabulate four instants',
            body: R`<p>Four points a quarter period apart are enough to see both the shape and the order. Work them out in sequence and keep them in sequence, because the order is what decides the hand.</p>`,
            tex: R`\omega t=0:\ (0,\,2)\qquad \tfrac{\pi}{2}:\ (1,\,0)\qquad \pi:\ (0,\,-2)\qquad \tfrac{3\pi}{2}:\ (-1,\,0)` },
          { title: 'Name the shape',
            body: R`<p>The two components are a quarter cycle apart, sine against cosine, and their amplitudes are different. Unequal amplitudes rule out circular. The points lie on an ellipse that reaches 1 along $x$ and 2 along $y$.</p>`,
            tex: R`E_x^2+\left(\frac{E_y}{2}\right)^2=\sin^2\omega t+\cos^2\omega t=1` },
          { title: 'Find the sense of rotation',
            body: R`<p>Follow the points in time order: $+y$, then $+x$, then $-y$, then $-x$. Drawn with $x$ to the right and $y$ up, which is the view from the $+z$ side, that is clockwise.</p>`,
            tex: R`+\hat{\mathbf{y}}\ \to\ +\hat{\mathbf{x}}\ \to\ -\hat{\mathbf{y}}\ \to\ -\hat{\mathbf{x}}\qquad(\text{clockwise seen from } +z)` },
          { title: 'Use the travel direction to pick the hand',
            body: R`<p>The phase is $\omega t+kz$, so the wave travels along $-z$, into the page in this view. Point the right thumb into the page and its fingers curl clockwise as you look at the page. That matches the rotation, so the wave is right-hand elliptically polarized.</p>`,
            tex: R`\hat{\mathbf{k}}=-\hat{\mathbf{z}}\ \Rightarrow\ \text{right-hand elliptical}` },
          { title: 'Check with the opposite case',
            body: R`<p>A quick way to trust the answer: if the phase had been $\omega t-kz$, the tip would trace the same clockwise ellipse while the wave came toward you. Then only the left hand fits. The picture alone never decides the hand. The picture plus the travel direction does.</p>`,
            tex: R`\text{same ellipse},\ \hat{\mathbf{k}}=+\hat{\mathbf{z}}\ \Rightarrow\ \text{left-hand elliptical}` }
        ],
        answers: [
          { label: R`Path`, value: R`Ellipse with semi-axes 1 along $x$ and 2 along $y$, traced $+y\to+x\to-y\to-x$` },
          { label: R`Polarization`, value: R`Right-hand elliptical (wave travels along $-z$)` }
        ],
        yourWork: R`<p>The plot is an ellipse through $(0,2)$, $(1,0)$, $(0,-2)$, $(-1,0)$, clockwise, wave going into the page, right-hand. Calling the propagation direction "$-z$ (into page)" while the sketch marks a $+z$ dot at the origin for the axis toward you is consistent. Keep writing the thumb argument out.</p>`
      },

      /* ============================================================ V4 (extra) */
      {
        id: 'waves-v4', kind: 'variant', source: 'Like HW6 7.35', title: 'Low-frequency radio into seawater', minutes: 12, priority: 'extra',
        statement: R`<p>A 10 kHz plane wave travels straight down into seawater with $\sigma=4$ S/m, $\varepsilon_r=80$ and $\mu_r=1$. Just below the surface the electric field amplitude is 2 V/m. Take $z$ pointing down with $z=0$ at the surface.</p>
<ol type="a"><li>Show that seawater is a good conductor at this frequency.</li><li>Find $\alpha$, $\beta$ and the skin depth.</li><li>Find $\eta_c$ and the magnetic field amplitude at the surface.</li><li>Find the attenuation in dB per meter.</li><li>Find the depth at which the electric field amplitude is 1 percent of its surface value, and the power drop in dB at that depth.</li><li>Find the average power density just below the surface.</li></ol>`,
        steps: [
          { title: 'Test for a good conductor',
            body: R`<p>Compare the conduction term $\sigma$ with the displacement term $\omega\varepsilon$. If the ratio is far above 100, the good-conductor formulas apply. Here it is about ninety thousand, so there is no doubt.</p>`,
            tex: R`\frac{\sigma}{\omega\varepsilon}=\frac{4}{(2\pi\times10^4)(80)(8.854\times10^{-12})}=9.0\times10^4\gg100` },
          { title: 'α, β and skin depth',
            body: R`<p>In a good conductor one formula gives both constants. Use $\mu=\mu_0=4\pi\times10^{-7}$ H/m. The skin depth is the distance over which the field falls to $1/e$, and it is simply $1/\alpha$.</p>`,
            tex: [R`\alpha=\beta=\sqrt{\pi f\mu\sigma}=\sqrt{\pi(10^4)(4\pi\times10^{-7})(4)}=0.397\ \text{Np/m (and rad/m)}`, R`\delta_s=\frac{1}{\alpha}=2.52\ \text{m}`] },
          { title: 'Impedance and the H amplitude',
            body: R`<p>The impedance is $(1+j)\alpha/\sigma$, a fraction of an ohm. The magnetic field amplitude is the electric amplitude divided by the magnitude of that impedance, so it is large. The $45^\circ$ angle says $H$ lags $E$ by an eighth of a cycle.</p>`,
            tex: [R`\eta_c=(1+j)\frac{0.3974}{4}=0.0993(1+j)\ \Omega,\qquad |\eta_c|=0.1405\ \Omega,\qquad \theta_\eta=45^\circ`, R`|H_0|=\frac{2}{0.1405}=14.2\ \text{A/m}`] },
          { title: 'Attenuation in dB per meter',
            body: R`<p>Multiply $\alpha$ by 8.68 to turn nepers into decibels. This one number then answers any depth question by division.</p>`,
            tex: R`8.68\,\alpha=8.686(0.3974)=3.45\ \text{dB/m}` },
          { title: 'Depth for 1 percent field',
            body: R`<p>The field decays as $e^{-\alpha z}$. Set that equal to 0.01 and solve with a natural log. Then convert the same drop to dB. A field ratio of 0.01 is 40 dB, and the power ratio at that depth is $10^{-4}$, which is also 40 dB. Field and power always agree in dB.</p>`,
            tex: [R`e^{-\alpha z}=0.01\ \Rightarrow\ z=\frac{\ln100}{0.3974}=11.6\ \text{m}`, R`20\log_{10}(100)=40\ \text{dB}\qquad\text{same as}\qquad \frac{40}{3.452}=11.6\ \text{m}`] },
          { title: 'Power density at the surface',
            body: R`<p>Use the lossy power formula at $z=0$, where the exponential is 1. Do not forget the $\cos45^\circ$. The result is large for a 2 V/m field because the impedance is so small.</p>`,
            tex: R`S_{av}(0)=\frac{|E_0|^2}{2|\eta_c|}\cos\theta_\eta=\frac{4}{2(0.1405)}(0.7071)=10.1\ \text{W/m}^2` },
          { title: 'Check sizes',
            body: R`<p>The 1 percent depth should be $\ln100=4.6$ skin depths, and $11.59/2.516=4.6$. The wavelength in the water is $2\pi/\beta=15.8$ m, far shorter than the 30 km it would be in air, which is what a slow wave in a conductor looks like. Power at 11.6 m is $10.07\times10^{-4}\approx1$ mW/m².</p>`,
            tex: R`\frac{11.59}{2.516}=4.6=\ln100\ \checkmark\qquad \lambda=\frac{2\pi}{0.3974}=15.8\ \text{m}` }
        ],
        answers: [
          { label: R`(a) $\sigma/\omega\varepsilon$`, value: R`$9.0\times10^4$, far above 100: good conductor` },
          { label: R`(b) $\alpha$, $\beta$, $\delta_s$`, value: R`$0.397$ Np/m, $0.397$ rad/m, $2.52$ m` },
          { label: R`(c) $\eta_c$, $|H_0|$`, value: R`$0.0993(1+j)\ \Omega$ (magnitude $0.1405\ \Omega$ at $45^\circ$), $14.2$ A/m` },
          { label: R`(d) Attenuation`, value: R`$3.45$ dB/m` },
          { label: R`(e) Depth, dB drop`, value: R`$11.6$ m, $40$ dB` },
          { label: R`(f) $S_{av}$ at the surface`, value: R`$10.1$ W/m²` }
        ]
      }
    ]
  });
})();
