// sections/antennas.js  (EE 370 Final Playbook: Antennas)
// Every number here is recomputed in checks/antennas_check.py
(function () {
  const R = String.raw;

  /* ---------- small svg helpers (private) ---------- */
  const svg = (w, h, label, inner) =>
    '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" class="diagram">' + inner + '</svg>';
  const T = (x, y, s, o) => {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" fill="' + (o.fill || 'var(--ink)') +
      '" text-anchor="' + (o.anchor || 'start') + '"' + (o.bold ? ' font-weight="600"' : '') + '>' + s + '</text>';
  };
  const L = (x1, y1, x2, y2, o) => {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (o.stroke || 'var(--ink)') +
      '" stroke-width="' + (o.w || 2) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linecap="round"/>';
  };
  // line with an arrow head at (x2,y2)
  const A = (x1, y1, x2, y2, o) => {
    o = o || {};
    const c = o.stroke || 'var(--ink)';
    const ang = Math.atan2(y2 - y1, x2 - x1), s = o.head || 8;
    const p = (a) => (x2 - s * Math.cos(ang + a)).toFixed(1) + ',' + (y2 - s * Math.sin(ang + a)).toFixed(1);
    return L(x1, y1, x2, y2, o) + '<polygon points="' + x2 + ',' + y2 + ' ' + p(0.42) + ' ' + p(-0.42) + '" fill="' + c + '"/>';
  };
  // a small center-fed dipole drawn vertically, centered at (x,y), half-length a
  const dip = (x, y, a, c) =>
    L(x, y - a, x, y - 3, { stroke: c || 'var(--e)', w: 4 }) + L(x, y + 3, x, y + a, { stroke: c || 'var(--e)', w: 4 }) +
    '<circle cx="' + x + '" cy="' + y + '" r="2.5" fill="var(--ink)"/>';

  /* link figure: transmitter on the left, receiver on the right */
  function linkFig(o) {
    o = o || {};
    let s = '';
    s += dip(70, 95, 26) + dip(450, 95, 26, 'var(--h)');
    [30, 58, 86, 114].forEach((r, i) => {
      const a = 0.55;
      const x1 = 70 + r * Math.cos(-a), y1 = 95 + r * Math.sin(-a), x2 = 70 + r * Math.cos(a), y2 = 95 + r * Math.sin(a);
      s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        '" fill="none" stroke="var(--e)" stroke-width="1.6" opacity="' + (0.85 - i * 0.18).toFixed(2) + '"/>';
    });
    s += '<rect x="425" y="62" width="14" height="66" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5" rx="2"/>';
    s += A(90, 168, 440, 168, { stroke: 'var(--muted)', w: 1.5 }) + A(440, 168, 90, 168, { stroke: 'var(--muted)', w: 1.5 });
    s += T(265, 186, o.R || 'distance R', { anchor: 'middle', fill: 'var(--muted)' });
    s += T(70, 30, o.tx || 'Transmitter', { anchor: 'middle', bold: true });
    s += T(70, 48, o.txn || 'Pt in, gain Gt', { anchor: 'middle', size: 12, fill: 'var(--muted)' });
    s += T(450, 30, o.rx || 'Receiver', { anchor: 'middle', bold: true });
    s += T(450, 48, o.rxn || 'gain Gr, Prec out', { anchor: 'middle', size: 12, fill: 'var(--muted)' });
    s += T(310, 92, o.mid || 'S = Pt·Gt / (4πR²)', { anchor: 'middle', size: 12.5 });
    s += T(418, 146, o.ae || 'Ae = λ²Gr / 4π', { anchor: 'end', size: 12.5, fill: 'var(--accent)' });
    return svg(520, 200, o.label || 'A transmitting antenna on the left sends waves across a distance R to a receiving antenna on the right, which catches power with its effective area', s);
  }

  /* dipole on the z axis with an observation direction at angle theta from the axis */
  function dipoleFig(thetaDeg, o) {
    o = o || {};
    const cx = 150, cy = 125, len = 135, th = thetaDeg * Math.PI / 180;
    const px = cx + len * Math.sin(th), py = cy - len * Math.cos(th);
    let s = '';
    s += L(cx, 15, cx, 205, { stroke: 'var(--rule)', w: 1.5, dash: '5 4' }) + T(cx - 8, 22, 'z (dipole axis)', { size: 12, fill: 'var(--muted)', anchor: 'end' });
    s += dip(cx, cy, 22);
    s += A(cx, cy, px, py, { stroke: 'var(--h)', w: 2 });
    const r = 42, ax = cx + r * Math.sin(th), ay = cy - r * Math.cos(th);
    s += '<path d="M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + '" fill="none" stroke="var(--ink)" stroke-width="1.5"/>';
    s += T(cx - 8, cy - r - 2, 'θ = ' + thetaDeg + '°', { size: 12.5, anchor: 'end' });
    s += T((px + 8).toFixed(1), (py + 4).toFixed(1), o.pt || 'observation point, distance R', { size: 12.5 });
    s += T(300, 150, 'S(R, θ) = S₀ sin²θ', { bold: true });
    s += T(300, 170, 'zero along the wire (θ = 0°)', { size: 12, fill: 'var(--muted)' });
    s += T(300, 187, 'largest broadside (θ = 90°)', { size: 12, fill: 'var(--muted)' });
    return svg(520, 215, 'A short dipole on the z axis with the observation direction drawn at ' + thetaDeg + ' degrees from the dipole axis', s);
  }

  /* HW8 9.30 geometry: two towers, direct ray and ground-reflected ray */
  function groundFig(showReflected) {
    let s = '';
    s += L(20, 175, 500, 175, { w: 2.5 });
    s += L(60, 175, 60, 60, { stroke: 'var(--muted)', w: 5 }) + L(460, 175, 460, 60, { stroke: 'var(--muted)', w: 5 });
    s += dip(60, 48, 12) + dip(460, 48, 12, 'var(--h)');
    s += A(72, 48, 446, 48, { stroke: 'var(--e)', w: 2 }) + T(260, 38, 'direct ray, R₁ = 5000 m', { anchor: 'middle', size: 12.5 });
    if (showReflected) {
      s += L(66, 56, 260, 175, { stroke: 'var(--accent)', w: 2, dash: '6 4' }) + A(260, 175, 452, 58, { stroke: 'var(--accent)', w: 2, dash: '6 4' });
      s += L(260, 175, 260, 105, { stroke: 'var(--rule)', w: 1.5, dash: '3 3' });
      s += T(254, 100, 'θᵢ = 87.7°', { size: 12.5, anchor: 'end' });
      s += T(296, 164, 'reflected ray, R₂ = 5004 m', { size: 12, fill: 'var(--accent)' });
      s += T(260, 195, 'ground: εᵣ = 9, σ = 10⁻³ S/m', { anchor: 'middle', size: 12, fill: 'var(--muted)' });
    } else {
      s += T(260, 195, 'part (a): pretend the ground is not there', { anchor: 'middle', size: 12, fill: 'var(--muted)' });
    }
    s += T(30, 120, '100 m', { size: 12, fill: 'var(--muted)', anchor: 'middle' }) + T(492, 120, '100 m', { size: 12, fill: 'var(--muted)', anchor: 'middle' });
    return svg(520, 205, 'Two vertical dipoles on 100 meter towers 5 kilometers apart, with the direct ray' + (showReflected ? ' and the ray that reflects off the ground halfway between them' : ''), s);
  }

  /* polar plot against theta measured from the z axis (up). curves: [{fn, color, dash, label}] */
  function polarFig(curves, label, notes) {
    const cx = 150, cy = 125, Rp = 100;
    let s = '';
    [0.5, 1].forEach((f) => { s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (Rp * f) + '" fill="none" stroke="var(--rule)" stroke-width="1"/>'; });
    s += L(cx, cy - Rp - 12, cx, cy + Rp + 12, { stroke: 'var(--rule)', w: 1.5, dash: '5 4' }) + L(cx - Rp - 12, cy, cx + Rp + 12, cy, { stroke: 'var(--rule)', w: 1, dash: '2 4' });
    s += T(cx + 6, 12, 'z, θ = 0°', { size: 12, fill: 'var(--muted)' }) + T(cx + Rp + 14, cy + 4, '90°', { size: 12, fill: 'var(--muted)' });
    curves.forEach((c) => {
      let max = 0;
      for (let d = 0; d <= 360; d += 1) max = Math.max(max, Math.abs(c.fn(d * Math.PI / 180)));
      const scale = c.max || max;
      let pts = '';
      for (let d = 0; d <= 360; d += 1) {
        const t = d * Math.PI / 180, r = Math.abs(c.fn(t)) / scale * Rp;
        pts += (cx + r * Math.sin(t)).toFixed(1) + ',' + (cy - r * Math.cos(t)).toFixed(1) + ' ';
      }
      s += '<polyline points="' + pts.trim() + '" fill="none" stroke="' + c.color + '" stroke-width="2"' + (c.dash ? ' stroke-dasharray="' + c.dash + '"' : '') + ' stroke-linejoin="round"/>';
    });
    let y = 60;
    curves.forEach((c) => {
      s += L(300, y - 4, 330, y - 4, { stroke: c.color, w: 2.5, dash: c.dash }) + T(338, y, c.label, { size: 12.5 });
      y += 22;
    });
    (notes || []).forEach((n) => { s += T(300, y + 6, n, { size: 12, fill: 'var(--muted)' }); y += 18; });
    return svg(520, 250, label, s);
  }
  const AF15 = (t) => 2 * Math.cos(1.5 * Math.PI * Math.cos(t));

  /* ---------- the section ---------- */
  EE370.register({
    id: 'antennas',
    title: 'Antennas',
    blurb: R`<p>Antenna problems on this exam are plug-in problems. You find the wavelength, pull three facts about the antenna (radiation resistance, directivity, efficiency), and push them through two or three formulas ending in Friis. The 2020 final's antenna problem is almost HW8 9.30(a) with new numbers, so these are the surest 25 points on the paper if you finish every part and keep dB and plain numbers apart.</p>`,

    procedures: [
      {
        title: 'Antenna numbers recipe',
        steps: [
          {
            title: 'Find the wavelength first',
            body: R`<p>Every antenna formula has $\lambda$ in it, because what matters is how big the antenna is compared with the wave. So before anything else, turn the frequency into a wavelength in meters and write it at the top of the page. In air the wave travels at $c = 3\times10^8$ m/s.</p>`,
            tex: R`\lambda = \frac{c}{f} \qquad \text{1 MHz} \to 300\ \text{m}, \quad \text{100 MHz} \to 3\ \text{m}, \quad \text{1 GHz} \to 0.3\ \text{m}`
          },
          {
            title: 'Name the antenna and pull its facts',
            body: R`<p>The problem will tell you which antenna you have, or give you a length so you can decide. Compute $l/\lambda$. If it is small (about 1/10 or less), use the short dipole row. If the problem says half-wave dipole or quarter-wave monopole, the facts are fixed numbers you copy from your sheet. The monopole row comes from one rule: half the impedance and double the gain of the half-wave dipole.</p>`,
            tex: R`\begin{array}{l|c|c|c} \text{antenna} & R_{rad} & D & D\ \text{in dBi} \\ \hline \text{Hertzian or short dipole} & 80\pi^2\,(l/\lambda)^2\ \Omega & 1.5 & 1.76 \\ \text{half-wave dipole} & \approx 73\ \Omega & 1.64 & 2.15 \\ \text{quarter-wave monopole} & \approx 36.5\ \Omega & 3.28 & 5.2 \end{array}`
          },
          {
            title: 'Current to radiated power',
            body: R`<p>The radiation resistance is the resistor that would burn the same power the antenna sends into space. So radiated power follows the circuit formula for a resistor. The one half is there because $I_0$ is the peak amplitude of a sine wave, and average power for a sine uses one half of peak squared.</p>`,
            tex: R`P_{rad} = \tfrac{1}{2}\, I_0^2\, R_{rad}`
          },
          {
            title: 'Efficiency: how much of the input gets radiated',
            body: R`<p>A real wire also has ordinary resistance $R_{loss}$ that turns power into heat. The same current flows through $R_{rad}$ and $R_{loss}$, so the fraction radiated is a resistor ratio. If the problem says lossless, $\xi = 1$ and you skip this. On the exam he said the efficiency will be handed to you, for example "the efficiency of this antenna is 90%".</p>`,
            tex: [R`\xi = \frac{P_{rad}}{P_t} = \frac{R_{rad}}{R_{rad} + R_{loss}}`, R`P_t = \frac{P_{rad}}{\xi} \quad (\text{the generator must supply more than is radiated})`]
          },
          {
            title: 'Gain is efficiency times directivity',
            body: R`<p>Directivity $D$ says how much the antenna concentrates power in its best direction compared with spreading it evenly. Gain $G$ is the same idea measured from the input power, so it includes the heat loss. When a problem quotes directivity or gain as one number, it means the maximum value.</p>`,
            tex: R`G = \xi\, D`
          },
          {
            title: 'Convert dB before you multiply',
            body: R`<p>Gains are often given in dB or dBi. The formulas below need plain numbers, so convert first and write both forms side by side. In dB, multiplying becomes adding, which is why you can add an efficiency in dB to a directivity in dB. Two conversions to know cold: 3 dB is a factor of 2, and 10 dB is a factor of 10.</p>`,
            tex: [R`G_{dB} = 10\log_{10} G \qquad\qquad G = 10^{\,G_{dB}/10}`, R`20\ \text{dB} \to 100, \qquad 23\ \text{dB} \to 200, \qquad 2.15\ \text{dBi} \to 1.64`]
          },
          {
            title: 'Power density at a point',
            body: R`<p>Picture the input power spread over a sphere of radius $R$, then multiplied by the gain in the direction you care about. That gives the power density $S$ in W/m². For a Hertzian or short dipole the direction dependence is $\sin^2\theta$, with $\theta$ measured from the wire, so the maximum is broadside at $\theta = 90^\circ$ and nothing comes off the ends.</p>`,
            tex: [R`S_{max} = \frac{P_t\, G}{4\pi R^2} = \frac{P_{rad}\, D}{4\pi R^2}`, R`\text{short dipole:}\quad S(R,\theta) = S_0 \sin^2\theta, \qquad S_0 = \frac{\eta_0 k^2 I_0^2 l^2}{32\pi^2 R^2} = \frac{15\pi\, I_0^2}{R^2}\left(\frac{l}{\lambda}\right)^2`],
            fig: dipoleFig(60)
          }
        ]
      },
      {
        title: 'Friis link recipe',
        steps: [
          {
            title: 'List five things in SI units',
            body: R`<p>A link problem needs exactly five inputs: $P_t$ in watts, $G_t$ and $G_r$ as plain numbers, $\lambda$ in meters and $R$ in meters. Write that list before any formula. Most lost points here come from a gain left in dB or a distance left in km, and the list is where you catch both.</p>`,
            tex: R`P_t\ [\text{W}], \quad G_t,\ G_r\ [\text{plain numbers}], \quad \lambda = c/f\ [\text{m}], \quad R\ [\text{m}]`
          },
          {
            title: 'Power density arriving at the receiver',
            body: R`<p>The transmitter's power spreads over a sphere of area $4\pi R^2$, boosted by the transmit gain toward the receiver. This is the answer when a part asks for the power density at the receiving antenna. Worked example for this recipe: 2 W into a lossless half-wave dipole at 100 MHz, receiver 2 km away.</p>`,
            tex: [R`S = \frac{P_t\, G_t}{4\pi R^2}`, R`S = \frac{(2)(1.64)}{4\pi (2000)^2} = 6.53\times10^{-8}\ \text{W/m}^2`],
            fig: linkFig({ R: 'R = 2 km', txn: '2 W in, Gt = 1.64', rxn: 'Gr = 1.64' })
          },
          {
            title: 'Effective area of the receiver',
            body: R`<p>A receiving antenna acts like a window of area $A_e$ that collects the passing power density. The window size depends only on wavelength and gain, and the formula is the same for every antenna. A thin wire can have a large effective area, so do not expect it to match the physical size.</p>`,
            tex: [R`A_e = \frac{\lambda^2\, G_r}{4\pi}`, R`A_e = \frac{(3)^2 (1.64)}{4\pi} = 1.17\ \text{m}^2`]
          },
          {
            title: 'Multiply, or use Friis in one line',
            body: R`<p>Received power is power density times effective area. If you substitute the two formulas into each other you get the Friis formula, which does the same job in one line. Use the two-step route when the problem asks for $S$ along the way, and the one-line route when it only asks for received power.</p>`,
            tex: [R`P_{rec} = S\, A_e = (6.53\times10^{-8})(1.17) = 7.66\times10^{-8}\ \text{W}`, R`\frac{P_{rec}}{P_t} = G_t\, G_r \left(\frac{\lambda}{4\pi R}\right)^2`]
          },
          {
            title: 'Check the three usual slips',
            body: R`<p>First, the bracket is $(\lambda/4\pi R)^2$, so the whole $4\pi R$ is squared. Your Week 15 notes had $4\pi R^2$ there, which is the sphere area from step 2 and is wrong inside Friis. Second, each gain is taken in the direction of the other antenna, which is the maximum when they point at each other. Third, the answer should be a tiny fraction of $P_t$: nanowatts or microwatts over kilometers is normal.</p>`,
            tex: R`\left(\frac{\lambda}{4\pi R}\right)^2 = \frac{\lambda^2}{(4\pi R)^2} \ne \frac{\lambda^2}{4\pi R^2}`
          }
        ]
      }
    ],

    traps: [
      R`<b>dB inside a product.</b> Friis, $G = \xi D$ and $A_e$ all need plain numbers. Convert with $G = 10^{G_{dB}/10}$ first. You caught this yourself in HW8 9.10 after writing $10\log(\xi D)$ with $D$ still in dB.`,
      R`<b>$(4\pi R)^2$ in Friis.</b> The sphere area $4\pi R^2$ belongs in $S = P_tG_t/4\pi R^2$. In the one-line Friis formula the bracket is $(\lambda/4\pi R)^2$.`,
      R`<b>Forgetting $\xi$.</b> If an efficiency is given, gain is $G = \xi D$, and that is the number that goes into Friis. If the problem says lossless, $G = D$.`,
      R`<b>One number means the maximum.</b> "Directivity 1.64" or "gain 3 dB" is the peak value. Use it as is when the antennas point at each other. Off the peak, multiply by the pattern, such as $\sin^2\theta$ for a short dipole.`,
      R`<b>Check $l/\lambda$ before picking formulas.</b> $R_{rad} = 80\pi^2(l/\lambda)^2$ and $D = 1.5$ are only for $l \ll \lambda$. A half-wave dipole gets 73 Ω and 1.64, whatever its length in meters.`,
      R`<b>$P_t$ versus $P_{rad}$.</b> $P_{rad} = \tfrac12 I_0^2 R_{rad}$ is what leaves the antenna. $P_t = P_{rad}/\xi$ is what the generator supplies. $P_t$ is always the bigger one.`,
      R`<b>km and cm.</b> $R$ and $\lambda$ go in meters. 30 km is $3\times10^4$ m, 0.5 cm is 0.005 m.`,
      R`<b>The angle $\theta$ is from the wire.</b> "45° from the dipole axis" means $\theta = 45^\circ$. Two vertical dipoles facing each other are at $\theta = 90^\circ$, the maximum.`
    ],

    sheet: [
      { label: 'Wavelength', tex: R`\lambda = c/f, \quad k = 2\pi/\lambda, \quad \eta_0 = 120\pi \approx 377\ \Omega` },
      { label: 'Antenna facts', tex: R`\begin{array}{l|c|c|c} & R_{rad} & D & \text{HPBW} \\ \hline \text{Hertzian / short} & 80\pi^2 (l/\lambda)^2 & 1.5\ (1.76\ \text{dBi}) & 90^\circ \\ \lambda/2\ \text{dipole} & 73\ \Omega & 1.64\ (2.15\ \text{dBi}) & 78^\circ \\ \lambda/4\ \text{monopole} & 36.5\ \Omega & 3.28\ (5.2\ \text{dBi}) & 39^\circ \end{array}`, note: 'monopole: half the impedance, double the gain of the half-wave dipole' },
      { label: 'Radiated power', tex: R`P_{rad} = \tfrac12 I_0^2 R_{rad}` },
      { label: 'Efficiency and gain', tex: R`\xi = \frac{P_{rad}}{P_t} = \frac{R_{rad}}{R_{rad}+R_{loss}}, \qquad G = \xi D`, note: 'one quoted number for D or G means the maximum' },
      { label: 'Wire loss resistance', tex: R`R_{loss} = \frac{l}{2\pi a}\sqrt{\frac{\pi f \mu_c}{\sigma_c}}`, note: 'a = wire radius, l = wire length. Do not drop the l.' },
      { label: 'dB', tex: R`G_{dB} = 10\log_{10}G, \qquad G = 10^{G_{dB}/10}, \qquad 3\ \text{dB} = \times 2,\ \ 10\ \text{dB} = \times 10` },
      { label: 'Hertzian far field', tex: R`\tilde{E}_\theta = \frac{j\eta_0 k I_0 l}{4\pi R}\sin\theta\, e^{-jkR}, \qquad \tilde{H}_\phi = \tilde{E}_\theta/\eta_0` },
      { label: 'Hertzian power density', tex: R`S = S_0\sin^2\theta, \qquad S_0 = \frac{\eta_0 k^2 I_0^2 l^2}{32\pi^2 R^2} = \frac{15\pi I_0^2}{R^2}\left(\frac{l}{\lambda}\right)^2`, note: 'theta measured from the wire, maximum at 90 degrees' },
      { label: 'Power density, any antenna', tex: R`S_{max} = \frac{P_t G}{4\pi R^2} = \frac{P_{rad} D}{4\pi R^2}, \qquad S = \frac{|\tilde{E}|^2}{2\eta_0}` },
      { label: 'Directivity from a pattern', tex: R`D = \frac{4\pi}{\Omega_p}, \qquad \Omega_p = \iint F(\theta,\phi)\sin\theta\, d\theta\, d\phi`, note: 'for F = sin²θ the solid angle is 8π/3, so D = 1.5' },
      { label: 'Effective area', tex: R`A_e = \frac{\lambda^2 D}{4\pi} \quad (\text{use } G \text{ if lossy}), \qquad P_{rec} = S\, A_e` },
      { label: 'Friis', tex: R`\frac{P_{rec}}{P_t} = G_t G_r \left(\frac{\lambda}{4\pi R}\right)^2`, note: 'gains as plain numbers, R and λ in meters, the whole 4πR is squared' },
      { label: 'Noise and SNR', tex: R`P_n = K\, T_{sys}\, B, \quad K = 1.38\times10^{-23}\ \text{J/K}, \qquad \text{SNR} = P_{rec}/P_n` },
      { label: 'Half-wave dipole pattern', tex: R`F(\theta) = \left[\frac{\cos\!\left(\tfrac{\pi}{2}\cos\theta\right)}{\sin\theta}\right]^2` },
      { label: 'Triangular-current short dipole', tex: R`R_{rad} = 20\pi^2 (l/\lambda)^2 \approx 197\,(l/\lambda)^2, \qquad D = 1.5`, note: 'one quarter of the Hertzian value. Use only if the problem says the current is triangular.' },
      { label: 'Arrays', tex: R`\text{two elements: } AF = 2\cos\!\left(\tfrac{ks}{2}\cos\theta\right) \qquad N \text{ elements: } |AF| = \left|\frac{\sin(N\psi/2)}{\sin(\psi/2)}\right|,\ \ \psi = kd\cos\theta`, note: 'total pattern = one element pattern × AF. Broadside null-to-null width ≈ 2λ/(Nd) rad.' }
    ],

    lookup: [
      { label: 'Your First Antenna (Week 13): Hertzian dipole fields, power, directivity', url: '../hertzian-dipole/' },
      { label: 'Real Dipoles, and Catching a Wave (Week 14): half-wave dipole, monopole, effective area', url: '../dipoles-effective-aperture/' },
      { label: 'Friis, Then Arrays (Week 15): Friis derivation and the array factor', url: '../friis-antenna-arrays/' },
      { label: "Why Antennas Can't Be Small (Week 13): input impedance and loss", url: '../dipole-impedance-pattern/' }
    ],

    tools: [
      {
        id: 'antennas-friis-calc',
        title: 'Friis calculator (check your arithmetic after a cold attempt)',
        mount: function (el) {
          el.innerHTML =
            '<div class="ctrls">' +
            '<label class="ctrl"><span>Transmit power P<sub>t</sub> (W)</span><input type="number" id="antennas-fc-pt" value="146" step="any" min="0"></label>' +
            '<label class="ctrl"><span>Transmit gain G<sub>t</sub></span><input type="number" id="antennas-fc-gt" value="1.64" step="any"></label>' +
            '<label class="ctrl"><span>Receive gain G<sub>r</sub></span><input type="number" id="antennas-fc-gr" value="1.64" step="any"></label>' +
            '<label class="ctrl"><span>Gains are typed as</span><select id="antennas-fc-unit" style="grid-column:1/-1;width:100%;padding:7px 8px;border-radius:8px;border:1px solid var(--rule);background:var(--paper);color:var(--ink);font:inherit"><option value="lin">plain numbers</option><option value="db">dB or dBi</option></select></label>' +
            '<label class="ctrl"><span>Frequency (MHz)</span><input type="number" id="antennas-fc-f" value="50" step="any" min="0"></label>' +
            '<label class="ctrl"><span>Distance R (km)</span><input type="number" id="antennas-fc-r" value="5" step="any" min="0"></label>' +
            '</div>' +
            '<div class="readout">' +
            '<div><b>Wavelength</b><span id="antennas-fc-lam"></span></div>' +
            '<div><b>G<sub>t</sub>, G<sub>r</sub> as plain numbers</b><span id="antennas-fc-g"></span></div>' +
            '<div><b>Power density S at receiver</b><span id="antennas-fc-s"></span></div>' +
            '<div><b>Effective area A<sub>e</sub></b><span id="antennas-fc-ae"></span></div>' +
            '<div><b>(λ / 4πR)²</b><span id="antennas-fc-path"></span></div>' +
            '<div><b>Received power</b><span id="antennas-fc-pr"></span></div>' +
            '</div>' +
            '<p class="muted" style="font-size:14px;margin:12px 0 0">Opens on HW8 9.30(a): 146 W, two half-wave dipoles, 50 MHz, 5 km gives 3.58 µW. Do the problem on paper first, then type your numbers in.</p>';
          const q = (id) => el.querySelector('#antennas-fc-' + id);
          const sci = (x, unit) => {
            if (!isFinite(x)) return 'check inputs';
            if (x === 0) return '0 ' + unit;
            const e = Math.floor(Math.log10(Math.abs(x)));
            if (e >= -2 && e < 4) return x.toPrecision(4) + ' ' + unit;
            return (x / Math.pow(10, e)).toFixed(3) + ' × 10^' + e + ' ' + unit;
          };
          function calc() {
            const pt = parseFloat(q('pt').value), f = parseFloat(q('f').value) * 1e6, r = parseFloat(q('r').value) * 1e3;
            let gt = parseFloat(q('gt').value), gr = parseFloat(q('gr').value);
            if (q('unit').value === 'db') { gt = Math.pow(10, gt / 10); gr = Math.pow(10, gr / 10); }
            const ok = [pt, f, r, gt, gr].every((v) => isFinite(v)) && f > 0 && r > 0 && pt >= 0 && gt > 0 && gr > 0;
            if (!ok) { ['lam', 'g', 's', 'ae', 'path', 'pr'].forEach((k) => { q(k).textContent = 'check inputs'; }); return; }
            const lam = 3e8 / f, s = pt * gt / (4 * Math.PI * r * r), ae = lam * lam * gr / (4 * Math.PI), path = Math.pow(lam / (4 * Math.PI * r), 2), pr = s * ae;
            q('lam').textContent = sci(lam, 'm');
            q('g').textContent = gt.toPrecision(4) + ', ' + gr.toPrecision(4);
            q('s').textContent = sci(s, 'W/m²');
            q('ae').textContent = sci(ae, 'm²');
            q('path').textContent = sci(path, '');
            q('pr').textContent = sci(pr, 'W') + (pr > 0 ? '  (' + (10 * Math.log10(pr / 1e-3)).toFixed(1) + ' dBm)' : '');
          }
          ['pt', 'gt', 'gr', 'f', 'r', 'unit'].forEach((k) => { q(k).addEventListener('input', calc); q(k).addEventListener('change', calc); });
          calc();
        }
      }
    ],

    problems: [
      /* ================= HW7 9.1 ================= */
      {
        id: 'ant-91', kind: 'homework', source: 'HW7 9.1', title: 'Hertzian dipole, peak power density', minutes: 8, priority: 'core',
        statement: R`<p>A center-fed Hertzian dipole carries a current of amplitude $I_0 = 20$ A. Its length is $l = \lambda/50$. Find the largest power density it radiates at a distance of 1 km.</p>`,
        steps: [
          {
            title: 'Write the Hertzian power density',
            body: R`<p>The problem names the antenna, so you copy its power density from your sheet. All the direction dependence sits in $\sin^2\theta$, and everything else is collected into one constant $S_0$. Writing it in this split form makes the next step a one-liner.</p>`,
            tex: R`S(R,\theta) = S_0 \sin^2\theta, \qquad S_0 = \frac{\eta_0\, k^2 I_0^2\, l^2}{32\pi^2 R^2}`
          },
          {
            title: 'Pick the direction of the maximum',
            body: R`<p>"Largest" means you choose the best angle. $\sin^2\theta$ peaks at $\theta = 90^\circ$, which is broadside to the wire. There $\sin^2\theta = 1$, so the maximum power density is just $S_0$.</p>`,
            tex: R`S_{max} = S_0 \quad \text{at } \theta = 90^\circ`,
            fig: dipoleFig(90, { pt: 'R = 1 km, broadside' })
          },
          {
            title: 'Turn $kl$ into a number',
            body: R`<p>You are not given a frequency, and you do not need one. The formula only contains the product $kl$, and $k = 2\pi/\lambda$, so $kl = 2\pi(l/\lambda)$. The ratio $l/\lambda$ is given as 1/50.</p>`,
            tex: R`kl = 2\pi\,\frac{l}{\lambda} = \frac{2\pi}{50} = 0.1257, \qquad (kl)^2 = 0.01579`
          },
          {
            title: 'Plug in with R in meters',
            body: R`<p>Now it is arithmetic. Use $\eta_0 = 377\ \Omega$ and convert 1 km to $10^3$ m before squaring. Keep the units on the answer: power density is watts per square meter.</p>`,
            tex: R`S_{max} = \frac{(377)(0.01579)(20)^2}{32\pi^2\,(10^3)^2} = 7.54\times10^{-6}\ \text{W/m}^2`
          },
          {
            title: 'Sanity check by a second route',
            body: R`<p>You can reach the same number with the general recipe, which is a good 20 second check. Find $R_{rad}$, then the radiated power, then spread it over a sphere and multiply by $D = 1.5$. Both routes agree, so the formula and the arithmetic are fine.</p>`,
            tex: [R`R_{rad} = 80\pi^2\left(\tfrac{1}{50}\right)^2 = 0.316\ \Omega, \qquad P_{rad} = \tfrac12 (20)^2 (0.316) = 63.2\ \text{W}`, R`S_{max} = \frac{P_{rad}\,D}{4\pi R^2} = \frac{(63.2)(1.5)}{4\pi (10^3)^2} = 7.54\times10^{-6}\ \text{W/m}^2`]
          }
        ],
        answers: [{ label: R`$S_{max}$`, value: R`$7.54\times10^{-6}\ \text{W/m}^2 = 7.54\ \mu\text{W/m}^2$, at $\theta = 90^\circ$` }],
      },

      /* ================= HW7 9.3 ================= */
      {
        id: 'ant-93', kind: 'homework', source: 'HW7 9.3', title: 'Short dipole at 45 degrees', minutes: 8, priority: 'core',
        statement: R`<p>A dipole 1 m long carries a 1 MHz current of amplitude 12 A. Find the average power density it radiates at a distance of 5 km, in a direction 45° away from the dipole axis.</p>`,
        fig: dipoleFig(45, { pt: 'R = 5 km' }),
        steps: [
          {
            title: 'Wavelength, then classify the antenna',
            body: R`<p>The problem only says "dipole", so you have to decide which formulas apply. Find the wavelength and compare. One meter against 300 m is tiny, so this is a short dipole and the Hertzian formulas are the right ones.</p>`,
            tex: R`\lambda = \frac{3\times10^8}{10^6} = 300\ \text{m}, \qquad \frac{l}{\lambda} = \frac{1}{300} \ll 1`
          },
          {
            title: 'Write the power density with its angle factor',
            body: R`<p>This time the direction is not the maximum, so the $\sin^2\theta$ factor stays. The angle in the formula is measured from the wire, and the problem gives 45° from the dipole axis, so $\theta = 45^\circ$ goes straight in.</p>`,
            tex: R`S(R,\theta) = S_0\sin^2\theta, \qquad S_0 = \frac{\eta_0\, k^2 I_0^2\, l^2}{32\pi^2 R^2}`
          },
          {
            title: 'Compute $kl$',
            body: R`<p>Same move as in 9.1. The product $kl$ is $2\pi$ times the length in wavelengths. Square it right away so you carry one number forward.</p>`,
            tex: R`kl = \frac{2\pi}{300}(1) = 0.02094, \qquad (kl)^2 = 4.39\times10^{-4}`
          },
          {
            title: 'Compute $S_0$',
            body: R`<p>Convert 5 km to $5\times10^3$ m before squaring. This is the broadside value, the most this dipole can deliver at that distance.</p>`,
            tex: R`S_0 = \frac{(377)(4.39\times10^{-4})(12)^2}{32\pi^2 (5\times10^3)^2} = 3.02\times10^{-9}\ \text{W/m}^2`
          },
          {
            title: 'Apply the angle',
            body: R`<p>At 45° from the wire, $\sin^2 45^\circ = 0.5$. So this direction gets exactly half the broadside power density. Box the answer with units.</p>`,
            tex: R`S = S_0 \sin^2 45^\circ = (3.02\times10^{-9})(0.5) = 1.51\times10^{-9}\ \text{W/m}^2`
          },
          {
            title: 'Sanity check',
            body: R`<p>The answer must be smaller than the broadside value, and it is, by the factor one half. The short form $S_0 = 15\pi I_0^2 (l/\lambda)^2/R^2$ gives $15\pi(144)(1/300)^2/(5000)^2 = 3.02\times10^{-9}$, the same $S_0$. A nanowatt per square meter from a very short antenna at 5 km is a reasonable size.</p>`
          }
        ],
        answers: [{ label: R`$S$ at 5 km, $\theta = 45^\circ$`, value: R`$1.51\times10^{-9}\ \text{W/m}^2 = 1.51\ \text{nW/m}^2$` }],
        yourWork: R`<p>Do the $l/\lambda$ check before choosing the short dipole formulas. A common slip is writing $(kl)^2 = 4.34\times10^{-4}$; the value is $4.39\times10^{-4}$. The final answer is 1.51 nW/m².</p>`
      },

      /* ================= HW8 9.6 ================= */
      {
        id: 'ant-96', kind: 'homework', source: 'HW8 9.6', title: 'AM dipole: efficiency, gain, power', minutes: 15, priority: 'core',
        statement: R`<p>A center-fed dipole 2 m long works in the AM band at 1 MHz. It is made of copper wire of radius 1 mm. Use $\sigma_c = 5.8\times10^7$ S/m and $\mu_c = \mu_0 = 4\pi\times10^{-7}$ H/m for copper.</p><ol type="a"><li>Find the radiation efficiency.</li><li>Find the antenna gain in dB.</li><li>What current amplitude makes the antenna radiate 80 W, and how much power must the generator supply?</li></ol>`,
        steps: [
          {
            title: 'Wavelength, then classify',
            body: R`<p>At 1 MHz the wavelength is 300 m, so a 2 m wire is 1/150 of a wavelength. That is a short dipole. So the facts to pull are $R_{rad} = 80\pi^2(l/\lambda)^2$ and $D = 1.5$.</p>`,
            tex: R`\lambda = 300\ \text{m}, \qquad \frac{l}{\lambda} = \frac{2}{300} = \frac{1}{150}`
          },
          {
            title: 'Radiation resistance',
            body: R`<p>This is the resistor that stands for power leaving as waves. For such a short antenna it is very small, which already hints that the efficiency will be poor.</p>`,
            tex: R`R_{rad} = 80\pi^2\left(\frac{1}{150}\right)^2 = 0.0351\ \Omega`
          },
          {
            title: 'Loss resistance of the wire',
            body: R`<p>At 1 MHz the current flows only in a thin skin on the wire surface. The square root is the resistance of one square of that skin. You multiply it by the wire length $l$ and divide by the circumference $2\pi a$, because a longer wire has more resistance and a fatter wire has more skin to carry current. The length $l$ must be in the formula.</p>`,
            tex: [R`R_{loss} = \frac{l}{2\pi a}\sqrt{\frac{\pi f \mu_c}{\sigma_c}}`, R`\sqrt{\frac{\pi (10^6)(4\pi\times10^{-7})}{5.8\times10^7}} = 2.61\times10^{-4}\ \Omega, \qquad \frac{l}{2\pi a} = \frac{2}{2\pi(0.001)} = 318.3`, R`R_{loss} = (318.3)(2.61\times10^{-4}) = 0.0830\ \Omega`]
          },
          {
            title: '(a) Efficiency',
            body: R`<p>Both resistors carry the same current, so the radiated fraction is $R_{rad}$ over the total. The loss resistor is more than twice the radiation resistor, so less than a third of the input power gets radiated.</p>`,
            tex: R`\xi = \frac{R_{rad}}{R_{rad}+R_{loss}} = \frac{0.0351}{0.0351 + 0.0830} = 0.297 = 29.7\%`
          },
          {
            title: '(b) Gain, then dB',
            body: R`<p>Gain is efficiency times directivity. Do the multiplication with plain numbers first, then convert the result to dB. A gain below 1 gives negative dB, which just means this antenna delivers less in its best direction than a lossless isotropic radiator would.</p>`,
            tex: [R`G = \xi D = (0.297)(1.5) = 0.446`, R`G_{dB} = 10\log_{10}(0.446) = -3.51\ \text{dB}`]
          },
          {
            title: '(c) Current for 80 W radiated',
            body: R`<p>Radiated power is the power in $R_{rad}$ only. Solve $P_{rad} = \tfrac12 I_0^2 R_{rad}$ for the current. The current is large because $R_{rad}$ is so small.</p>`,
            tex: R`I_0 = \sqrt{\frac{2P_{rad}}{R_{rad}}} = \sqrt{\frac{2(80)}{0.0351}} = 67.5\ \text{A}`
          },
          {
            title: '(c) Power the generator must supply',
            body: R`<p>This is the part that is easy to leave off. Efficiency is radiated power over supplied power, so the supply is the radiated power divided by $\xi$. The generator has to feed the heat loss as well as the radiation.</p>`,
            tex: R`P_t = \frac{P_{rad}}{\xi} = \frac{80}{0.297} = 269\ \text{W}`
          },
          {
            title: 'Sanity check',
            body: R`<p>$P_t$ must be bigger than $P_{rad}$, and 269 W is bigger than 80 W. You can also get it from the circuit: $\tfrac12 I_0^2 (R_{rad} + R_{loss}) = \tfrac12 (67.5)^2 (0.1181) = 269$ W. The difference, 189 W, is heat in the copper.</p>`
          }
        ],
        answers: [
          { label: R`(a) $\xi$`, value: R`$0.297$, or 29.7%` },
          { label: R`(b) $G$`, value: R`$0.446$, which is $-3.5$ dB` },
          { label: R`(c) $I_0$`, value: R`$67.5$ A` },
          { label: R`(c) $P_t$`, value: R`$269$ W` }
        ],
        yourWork: R`<p>Two things to watch. First, the loss resistance formula is $\frac{1}{2\pi r}\sqrt{\pi f\mu_c/\sigma_c}$ times the length $l$, so copy it onto your sheet with the $l$ in it (the value is 0.0830 Ω). Second, in (c) you find $I_0 = 67.5$ A and $P_t = P_{rad}/\xi$, and the last step is the number: 269 W. Parts (a) and (b) give 29.7% and −3.5 dB.</p>`
      },

      /* ================= HW8 9.10 ================= */
      {
        id: 'ant-910', kind: 'homework', source: 'HW8 9.10', title: 'Gain in dB from efficiency', minutes: 4, priority: 'core',
        statement: R`<p>An antenna has a radiation efficiency of 90% and a directivity of 7.0 dB. What is its gain in dB?</p>`,
        steps: [
          {
            title: 'Notice the mixed units',
            body: R`<p>The efficiency is a plain number, 0.9. The directivity is already in dB. The relation $G = \xi D$ is a product of plain numbers, so you cannot put 0.9 and 7.0 into it together. Decide on one form for both before you combine them.</p>`,
            tex: R`G = \xi D \quad \text{(plain numbers)} \qquad\Longleftrightarrow\qquad G_{dB} = \xi_{dB} + D_{dB}`
          },
          {
            title: 'Put the efficiency in dB',
            body: R`<p>The answer is wanted in dB, so the short route is to convert the efficiency. A number below 1 always gives a negative dB value. Ninety percent costs a little under half a dB.</p>`,
            tex: R`\xi_{dB} = 10\log_{10}(0.9) = -0.46\ \text{dB}`
          },
          {
            title: 'Add',
            body: R`<p>In dB, a product becomes a sum. Add the efficiency in dB to the directivity in dB and you have the gain in dB.</p>`,
            tex: R`G_{dB} = 7.0 + (-0.46) = 6.54\ \text{dB}`
          },
          {
            title: 'Sanity check with plain numbers',
            body: R`<p>Go the other way to confirm. 7.0 dB is $10^{0.7} = 5.01$. Times 0.9 gives 4.51, and $10\log_{10}(4.51) = 6.54$ dB. The gain came out slightly below the directivity, which is what loss should do. If you ever get a gain above the directivity, something was mixed up.</p>`,
            tex: R`D = 10^{0.7} = 5.01, \qquad G = (0.9)(5.01) = 4.51, \qquad 10\log_{10}(4.51) = 6.54\ \text{dB}`
          }
        ],
        answers: [{ label: R`$G$`, value: R`$6.54$ dB (plain number 4.51)` }],
        yourWork: R`<p>A common slip is a first line of $10\log_{10}(\xi D)$ with $D = 7$ still in dB, which gives 7.99 dB and is wrong. Add the dB values instead to get 6.54 dB. That is the exact check to repeat on the exam any time a gain arrives in dB.</p>`
      },

      /* ================= HW8 9.25 ================= */
      {
        id: 'ant-925', kind: 'homework', source: 'HW8 9.25', title: 'Effective area of a half-wave dipole', minutes: 6, priority: 'core',
        statement: R`<p>Find the effective area of a half-wave dipole at 100 MHz. Compare it with the physical cross section of the antenna if the wire is 2 cm in diameter.</p>`,
        steps: [
          {
            title: 'Wavelength',
            body: R`<p>Effective area depends on wavelength squared, so get $\lambda$ first. At 100 MHz it is 3 m. That also tells you the antenna itself is half of that, 1.5 m long.</p>`,
            tex: R`\lambda = \frac{3\times10^8}{100\times10^6} = 3\ \text{m}`
          },
          {
            title: 'Pull the directivity',
            body: R`<p>A half-wave dipole is one of the standard antennas, so its directivity is a number from your sheet. No loss is mentioned, so treat it as lossless and use $D$ directly in the effective area formula.</p>`,
            tex: R`D = 1.64`
          },
          {
            title: 'Effective area',
            body: R`<p>The effective area formula is the same for every antenna. It gives the size of the imaginary window that would collect the same power from a passing wave as this antenna does.</p>`,
            tex: R`A_e = \frac{\lambda^2 D}{4\pi} = \frac{(3)^2(1.64)}{4\pi} = 1.17\ \text{m}^2`
          },
          {
            title: 'Physical cross section and the ratio',
            body: R`<p>Seen from the side, the wire is a long thin rectangle: its length times its diameter. Divide the effective area by this to see how much more the antenna collects than its silhouette suggests.</p>`,
            tex: [R`A_p = \frac{\lambda}{2}\times d = (1.5)(0.02) = 0.03\ \text{m}^2`, R`\frac{A_e}{A_p} = \frac{1.17}{0.03} \approx 39`]
          },
          {
            title: 'Sanity check',
            body: R`<p>The effective area should come out near $\lambda^2/8$, and $9/8 = 1.125$ m² is close to 1.17. It is fine that this is far bigger than the wire. A thin wire disturbs the field around it over a region about a wavelength wide, so it gathers power from an area much larger than its own shadow.</p>`
          }
        ],
        answers: [
          { label: R`$A_e$`, value: R`$1.17\ \text{m}^2$` },
          { label: R`$A_p$ and ratio`, value: R`$0.03\ \text{m}^2$, so $A_e \approx 39\,A_p$` }
        ],
      },

      /* ================= HW8 9.27 ================= */
      {
        id: 'ant-927', kind: 'homework', source: 'HW8 9.27', title: 'TV broadcast link', minutes: 8, priority: 'core',
        statement: R`<p>A TV broadcast station uses a half-wave dipole and transmits 1 kW at 50 MHz. A home TV antenna with a gain of 3 dB is 30 km away. How much power does the home antenna receive?</p>`,
        fig: linkFig({ R: 'R = 30 km', tx: 'Half-wave dipole', txn: 'Pt = 1 kW, Gt = 1.64', rx: 'Home antenna', rxn: 'Gr = 3 dB', mid: '50 MHz, λ = 6 m' }),
        steps: [
          {
            title: 'List the five inputs',
            body: R`<p>Write the Friis list and fill it in. $P_t = 1000$ W. The transmitter is a half-wave dipole, so $G_t = 1.64$ (lossless, since nothing else is said). The receive gain is given in dB and has to be converted. The distance goes in meters.</p>`,
            tex: R`P_t = 10^3\ \text{W}, \quad G_t = 1.64, \quad G_r = 10^{3/10} = 2.0, \quad R = 3\times10^4\ \text{m}`
          },
          {
            title: 'Wavelength',
            body: R`<p>The last input is $\lambda$. At 50 MHz it is 6 m. Keep it in meters, the same unit as the distance, because the path factor in the next step is a ratio of the two lengths and the units have to cancel.</p>`,
            tex: R`\lambda = \frac{3\times10^8}{50\times10^6} = 6\ \text{m}`
          },
          {
            title: 'The path factor',
            body: R`<p>Compute the bracket on its own so you can see its size. Divide first, then square the result. This factor is always very small, because it compares one wavelength with a sphere many kilometers across.</p>`,
            tex: R`\left(\frac{\lambda}{4\pi R}\right)^2 = \left(\frac{6}{4\pi(3\times10^4)}\right)^2 = (1.59\times10^{-5})^2 = 2.53\times10^{-10}`
          },
          {
            title: 'Friis',
            body: R`<p>Multiply the transmit power by both gains and the path factor. A kilowatt goes out and under a microwatt arrives, which is typical of a broadcast link.</p>`,
            tex: R`P_{rec} = P_t G_t G_r\left(\frac{\lambda}{4\pi R}\right)^2 = (10^3)(1.64)(2)(2.53\times10^{-10}) = 8.3\times10^{-7}\ \text{W}`
          },
          {
            title: 'Sanity check with the two-step route',
            body: R`<p>Do it as power density times effective area. $S = (1000)(1.64)/(4\pi(3\times10^4)^2) = 1.45\times10^{-7}$ W/m². $A_e = (6)^2(2)/(4\pi) = 5.73$ m². The product is $8.3\times10^{-7}$ W again. If the two routes disagree, the usual cause is $4\pi R^2$ written where $(4\pi R)^2$ belongs.</p>`
          }
        ],
        answers: [{ label: R`$P_{rec}$`, value: R`$8.3\times10^{-7}\ \text{W} = 0.83\ \mu\text{W}$` }],
        yourWork: R`<p>Convert 3 dB to 2 before multiplying. Writing Friis as $S$ times $A_e$ is a good way to remember where the $(4\pi R)^2$ comes from. The answer is 8.3 × 10⁻⁷ W.</p>`
      },

      /* ================= HW8 9.29 ================= */
      {
        id: 'ant-929', kind: 'homework', source: 'HW8 9.29', title: 'Dish link with signal-to-noise', minutes: 12, priority: 'core',
        statement: R`<p>A 6 GHz communication link has a transmit antenna with gain 20 dB and a receive antenna with gain 23 dB, 20 km apart, properly aligned and matched. The transmitter supplies $P_t = 10$ W.</p><ol type="a"><li>Find the power density at the receiving antenna.</li><li>Find the received power.</li><li>If the system noise temperature is $T_{sys} = 1000$ K and the receiver bandwidth is 20 MHz, find the signal-to-noise ratio in dB.</li></ol>`,
        fig: linkFig({ R: 'R = 20 km', txn: 'Pt = 10 W, Gt = 20 dB', rxn: 'Gr = 23 dB', mid: '6 GHz, λ = 0.05 m' }),
        steps: [
          {
            title: 'Convert everything first',
            body: R`<p>Both gains are in dB, so convert them before touching a formula. 20 dB is exactly 100. 23 dB is 20 dB plus 3 dB, so about 100 times 2. The wavelength at 6 GHz is 5 cm and the distance is $2\times10^4$ m.</p>`,
            tex: R`G_t = 10^{20/10} = 100, \qquad G_r = 10^{23/10} = 199.5 \approx 200, \qquad \lambda = \frac{3\times10^8}{6\times10^9} = 0.05\ \text{m}`
          },
          {
            title: '(a) Power density at the receiver',
            body: R`<p>Only the transmitter matters for this part. Spread 10 W over a sphere of radius 20 km and multiply by the transmit gain. The receive antenna has not entered yet.</p>`,
            tex: R`S = \frac{P_t G_t}{4\pi R^2} = \frac{(10)(100)}{4\pi(2\times10^4)^2} = 1.99\times10^{-7}\ \text{W/m}^2`
          },
          {
            title: '(b) Effective area of the receive antenna',
            body: R`<p>Now bring in the receiver. Its gain and the wavelength set the size of its collecting window. Even with a gain of 200 the window is small here, because the wavelength is only 5 cm.</p>`,
            tex: R`A_e = \frac{\lambda^2 G_r}{4\pi} = \frac{(0.05)^2(199.5)}{4\pi} = 0.0397\ \text{m}^2`
          },
          {
            title: '(b) Received power',
            body: R`<p>Received power is the power density from part (a) times the effective area. This is why the problem asked for $S$ first.</p>`,
            tex: R`P_{rec} = S A_e = (1.99\times10^{-7})(0.0397) = 7.9\times10^{-9}\ \text{W}`
          },
          {
            title: '(c) Noise power',
            body: R`<p>Every receiver has thermal noise. Its power is Boltzmann's constant times the system noise temperature times the bandwidth. Put the bandwidth in hertz. This formula may not have come up in lecture, so keep it as one line on your sheet in case a part like this appears.</p>`,
            tex: R`P_n = K\,T_{sys}\,B = (1.38\times10^{-23})(1000)(2\times10^7) = 2.76\times10^{-13}\ \text{W}`
          },
          {
            title: '(c) Signal-to-noise ratio in dB',
            body: R`<p>The ratio is signal power over noise power, a plain number. The question asks for dB, so take $10\log_{10}$ of the ratio as the last move.</p>`,
            tex: [R`\text{SNR} = \frac{P_{rec}}{P_n} = \frac{7.9\times10^{-9}}{2.76\times10^{-13}} = 2.86\times10^{4}`, R`\text{SNR}_{dB} = 10\log_{10}(2.86\times10^{4}) = 44.6\ \text{dB}`]
          },
          {
            title: 'Sanity check',
            body: R`<p>Friis in one line gives $(10)(100)(199.5)\left(0.05/(4\pi\cdot 2\times10^4)\right)^2 = 7.9\times10^{-9}$ W, matching part (b). The received power is nanowatts, far below the 10 W sent. The signal sits about 45 dB above the noise, a comfortable margin, which is believable for two high gain dishes.</p>`
          }
        ],
        answers: [
          { label: R`(a) $S$`, value: R`$1.99\times10^{-7}\ \text{W/m}^2$` },
          { label: R`(b) $P_{rec}$`, value: R`$7.9\times10^{-9}\ \text{W} = 7.9$ nW` },
          { label: R`(c) SNR`, value: R`$2.86\times10^{4}$, which is $44.6$ dB` }
        ],
        yourWork: R`<p>Part (c) is easy to skip. It is two lines: noise power $KT_{sys}B = 2.76\times10^{-13}$ W, then the ratio in dB, 44.6 dB. Parts (a) and (b) give 1.99 × 10⁻⁷ W/m² and 7.9 × 10⁻⁹ W.</p>`
      },

      /* ================= HW8 9.30(a) ================= */
      {
        id: 'ant-930a', kind: 'homework', source: 'HW8 9.30(a)', title: 'Two half-wave dipoles on towers', minutes: 10, priority: 'core',
        statement: R`<p>Two vertical half-wave dipoles point toward each other from the tops of two 100 m towers that are 5 km apart. The transmit antenna is driven by a 50 MHz current of amplitude $I_0 = 2$ A. Both antennas are lossless.</p><ol type="a"><li>Ignoring the ground, find the power received by the receive antenna.</li></ol>`,
        fig: groundFig(false),
        steps: [
          {
            title: 'Wavelength',
            body: R`<p>Start with $\lambda$, as always. At 50 MHz it is 6 m. The antennas are half-wave dipoles by name, so their length does not need checking.</p>`,
            tex: R`\lambda = \frac{3\times10^8}{50\times10^6} = 6\ \text{m}`
          },
          {
            title: 'Transmit power from the current',
            body: R`<p>You are given a current, and Friis wants a power. A half-wave dipole has $R_{rad} \approx 73\ \Omega$, and with no loss everything fed in is radiated. So the transmit power is the power in that 73 Ω.</p>`,
            tex: R`P_t = \tfrac12 I_0^2 R_{rad} = \tfrac12 (2)^2 (73) = 146\ \text{W}`
          },
          {
            title: 'Gains',
            body: R`<p>Lossless means gain equals directivity, 1.64 for each antenna. Two vertical dipoles at the same height look at each other broadside, at $\theta = 90^\circ$, which is the direction of maximum radiation. So you use the full 1.64 for both.</p>`,
            tex: R`G_t = G_r = D = 1.64`
          },
          {
            title: 'Path factor',
            body: R`<p>Distance in meters, then divide and square. Keep this number: part (b) of the homework and the 2020 final both reuse the same structure.</p>`,
            tex: R`\left(\frac{\lambda}{4\pi R}\right)^2 = \left(\frac{6}{4\pi(5000)}\right)^2 = (9.55\times10^{-5})^2 = 9.12\times10^{-9}`
          },
          {
            title: 'Friis',
            body: R`<p>Multiply the four pieces together: the transmit power, the two gains and the path factor. Give the answer in watts and also in microwatts, so its size is easy to read and easy to compare with part (b).</p>`,
            tex: R`P_{rec} = (146)(1.64)(1.64)(9.12\times10^{-9}) = 3.58\times10^{-6}\ \text{W} = 3.58\ \mu\text{W}`
          },
          {
            title: 'Sanity check',
            body: R`<p>Microwatts received from 146 W over 5 km is a sensible size. Check that you squared the 1.64 (two antennas, two gains) and that 73 Ω went into the power, with the one half in front. The 2020 final asks this same question with Hertzian dipoles first and half-wave dipoles second.</p>`
          }
        ],
        answers: [
          { label: R`$P_t$`, value: R`$146$ W` },
          { label: R`(a) $P_{rec}$`, value: R`$3.58\times10^{-6}\ \text{W} = 3.58\ \mu\text{W}$` }
        ],
        yourWork: R`<p>The answer is 3.58 µW, from the current to 146 W with $R_{rad} = 73\ \Omega$ and 1.64 for both gains. This is the closest homework problem to the 2020 final's Problem 4, so be able to redo it from a blank page.</p>`
      },

      /* ================= HW8 9.30(b) ================= */
      {
        id: 'ant-930b', kind: 'homework', source: 'HW8 9.30(b)', title: 'Same link with ground reflection', minutes: 18, priority: 'extra',
        statement: R`<p>Same setup as part (a): two vertical half-wave dipoles on 100 m towers 5 km apart, 50 MHz, $I_0 = 2$ A, and 3.58 µW received by the direct path alone.</p><ol type="a" start="2"><li>Now include the wave that reflects off the ground. The ground is flat with $\epsilon_r = 9$ and conductivity $\sigma = 10^{-3}$ S/m. Find the received power.</li></ol>`,
        fig: groundFig(true),
        steps: [
          {
            title: 'See the two rays',
            body: R`<p>The receiver now gets two copies of the wave. One travels straight across. The other goes down to the ground halfway between the towers and bounces up. They arrive with different phases, so you add them as phasors. The received power from part (a) then gets multiplied by the squared size of that sum.</p>`,
            tex: R`\tilde{E}_{total} = \tilde{E}_{direct} + \tilde{E}_{reflected}`
          },
          {
            title: 'Is the ground a plain dielectric here?',
            body: R`<p>The ground has some conductivity, so check whether it matters at 50 MHz. Compare $\sigma$ with $\omega\epsilon$. The ratio is 0.04, much less than 1, so the ground behaves like a low loss dielectric and you can use $\epsilon_r = 9$ in the ordinary reflection formulas.</p>`,
            tex: R`\frac{\sigma}{\omega\epsilon} = \frac{10^{-3}}{2\pi(5\times10^7)(9)(8.854\times10^{-12})} = 0.04 \ll 1`
          },
          {
            title: 'Geometry: extra path and angle of incidence',
            body: R`<p>By symmetry the bounce point is in the middle, 2500 m from each tower. Each leg of the reflected ray is the hypotenuse of a 2500 m by 100 m triangle. The angle of incidence is measured from the vertical normal to the ground, so it is nearly 90°. The ray barely grazes the surface.</p>`,
            tex: [R`R_2 = 2\sqrt{2500^2 + 100^2} = 5004.0\ \text{m}, \qquad \Delta R = R_2 - R_1 = 4.0\ \text{m}`, R`\theta_i = \tan^{-1}\!\left(\frac{2500}{100}\right) = 87.71^\circ`]
          },
          {
            title: 'Which polarization?',
            body: R`<p>The plane of incidence is the vertical plane that contains both towers. Vertical dipoles make an electric field that lies in that plane. An E field in the plane of incidence is parallel polarization, so you need $\Gamma_\parallel$.</p>`
          },
          {
            title: 'Reflection coefficient',
            body: R`<p>Use the parallel formula written with $\epsilon_r$, for a wave going from air into a nonmagnetic dielectric. At this angle $\cos\theta_i = 0.0400$ and $\sin^2\theta_i = 0.9984$. The result is positive and fairly large, because the angle is beyond the Brewster angle of 71.6° and close to grazing.</p>`,
            tex: R`\Gamma_\parallel = \frac{-\epsilon_r\cos\theta_i + \sqrt{\epsilon_r - \sin^2\theta_i}}{\epsilon_r\cos\theta_i + \sqrt{\epsilon_r - \sin^2\theta_i}} = \frac{-0.360 + 2.829}{0.360 + 2.829} = 0.774`
          },
          {
            title: 'Phase delay from the longer path',
            body: R`<p>The reflected ray travels 4.0 m farther. Each wavelength of extra path is 360° of delay, and the wavelength is 6 m. So the reflected wave arrives 240° behind the direct one from path length alone.</p>`,
            tex: R`k\,\Delta R = \frac{2\pi}{6}(4.0) = \frac{4\pi}{3} = 240^\circ`
          },
          {
            title: 'The sign flip for the vertical field',
            body: R`<p>This is the subtle step. In the course's convention for parallel polarization, the incident field is drawn along $(\hat{\mathbf{x}}\cos\theta_i - \hat{\mathbf{z}}\sin\theta_i)$ and the reflected field along $(\hat{\mathbf{x}}\cos\theta_r + \hat{\mathbf{z}}\sin\theta_r)$, with $\hat{\mathbf{z}}$ normal to the surface. The components normal to the surface, which here are the vertical ones the dipole receives, have opposite reference signs. So a positive $\Gamma_\parallel$ means the vertical field comes back flipped. Near grazing, almost all of the field is vertical, so the reflected wave carries a factor $-\Gamma_\parallel$, an extra 180°.</p>`,
            tex: R`\frac{E^r_{vertical}}{E^i_{vertical}} = -\Gamma_\parallel = -0.774`
          },
          {
            title: 'Add the two phasors',
            body: R`<p>Take the direct field as the reference, size 1. The reflected one has size 0.774 and total phase $-240^\circ - 180^\circ$, which is the same as $-60^\circ$. For power you need the squared magnitude of the sum, and the cross term carries the cosine of the phase difference.</p>`,
            tex: [R`\tilde{E}_{total} = \tilde{E}_d\left[1 - 0.774\,e^{-j240^\circ}\right] = \tilde{E}_d\left[1 + 0.774\,e^{-j60^\circ}\right]`, R`\left|1 + 0.774\,e^{-j60^\circ}\right|^2 = 1 + 0.774^2 + 2(0.774)\cos 60^\circ = 2.37`]
          },
          {
            title: 'Received power',
            body: R`<p>Power goes as field squared, so scale the direct-path answer by 2.37. The ground reflection more than doubles the received power in this geometry, because the two waves end up only 60° apart and mostly add.</p>`,
            tex: R`P_{rec} = (3.58\ \mu\text{W})(2.37) = 8.5\ \mu\text{W}`
          },
          {
            title: 'Sanity check',
            body: R`<p>With a reflected wave of relative size 0.774, the factor must lie between $(1-0.774)^2 = 0.05$ and $(1+0.774)^2 = 3.15$. The value 2.37 is inside that range. If you forget the sign flip you get a factor of 0.82 and 2.9 µW, so the flip changes the answer a lot. The small things ignored here (the reflected path is 0.08% longer, and its ray leaves 2.3° off broadside) change the result by well under 1%.</p>`
          }
        ],
        answers: [
          { label: R`$\theta_i$, $\Delta R$`, value: R`$87.7^\circ$, $4.0$ m` },
          { label: R`$\Gamma_\parallel$`, value: R`$0.774$ (vertical field picks up $-0.774$)` },
          { label: R`(b) $P_{rec}$`, value: R`$8.5\ \mu\text{W}$` }
        ],
        yourWork: R`<p>The answer is 8.5 µW: 4 m of extra path, 87.7°, the low loss check on the ground, $\Gamma_\parallel = 0.774$, 240° of delay plus 180° for the flip, then $1 + 0.774^2 + 2(0.774)\cos 60^\circ = 2.37$. The line worth stating carefully is the reason for the 180°: it comes from the opposite reference directions of the vertical components in the parallel polarization convention, as in step 7.</p>`
      },

      /* ================= HW8 9.16 ================= */
      {
        id: 'ant-916', kind: 'homework', source: 'HW8 9.16', title: 'Short dipole with triangular current', minutes: 15, priority: 'extra',
        statement: R`<p>A short dipole of length $l \ll \lambda$ lies on the $z$ axis. A more realistic model than constant current lets the current fall to zero at the ends in a triangle: $\tilde{I}(z) = I_0(1 - 2|z|/l)$ for $-l/2 \le z \le l/2$. Using this current, find</p><ol type="a"><li>the far-zone field $\tilde{\mathbf{E}}(R,\theta,\phi)$,</li><li>the power density $S(R,\theta)$,</li><li>the directivity $D$,</li><li>the radiation resistance $R_{rad}$.</li></ol>`,
        steps: [
          {
            title: 'The idea: many tiny Hertzian dipoles',
            body: R`<p>Chop the wire into tiny pieces. Each piece is a Hertzian dipole with its own current $\tilde{I}(z)$. Because the whole wire is much shorter than a wavelength, every piece is at essentially the same distance and phase from the observation point. So the fields just add, and the result is the Hertzian field with $I_0 l$ replaced by the integral of the current along the wire.</p>`,
            tex: R`I_0\, l \;\;\longrightarrow\;\; \int_{-l/2}^{l/2} \tilde{I}(z)\,dz`
          },
          {
            title: 'Integrate the current',
            body: R`<p>The integral of a triangle is its area: half the base times the height. The base is $l$ and the height is $I_0$. So the triangular current acts like a uniform current of half the strength.</p>`,
            tex: R`\int_{-l/2}^{l/2} I_0\left(1 - \frac{2|z|}{l}\right)dz = \frac{I_0\, l}{2}`
          },
          {
            title: '(a) Far field',
            body: R`<p>Take the Hertzian far field from your sheet and put in $I_0 l/2$. The field is half the Hertzian one. The direction ($\hat{\boldsymbol{\theta}}$), the $\sin\theta$ and the $e^{-jkR}/R$ are unchanged.</p>`,
            tex: R`\tilde{\mathbf{E}} = \hat{\boldsymbol{\theta}}\; \frac{j\eta_0 k I_0 l}{8\pi R}\,\sin\theta\; e^{-jkR}`
          },
          {
            title: '(b) Power density',
            body: R`<p>Power density is $|\tilde{E}|^2/2\eta_0$. Half the field means a quarter of the power density compared with the Hertzian dipole. Remember to square the $\sin\theta$ along with everything else.</p>`,
            tex: R`S(R,\theta) = \frac{|\tilde{E}|^2}{2\eta_0} = \frac{\eta_0 k^2 I_0^2 l^2}{128\pi^2 R^2}\sin^2\theta = \frac{15\pi\, I_0^2}{4R^2}\left(\frac{l}{\lambda}\right)^2\sin^2\theta`
          },
          {
            title: '(c) Directivity',
            body: R`<p>Directivity only depends on the shape of the pattern, and the shape is still $\sin^2\theta$. So the pattern solid angle and the directivity are the same as for the Hertzian dipole.</p>`,
            tex: R`\Omega_p = \int_0^{2\pi}\!\!\int_0^{\pi}\sin^2\theta\,\sin\theta\,d\theta\,d\phi = 2\pi\cdot\frac{4}{3} = \frac{8\pi}{3}, \qquad D = \frac{4\pi}{\Omega_p} = 1.5`
          },
          {
            title: 'Total radiated power',
            body: R`<p>To get $R_{rad}$ you need the total power. Integrating $S$ over a sphere is the same as multiplying the peak value by $R^2$ and by the pattern solid angle you just found. The $R^2$ cancels, as it must.</p>`,
            tex: R`P_{rad} = S_{max} R^2\, \Omega_p = \frac{15\pi\, I_0^2}{4}\left(\frac{l}{\lambda}\right)^2\cdot\frac{8\pi}{3} = 10\pi^2 I_0^2\left(\frac{l}{\lambda}\right)^2`
          },
          {
            title: '(d) Radiation resistance',
            body: R`<p>This is the part that is easy to leave blank. Set the radiated power equal to $\tfrac12 I_0^2 R_{rad}$ and solve. The $I_0^2$ cancels and you are left with a number times $(l/\lambda)^2$.</p>`,
            tex: R`R_{rad} = \frac{2P_{rad}}{I_0^2} = 20\pi^2\left(\frac{l}{\lambda}\right)^2 \approx 197\left(\frac{l}{\lambda}\right)^2\ \Omega`
          },
          {
            title: 'Sanity check',
            body: R`<p>Half the field gives a quarter of the power, and $20\pi^2$ is one quarter of the Hertzian $80\pi^2$. It also matches the Lab 6 formula from Professor Prata's lecture, $R_i = (l/\lambda_0)^2\eta_0\pi/6$, since $\eta_0\pi/6 = 20\pi^2$. On the exam, use $80\pi^2(l/\lambda)^2$ for a Hertzian or short dipole, as HW8 9.6 and the 2020 final do, unless the problem says the current is triangular.</p>`
          }
        ],
        answers: [
          { label: R`(a) $\tilde{\mathbf{E}}$`, value: R`$\hat{\boldsymbol{\theta}}\,\dfrac{j\eta_0 k I_0 l}{8\pi R}\sin\theta\, e^{-jkR}$` },
          { label: R`(b) $S$`, value: R`$\dfrac{\eta_0 k^2 I_0^2 l^2}{128\pi^2R^2}\sin^2\theta$` },
          { label: R`(c) $D$`, value: R`$1.5$` },
          { label: R`(d) $R_{rad}$`, value: R`$20\pi^2 (l/\lambda)^2 \approx 197\,(l/\lambda)^2\ \Omega$` }
        ],
        yourWork: R`<p>Part (d) is easy to leave blank. It is two lines from what you already have: $P_{rad} = 10\pi^2 I_0^2 (l/\lambda)^2$, so $R_{rad} = 20\pi^2 (l/\lambda)^2$. A common slip in (b) is writing $\sin\theta$ where $\sin^2\theta$ belongs.</p>`
      },

      /* ================= VARIANT 1 ================= */
      {
        id: 'ant-v1', kind: 'variant', source: 'Like HW8 9.27', title: 'Monopole on the receiving end', minutes: 12, priority: 'core',
        statement: R`<p>A lossless half-wave dipole is fed 25 W at 150 MHz. A quarter-wave monopole with a radiation efficiency of 85% sits 8 km away. Each antenna is in the other's direction of maximum radiation.</p><ol type="a"><li>Find the wavelength.</li><li>Find the gain of each antenna as a plain number.</li><li>Find the power density at the monopole.</li><li>Find the effective area of the monopole.</li><li>Find the received power.</li></ol>`,
        fig: linkFig({ R: 'R = 8 km', tx: 'Half-wave dipole', txn: '25 W in, lossless', rx: 'λ/4 monopole', rxn: 'efficiency 85%', mid: '150 MHz' }),
        steps: [
          {
            title: '(a) Wavelength',
            body: R`<p>Frequency to wavelength first. At 150 MHz the wavelength is 2 m. Write the distance in meters while you are here: 8 km is 8000 m.</p>`,
            tex: R`\lambda = \frac{3\times10^8}{150\times10^6} = 2\ \text{m}`
          },
          {
            title: '(b) Transmit gain',
            body: R`<p>The transmitter is a lossless half-wave dipole. Lossless means $\xi = 1$, so its gain equals its directivity from the fact table.</p>`,
            tex: R`G_t = D = 1.64`
          },
          {
            title: '(b) Receive gain, with the efficiency',
            body: R`<p>For the monopole, use the rule: double the gain of the half-wave dipole, so $D = 3.28$. This antenna is not lossless, so multiply by the efficiency to get the gain. The gain is what goes into every later formula.</p>`,
            tex: R`D_r = 2(1.64) = 3.28, \qquad G_r = \xi D_r = (0.85)(3.28) = 2.79`
          },
          {
            title: '(c) Power density at the monopole',
            body: R`<p>Spread the 25 W over a sphere of radius 8000 m and multiply by the transmit gain. The receive antenna plays no part in this number.</p>`,
            tex: R`S = \frac{P_t G_t}{4\pi R^2} = \frac{(25)(1.64)}{4\pi(8000)^2} = 5.10\times10^{-8}\ \text{W/m}^2`
          },
          {
            title: '(d) Effective area',
            body: R`<p>Use the gain, including the 85%, because a lossy antenna delivers less of what it intercepts to its terminals. The formula is the usual one.</p>`,
            tex: R`A_e = \frac{\lambda^2 G_r}{4\pi} = \frac{(2)^2(2.79)}{4\pi} = 0.887\ \text{m}^2`
          },
          {
            title: '(e) Received power',
            body: R`<p>Multiply the power density by the effective area. Express it in nanowatts so the size is easy to read.</p>`,
            tex: R`P_{rec} = S A_e = (5.10\times10^{-8})(0.887) = 4.52\times10^{-8}\ \text{W} = 45.2\ \text{nW}`
          },
          {
            title: 'Sanity check',
            body: R`<p>Friis in one line: $(25)(1.64)(2.79)\left(2/(4\pi\cdot 8000)\right)^2 = 4.52\times10^{-8}$ W, the same. If you had forgotten the efficiency you would get 53.2 nW, which is the answer divided by 0.85. Loss can only lower the received power, so the right answer is the smaller one.</p>`
          }
        ],
        answers: [
          { label: R`(a) $\lambda$`, value: R`$2$ m` },
          { label: R`(b) $G_t$, $G_r$`, value: R`$1.64$ and $2.79$` },
          { label: R`(c) $S$`, value: R`$5.10\times10^{-8}\ \text{W/m}^2$` },
          { label: R`(d) $A_e$`, value: R`$0.887\ \text{m}^2$` },
          { label: R`(e) $P_{rec}$`, value: R`$4.52\times10^{-8}\ \text{W} = 45.2$ nW` }
        ]
      },

      /* ================= VARIANT 2 ================= */
      {
        id: 'ant-v2', kind: 'variant', source: 'Like HW8 9.29, solved backward', title: 'How much power, how far', minutes: 12, priority: 'core',
        statement: R`<p>A 2.4 GHz link uses a transmit antenna with 12 dBi of gain and a receive antenna with 8 dBi of gain, matched and pointed at each other. The receiver needs at least 2 nW to work.</p><ol type="a"><li>Convert both gains to plain numbers.</li><li>Find the wavelength.</li><li>What transmit power is needed at a range of 3 km?</li><li>If the transmitter is limited to 0.5 W, what is the longest range that still delivers 2 nW?</li></ol>`,
        steps: [
          {
            title: '(a) Convert the gains',
            body: R`<p>Use $G = 10^{G_{dB}/10}$ on each. There is also a shortcut worth seeing: Friis only needs the product $G_tG_r$, and in dB a product is a sum. 12 dB plus 8 dB is 20 dB, which is exactly 100.</p>`,
            tex: R`G_t = 10^{1.2} = 15.8, \qquad G_r = 10^{0.8} = 6.31, \qquad G_tG_r = 10^{2.0} = 100`
          },
          {
            title: '(b) Wavelength',
            body: R`<p>At 2.4 GHz the wavelength is 12.5 cm. Write it as 0.125 m, because the distance in the path factor will be in meters and the two lengths must be in the same unit for the ratio to make sense.</p>`,
            tex: R`\lambda = \frac{3\times10^8}{2.4\times10^9} = 0.125\ \text{m}`
          },
          {
            title: '(c) Path factor at 3 km',
            body: R`<p>Compute the bracket with $R = 3000$ m. Divide, then square. You will divide the required received power by this.</p>`,
            tex: R`\left(\frac{\lambda}{4\pi R}\right)^2 = \left(\frac{0.125}{4\pi(3000)}\right)^2 = (3.32\times10^{-6})^2 = 1.10\times10^{-11}`
          },
          {
            title: '(c) Solve Friis for the transmit power',
            body: R`<p>Friis is one equation with five quantities. Here the unknown is $P_t$, so move everything else to the other side. Put the required received power on top, in watts.</p>`,
            tex: R`P_t = \frac{P_{rec}}{G_tG_r\left(\dfrac{\lambda}{4\pi R}\right)^2} = \frac{2\times10^{-9}}{(100)(1.10\times10^{-11})} = 1.82\ \text{W}`
          },
          {
            title: '(d) Solve Friis for the range',
            body: R`<p>Now $P_t$ is fixed at 0.5 W and $R$ is the unknown. $R$ sits inside the squared bracket, so when you solve for it a square root appears. Rearrange with symbols first, then put the numbers in.</p>`,
            tex: [R`R = \frac{\lambda}{4\pi}\sqrt{\frac{P_t\,G_tG_r}{P_{rec}}}`, R`R = \frac{0.125}{4\pi}\sqrt{\frac{(0.5)(100)}{2\times10^{-9}}} = (9.95\times10^{-3})(1.58\times10^{5}) = 1573\ \text{m} \approx 1.57\ \text{km}`]
          },
          {
            title: 'Sanity check',
            body: R`<p>Received power falls as $1/R^2$. Going from 1.82 W down to 0.5 W is a power cut by a factor of 3.64, so the range should shrink by $\sqrt{3.64} = 1.907$. And $3000/1.907 = 1573$ m, which matches. Less power available, shorter range: the direction makes sense too.</p>`
          }
        ],
        answers: [
          { label: R`(a) $G_t$, $G_r$`, value: R`$15.8$ and $6.31$ (product exactly 100)` },
          { label: R`(b) $\lambda$`, value: R`$0.125$ m` },
          { label: R`(c) $P_t$ at 3 km`, value: R`$1.82$ W` },
          { label: R`(d) longest range with 0.5 W`, value: R`$1573$ m, about $1.57$ km` }
        ]
      },

      /* ================= VARIANT 3 ================= */
      {
        id: 'ant-v3', kind: 'variant', source: 'Like HW7 9.1 and 9.3', title: 'Hertzian dipole from scratch', minutes: 12, priority: 'core',
        statement: R`<p>A lossless dipole 3 cm long on the $z$ axis carries a 500 MHz current of amplitude $I_0 = 4$ A.</p><ol type="a"><li>Show that it can be treated as a Hertzian (short) dipole.</li><li>Find its radiation resistance.</li><li>Find the total power it radiates.</li><li>Find the power density 2 km away in a direction 60° from the dipole axis.</li><li>Find the electric field amplitude at that point.</li></ol>`,
        fig: dipoleFig(60, { pt: 'R = 2 km' }),
        steps: [
          {
            title: '(a) Compare the length with the wavelength',
            body: R`<p>At 500 MHz the wavelength is 0.6 m. The 3 cm wire is one twentieth of that, comfortably short, so the Hertzian formulas apply. Always show this ratio when the problem does not name the antenna type for you.</p>`,
            tex: R`\lambda = \frac{3\times10^8}{5\times10^8} = 0.6\ \text{m}, \qquad \frac{l}{\lambda} = \frac{0.03}{0.6} = \frac{1}{20} \ll 1`
          },
          {
            title: '(b) Radiation resistance',
            body: R`<p>Copy the short dipole formula and put in the ratio you just found. Note the length entered in meters, 0.03, before dividing.</p>`,
            tex: R`R_{rad} = 80\pi^2\left(\frac{1}{20}\right)^2 = 1.97\ \Omega`
          },
          {
            title: '(c) Radiated power',
            body: R`<p>Lossless, so all the power in $R_{rad}$ is radiated and there is nothing else. Use the peak current with the one half.</p>`,
            tex: R`P_{rad} = \tfrac12 I_0^2 R_{rad} = \tfrac12 (4)^2 (1.97) = 15.8\ \text{W}`
          },
          {
            title: '(d) Peak power density at 2 km',
            body: R`<p>First find the broadside value. Spread the radiated power over a sphere of radius 2000 m and multiply by $D = 1.5$. This is $S_0$, the largest the dipole can do at that distance.</p>`,
            tex: R`S_0 = \frac{P_{rad}\,D}{4\pi R^2} = \frac{(15.8)(1.5)}{4\pi(2000)^2} = 4.71\times10^{-7}\ \text{W/m}^2`
          },
          {
            title: '(d) Apply the direction',
            body: R`<p>The asked direction is 60° from the wire, so multiply by $\sin^2 60^\circ = 0.75$. Three quarters of the broadside value reaches that point.</p>`,
            tex: R`S = S_0\sin^2 60^\circ = (4.71\times10^{-7})(0.75) = 3.53\times10^{-7}\ \text{W/m}^2`
          },
          {
            title: '(e) Field amplitude from power density',
            body: R`<p>In the far zone the wave is locally a plane wave, so power density and field amplitude are tied by $S = |\tilde{E}|^2/2\eta_0$. Solve for the field. The answer comes out in volts per meter.</p>`,
            tex: R`|\tilde{E}| = \sqrt{2\eta_0 S} = \sqrt{2(377)(3.53\times10^{-7})} = 0.0163\ \text{V/m} = 16.3\ \text{mV/m}`
          },
          {
            title: 'Sanity check',
            body: R`<p>Check $S_0$ with the direct formula: $15\pi I_0^2 (l/\lambda)^2/R^2 = 15\pi(16)(1/20)^2/(2000)^2 = 4.71\times10^{-7}$ W/m², the same. The value at 60° is below the peak, as it should be. Units went W, then W/m², then V/m.</p>`
          }
        ],
        answers: [
          { label: R`(a) $l/\lambda$`, value: R`$1/20$, so short` },
          { label: R`(b) $R_{rad}$`, value: R`$1.97\ \Omega$` },
          { label: R`(c) $P_{rad}$`, value: R`$15.8$ W` },
          { label: R`(d) $S$ at 2 km, $60^\circ$`, value: R`$3.53\times10^{-7}\ \text{W/m}^2$` },
          { label: R`(e) $|\tilde{E}|$`, value: R`$16.3$ mV/m` }
        ]
      },

      /* ================= VARIANT 4 (arrays) ================= */
      {
        id: 'ant-v4', kind: 'variant', source: 'Like the Week 15 lecture (arrays)', title: 'Two dipoles, 1.5 wavelengths apart', minutes: 10, priority: 'extra',
        statement: R`<p>Two identical Hertzian dipoles point along $z$ and sit on the $z$ axis a distance $s = 3\lambda/2$ apart. They are fed with the same amplitude and the same phase.</p><ol type="a"><li>Write the array factor.</li><li>Find every angle $\theta$ between 0° and 180° where the array factor is zero.</li><li>Find the angles where the array factor has its largest size.</li><li>Compared with one dipole alone at broadside, how much bigger is the total field at $\theta = 90^\circ$ and at the peak near 48°? How much bigger is the power density at 90°?</li></ol>`,
        fig: polarFig([
          { fn: AF15, color: 'var(--h)', dash: '5 4', label: '|AF| = |2 cos(1.5π cos θ)|', max: 2 },
          { fn: (t) => AF15(t) * Math.sin(t), color: 'var(--e)', label: 'total = |AF| × sin θ', max: 2 }
        ], 'Polar plot against the angle from the z axis of the array factor for two elements spaced one and a half wavelengths apart, and of the total pattern after multiplying by the sine pattern of one dipole', ['outer circle = 2 × one dipole', 'AF nulls: 0°, 70.5°, 109.5°, 180°']),
        steps: [
          {
            title: '(a) Array factor for two in-phase elements',
            body: R`<p>For two equal, in-phase elements a distance $s$ apart along $z$, the lecture result is $AF = 2\cos\!\left(\tfrac{ks}{2}\cos\theta\right)$. It comes from the two path lengths differing by $s\cos\theta$. Put in the spacing: $k s/2 = (2\pi/\lambda)(3\lambda/2)/2 = 3\pi/2$.</p>`,
            tex: R`AF = 2\cos\!\left(\frac{ks}{2}\cos\theta\right) = 2\cos\!\left(\frac{3\pi}{2}\cos\theta\right)`
          },
          {
            title: '(b) Nulls',
            body: R`<p>A cosine is zero when its argument is an odd multiple of $\pi/2$. Set $\tfrac{3\pi}{2}\cos\theta$ equal to $\pm\pi/2$ and $\pm 3\pi/2$ and solve for $\cos\theta$. Larger odd multiples would need $|\cos\theta| > 1$, which cannot happen, so the list stops there.</p>`,
            tex: [R`\frac{3\pi}{2}\cos\theta = \pm\frac{\pi}{2} \;\Rightarrow\; \cos\theta = \pm\frac13 \;\Rightarrow\; \theta = 70.5^\circ,\ 109.5^\circ`, R`\frac{3\pi}{2}\cos\theta = \pm\frac{3\pi}{2} \;\Rightarrow\; \cos\theta = \pm 1 \;\Rightarrow\; \theta = 0^\circ,\ 180^\circ`]
          },
          {
            title: '(c) Peaks of the array factor',
            body: R`<p>The cosine has size 1 when its argument is a whole multiple of $\pi$. Set $\tfrac{3\pi}{2}\cos\theta$ equal to 0 and $\pm\pi$. That gives three directions where the two waves arrive exactly in step and $|AF| = 2$.</p>`,
            tex: R`\cos\theta = 0,\ \pm\frac23 \;\Rightarrow\; \theta = 90^\circ,\ 48.2^\circ,\ 131.8^\circ`
          },
          {
            title: '(d) Multiply by the single-dipole pattern',
            body: R`<p>The total field pattern is the pattern of one element times the array factor. One $z$-directed Hertzian dipole has a field pattern of $\sin\theta$. At 90° that is 1, so the total field is 2 times one dipole's broadside field. At 48.2° the array factor is still 2, but $\sin 48.2^\circ = 0.745$, so the total is 1.49.</p>`,
            tex: [R`\theta = 90^\circ:\quad |AF|\sin\theta = (2)(1) = 2`, R`\theta = 48.2^\circ:\quad |AF|\sin\theta = (2)(0.745) = 1.49`]
          },
          {
            title: '(d) Power density at broadside',
            body: R`<p>Power density goes as field squared. Doubling the field gives four times the power density at 90°. The array gets this by steering: the two waves add in step at broadside, so that direction gets a fourfold boost, while the null directions get nothing at all.</p>`,
            tex: R`\frac{S_{array}(90^\circ)}{S_{one}(90^\circ)} = 2^2 = 4`
          },
          {
            title: 'Sanity check',
            body: R`<p>Compare with the two cases from lecture. Spacing $\lambda/2$ gave nulls only along $z$. Spacing $\lambda$ gave nulls at 60° and 120°. A wider spacing of $1.5\lambda$ should give more lobes and more nulls, and it does: four nulls and three array-factor peaks. Along $z$ the total field is zero twice over, once from the array factor and once from $\sin\theta$.</p>`
          }
        ],
        answers: [
          { label: R`(a) $AF$`, value: R`$2\cos\!\left(\tfrac{3\pi}{2}\cos\theta\right)$` },
          { label: R`(b) nulls`, value: R`$\theta = 0^\circ,\ 70.5^\circ,\ 109.5^\circ,\ 180^\circ$` },
          { label: R`(c) $|AF| = 2$ at`, value: R`$\theta = 48.2^\circ,\ 90^\circ,\ 131.8^\circ$` },
          { label: R`(d) field and power`, value: R`field $\times 2$ at $90^\circ$ and $\times 1.49$ at $48.2^\circ$; power density $\times 4$ at $90^\circ$` }
        ]
      },

      /* ================= MOCK: 2020 Final P4 ================= */
      {
        id: 'ant-mock-2020p4', kind: 'mock', mockOrder: 4, source: '2020 Final P4', title: 'Two dipoles facing each other, 1 km apart', minutes: 25, priority: 'core',
        statement: R`<p>Two vertical Hertzian dipoles face each other across a distance $R = 1$ km. Each dipole is $dl = 0.5$ cm long. The transmit dipole is driven by a 1 GHz current of amplitude $I_0 = 2$ A. (25 points)</p><ol type="a"><li>Find the radiation resistance of the transmit antenna. (5)</li><li>Find the average total power the transmit antenna radiates, assuming no losses. (5)</li><li>Find the power received by the receive antenna. (8)</li><li>Replace both Hertzian dipoles with half-wave dipoles, which have a gain of 2.15 dBi and $R_{rad} = 73.13\ \Omega$. Keep the same current amplitude, frequency and distance. Find the received power now. (8)</li></ol>`,
        fig: linkFig({ R: 'R = 1 km', tx: 'Transmit dipole', txn: 'dl = 0.5 cm, I₀ = 2 A', rx: 'Receive dipole', rxn: 'dl = 0.5 cm', mid: '1 GHz, both vertical', ae: 'Prec = ?' }),
        steps: [
          {
            title: 'Wavelength, and confirm the antenna type',
            body: R`<p>At 1 GHz the wavelength is 0.3 m. The dipoles are 0.5 cm, which is 0.005 m, so $dl/\lambda = 1/60$. That is very short, consistent with the problem calling them Hertzian. Converting the centimeters to meters here saves you from the most likely slip in part (a).</p>`,
            tex: R`\lambda = \frac{3\times10^8}{10^9} = 0.3\ \text{m}, \qquad \frac{dl}{\lambda} = \frac{0.005}{0.3} = \frac{1}{60}`
          },
          {
            title: '(a) Radiation resistance',
            body: R`<p>Use the Hertzian formula from your sheet with the ratio from step 1. The result is a fraction of an ohm, which is normal for a very short antenna.</p>`,
            tex: R`R_{rad} = 80\pi^2\left(\frac{dl}{\lambda}\right)^2 = 80\pi^2\left(\frac{1}{60}\right)^2 = 0.219\ \Omega`
          },
          {
            title: '(b) Radiated power',
            body: R`<p>With no losses, all the power delivered to the antenna is radiated, and it equals the power in $R_{rad}$. Use the peak current and the factor of one half.</p>`,
            tex: R`P_t = P_{rad} = \tfrac12 I_0^2 R_{rad} = \tfrac12 (2)^2 (0.219) = 0.439\ \text{W}`
          },
          {
            title: '(c) Gains for the Hertzian pair',
            body: R`<p>Friis needs the gain of each antenna toward the other. Two vertical dipoles facing each other see each other at $\theta = 90^\circ$, the broadside maximum. A lossless Hertzian dipole has $G = D = 1.5$ there. So both gains are 1.5.</p>`,
            tex: R`G_t = G_r = 1.5`
          },
          {
            title: '(c) Path factor and received power',
            body: R`<p>Put the distance in meters and compute the bracket, then apply Friis. The received power is a fraction of a nanowatt, which is believable for under half a watt radiated from tiny antennas a kilometer apart.</p>`,
            tex: [R`\left(\frac{\lambda}{4\pi R}\right)^2 = \left(\frac{0.3}{4\pi(1000)}\right)^2 = (2.39\times10^{-5})^2 = 5.70\times10^{-10}`, R`P_{rec} = P_t G_t G_r\left(\frac{\lambda}{4\pi R}\right)^2 = (0.439)(1.5)(1.5)(5.70\times10^{-10}) = 5.63\times10^{-10}\ \text{W}`]
          },
          {
            title: '(d) New facts for half-wave dipoles',
            body: R`<p>Two things change when the antennas are swapped: the gain and the radiation resistance. The gain is given in dBi, so convert it to a plain number. The transmit power changes too, because the same 2 A now flows through 73.13 Ω, so recompute it.</p>`,
            tex: [R`G_t = G_r = 10^{2.15/10} = 1.64`, R`P_t = \tfrac12 I_0^2 R_{rad} = \tfrac12 (2)^2 (73.13) = 146.3\ \text{W}`]
          },
          {
            title: '(d) Received power with half-wave dipoles',
            body: R`<p>The frequency and distance did not change, so the path factor is the same $5.70\times10^{-10}$. Apply Friis with the new power and gains. The posted key writes 0.225 µW, which is the same result with slightly different rounding.</p>`,
            tex: R`P_{rec} = (146.3)(1.64)(1.64)(5.70\times10^{-10}) = 2.24\times10^{-7}\ \text{W} = 0.224\ \mu\text{W}`
          },
          {
            title: 'Sanity check',
            body: R`<p>The half-wave link receives about 400 times more than the Hertzian link. Almost all of that comes from the transmit power, which went up by $73.13/0.219 \approx 333$ for the same current. The rest is the gain squared, $(1.64/1.5)^2 \approx 1.2$. And $333 \times 1.2 \approx 400$, so the two answers are consistent with each other. This is the same question as HW8 9.30(a).</p>`
          }
        ],
        answers: [
          { label: R`(a) $R_{rad}$`, value: R`$0.219\ \Omega$` },
          { label: R`(b) $P_{rad}$`, value: R`$0.439$ W` },
          { label: R`(c) $P_{rec}$, Hertzian pair`, value: R`$5.63\times10^{-10}\ \text{W} = 0.56$ nW` },
          { label: R`(d) $P_{rec}$, half-wave pair`, value: R`$2.24\times10^{-7}\ \text{W} = 0.224\ \mu\text{W}$ (key: 0.225 µW)` }
        ]
      }
    ]
  });
})();
