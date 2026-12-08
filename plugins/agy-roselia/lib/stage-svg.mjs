// Luxury architectural Gothic Rose-Window, Stained-Glass Hero Halo,
// Corner Filigree & Treble-Clef Pendant SVG builders for Agy Roselia.

function starPoints(cx, cy, tips, rOut, rIn, rotDeg = 0) {
  const pts = [];
  const step = 180 / tips;
  for (let i = 0; i < tips * 2; i++) {
    const ang = ((rotDeg + i * step - 90) * Math.PI) / 180;
    const r = i % 2 === 0 ? rOut : rIn;
    pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
  }
  return pts.join(' ');
}

export function buildGothicRoseWindowSvg(roseIconDataUrl = '') {
  const cx = 740;
  const cy = 472;
  const R = 304;
  const r2 = R * 0.85;
  const r3 = R * 0.68;
  const r4 = R * 0.44;

  // 1. Fine copperplate gothic cathedral circles & ticks
  const outer = [
    `<circle cx="0" cy="0" r="${R}" fill="none" stroke="#7f9aff" stroke-opacity="0.34" stroke-width="1.05"/>`,
    `<circle cx="0" cy="0" r="${R - 7}" fill="none" stroke="#e6d6b8" stroke-opacity="0.18" stroke-width="0.75"/>`,
    `<circle cx="0" cy="0" r="${r2.toFixed(1)}" fill="none" stroke="#7f9aff" stroke-opacity="0.30" stroke-width="0.9"/>`,
    `<circle cx="0" cy="0" r="${r3.toFixed(1)}" fill="none" stroke="#a68cff" stroke-opacity="0.22" stroke-width="0.8"/>`
  ];

  for (let k = 0; k < 72; k++) {
    const a = (2 * Math.PI * k) / 72;
    const len = k % 6 === 0 ? 15 : k % 3 === 0 ? 9 : 5;
    const col = k % 6 === 0 ? '#e8d8b8' : '#7f9aff';
    const op = k % 6 === 0 ? '0.42' : '0.24';
    outer.push(
      `<line x1="${(R * Math.cos(a)).toFixed(1)}" y1="${(R * Math.sin(a)).toFixed(1)}" ` +
      `x2="${((R + len) * Math.cos(a)).toFixed(1)}" y2="${((R + len) * Math.sin(a)).toFixed(1)}" ` +
      `stroke="${col}" stroke-opacity="${op}" stroke-width="0.85"/>`
    );
  }

  // 12 Gothic pointed-arch lancet petals around the rose window!
  const arches = [];
  for (let k = 0; k < 12; k++) {
    const deg = k * 30;
    const a = (deg * Math.PI) / 180;
    arches.push(
      `<g transform="rotate(${deg})">` +
      `<path d="M 0,${-r3.toFixed(1)} Q 22,${(-(r3 + r2) * 0.5).toFixed(1)} 0,${-r2.toFixed(1)} Q -22,${(-(r3 + r2) * 0.5).toFixed(1)} 0,${-r3.toFixed(1)}" ` +
      `fill="none" stroke="#8ea4ff" stroke-opacity="0.28" stroke-width="0.9"/>` +
      `<circle cx="0" cy="${(-(r3 + r2) * 0.51).toFixed(1)}" r="4.6" fill="none" stroke="#e6d6b8" stroke-opacity="0.34" stroke-width="0.85"/>` +
      `</g>`
    );
    arches.push(
      `<line x1="${(r4 * Math.cos(a)).toFixed(1)}" y1="${(r4 * Math.sin(a)).toFixed(1)}" ` +
      `x2="${(r3 * Math.cos(a)).toFixed(1)}" y2="${(r3 * Math.sin(a)).toFixed(1)}" ` +
      `stroke="#7f9aff" stroke-opacity="0.22" stroke-width="0.8"/>`
    );
  }

  // 5 Roselia member-colored jewel stars subtly positioned along the pentagon constellation!
  // Yukina (purple), Sayo (cyan), Lisa (crimson-coral), Ako (magenta), Rinko (moon-silver)
  const memberColors = ['#b184ff', '#48dce8', '#f26a5a', '#f25cb8', '#e6ecff'];
  const memberStars = memberColors.map((col, idx) => {
    const a = ((idx * 72 - 90) * Math.PI) / 180;
    const rr = R + 24;
    const sx = rr * Math.cos(a);
    const sy = rr * Math.sin(a);
    return (
      `<polygon class="rs-twinkle" style="--dur:${(4.4 + idx * 0.55).toFixed(2)}s;--delay:${(idx * 0.65).toFixed(2)}s" ` +
      `points="${starPoints(sx, sy, 4, 7.6, 2.1)}" fill="${col}" fill-opacity="0.72"/>`
    );
  }).join('');

  // Inner counter-rotating dashed ring + subtle official Roselia Rose crest watermark!
  const innerCrest =
    `<g class="rs-spin-ccw-slow">` +
    `<circle cx="0" cy="0" r="${r4.toFixed(1)}" fill="none" stroke="#e6d6b8" stroke-opacity="0.32" stroke-width="0.95" stroke-dasharray="3.5 7.5"/>` +
    `<circle cx="0" cy="0" r="${(r4 * 0.84).toFixed(1)}" fill="none" stroke="#7f9aff" stroke-opacity="0.24" stroke-width="0.8"/>` +
    (roseIconDataUrl
      ? `<image href="${roseIconDataUrl}" x="-86" y="-86" width="172" height="172" opacity="0.13" preserveAspectRatio="xMidYMid meet"/>`
      : '') +
    `</g>`;

  // Twin graceful elliptical music-note & stardust orbits
  const orbits = [
    { rx: R * 0.96, ry: R * 0.34, rot: -16, dur: 46, col: '#90adff' },
    { rx: R * 0.82, ry: R * 0.28, rot: 22, dur: 64, col: '#c8a8ff' }
  ].map((o, idx) => {
    const d = `M ${-o.rx.toFixed(1)},0 A ${o.rx.toFixed(1)},${o.ry.toFixed(1)} 0 1,0 ${o.rx.toFixed(1)},0 A ${o.rx.toFixed(1)},${o.ry.toFixed(1)} 0 1,0 ${-o.rx.toFixed(1)},0`;
    return (
      `<g transform="rotate(${o.rot})">` +
      `<path d="${d}" fill="none" stroke="#7f9aff" stroke-opacity="0.24" stroke-width="0.85" stroke-dasharray="4.5 5"/>` +
      `<circle r="3.6" fill="${o.col}" fill-opacity="0.75">` +
      `<animateMotion dur="${o.dur}s" begin="${-idx * 19}s" repeatCount="indefinite" path="${d}"/>` +
      `</circle></g>`
    );
  }).join('');

  // Sparse refined corner twinkle stars
  const accentStars = [
    [230, 125, 6.8, 4.4, 0.2, '#e8d8b8'],
    [1085, 185, 7.2, 5.0, 1.3, '#c8d8ff'],
    [1345, 175, 5.8, 5.4, 0.8, '#c6a4ff'],
    [340, 748, 6.2, 4.8, 1.8, '#8ea8ff'],
    [965, 825, 6.4, 5.2, 0.9, '#e8d8b8'],
    [1490, 315, 6.8, 4.6, 1.1, '#a8bfff']
  ].map(([x, y, r, dur, dl, col]) =>
    `<polygon class="rs-twinkle" style="--dur:${dur}s;--delay:${dl}s" points="${starPoints(x, y, 4, r, r * 0.27)}" fill="${col}" fill-opacity="0.78"/>`
  ).join('');

  return (
    `<svg class="rs-svg-bg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
    accentStars +
    `<g transform="translate(${cx}, ${cy})">` +
    `<g class="rs-spin-cw-ultra">${outer.join('')}${arches.join('')}</g>` +
    memberStars +
    innerCrest +
    orbits +
    `</g></svg>`
  );
}

export function buildCornerFiligreeSvg(roseIconDataUrl = '') {
  return (
    `<svg class="rs-corner-filigree" viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<linearGradient id="rs-vine-grad" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#e8d8b8" stop-opacity="0.88"/>` +
    `<stop offset="55%" stop-color="#86a2ff" stop-opacity="0.72"/>` +
    `<stop offset="100%" stop-color="#a884ff" stop-opacity="0.20"/>` +
    `</linearGradient>` +
    `</defs>` +
    // Sweeping gothic velvet thorn-scroll ribbons
    `<path d="M 18 18 C 72 14, 134 26, 206 16 C 174 36, 128 42, 82 40 C 122 52, 148 74, 152 104 C 134 80, 104 66, 62 62 C 56 106, 44 146, 22 184 C 24 134, 28 84, 18 18 Z" fill="rgba(56, 78, 190, 0.14)" stroke="url(#rs-vine-grad)" stroke-width="1.4"/>` +
    `<path d="M 26 26 C 88 26, 138 36, 188 24" fill="none" stroke="#e8d8b8" stroke-opacity="0.52" stroke-width="1.1"/>` +
    `<path d="M 26 26 C 34 78, 30 124, 18 164" fill="none" stroke="#e8d8b8" stroke-opacity="0.46" stroke-width="1.1"/>` +
    // Delicate curling thorn tendrils
    `<path d="M 92 40 C 102 52, 92 64, 80 60 C 72 57, 74 47, 82 48" fill="none" stroke="#9db6ff" stroke-opacity="0.65" stroke-width="1.1"/>` +
    `<path d="M 48 94 C 62 96, 68 108, 58 116 C 50 121, 43 114, 48 108" fill="none" stroke="#b99eff" stroke-opacity="0.58" stroke-width="1.1"/>` +
    // Official Roselia mini rose jewel nestled in the corner bow
    (roseIconDataUrl
      ? `<image href="${roseIconDataUrl}" x="14" y="14" width="52" height="52" opacity="0.92"/>`
      : `<circle cx="38" cy="38" r="14" fill="#4e6eff" fill-opacity="0.72"/>`) +
    // Twin cathedral sparkles
    `<polygon class="rs-twinkle" style="--dur:4.2s;--delay:0.2s" points="${starPoints(118, 22, 4, 7.5, 2.0)}" fill="#e8d8b8" fill-opacity="0.88"/>` +
    `<polygon class="rs-twinkle" style="--dur:5.1s;--delay:1.1s" points="${starPoints(74, 86, 4, 5.4, 1.5)}" fill="#a4beff" fill-opacity="0.82"/>` +
    `<polygon class="rs-twinkle" style="--dur:4.8s;--delay:0.7s" points="${starPoints(42, 136, 4, 4.8, 1.4)}" fill="#d4b8ff" fill-opacity="0.78"/>` +
    `</svg>`
  );
}

export function buildRoseTreblePendantSvg(roseIconDataUrl = '') {
  return (
    `<svg class="rs-pendant-svg" viewBox="0 0 130 220" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<linearGradient id="rs-pend-metal" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#f4e6ca"/>` +
    `<stop offset="50%" stop-color="#a8beff"/>` +
    `<stop offset="100%" stop-color="#d4b4ff"/>` +
    `</linearGradient>` +
    `<linearGradient id="rs-rib-blue" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#4e6cff" stop-opacity="0.82"/>` +
    `<stop offset="100%" stop-color="#282d7a" stop-opacity="0.92"/>` +
    `</linearGradient>` +
    `</defs>` +
    // Silver anchor ring & chain
    `<line x1="65" y1="0" x2="65" y2="30" stroke="#e8d8b8" stroke-opacity="0.75" stroke-width="1.3"/>` +
    `<circle cx="65" cy="34" r="5" fill="none" stroke="#e8d8b8" stroke-width="1.5"/>` +
    // Gothic velvet ribbon bow tails
    `<path d="M 65 48 C 44 30, 14 34, 18 56 C 21 70, 44 68, 65 56 Z" fill="url(#rs-rib-blue)" stroke="#b8cbff" stroke-opacity="0.65" stroke-width="1.1"/>` +
    `<path d="M 65 48 C 86 30, 116 34, 112 56 C 109 70, 86 68, 65 56 Z" fill="url(#rs-rib-blue)" stroke="#b8cbff" stroke-opacity="0.65" stroke-width="1.1"/>` +
    `<path d="M 56 56 L 34 114 L 46 106 L 54 118 L 63 60 Z" fill="rgba(56, 74, 178, 0.78)" stroke="#9ab2ff" stroke-opacity="0.45" stroke-width="0.9"/>` +
    `<path d="M 74 56 L 96 114 L 84 106 L 76 118 L 67 60 Z" fill="rgba(78, 62, 168, 0.76)" stroke="#c4a8ff" stroke-opacity="0.45" stroke-width="0.9"/>` +
    // Center official Roselia Rose gem medallion
    `<circle cx="65" cy="54" r="19" fill="#131534" stroke="url(#rs-pend-metal)" stroke-width="1.4"/>` +
    (roseIconDataUrl
      ? `<image href="${roseIconDataUrl}" x="48" y="37" width="34" height="34" opacity="0.95"/>`
      : `<circle cx="65" cy="54" r="11" fill="#5272ff"/>`) +
    // Hanging crystal filigree chains
    `<line x1="65" y1="74" x2="65" y2="156" stroke="url(#rs-pend-metal)" stroke-width="1.2" stroke-opacity="0.82"/>` +
    `<line x1="48" y1="98" x2="48" y2="146" stroke="#a6bcff" stroke-width="0.9" stroke-opacity="0.58" stroke-dasharray="2 3"/>` +
    `<line x1="82" y1="98" x2="82" y2="146" stroke="#cca8ff" stroke-width="0.9" stroke-opacity="0.58" stroke-dasharray="2 3"/>` +
    // Stylized silver-gold musical treble/diamond pendant at bottom
    `<polygon points="65,152 75,172 65,196 55,172" fill="rgba(96, 128, 255, 0.34)" stroke="url(#rs-pend-metal)" stroke-width="1.4"/>` +
    `<polygon points="65,160 70,172 65,186 60,172" fill="#e8d8b8" fill-opacity="0.82"/>` +
    `<text x="65" y="132" text-anchor="middle" font-size="28" fill="url(#rs-pend-metal)" opacity="0.90" font-family="Georgia, serif">𝄞</text>` +
    // Side crystal drops
    `<polygon class="rs-twinkle" style="--dur:4.2s;--delay:0.4s" points="${starPoints(48, 154, 4, 6.4, 2.0)}" fill="#9ec0ff" fill-opacity="0.88"/>` +
    `<polygon class="rs-twinkle" style="--dur:4.9s;--delay:1.2s" points="${starPoints(82, 154, 4, 6.4, 2.0)}" fill="#d8b6ff" fill-opacity="0.88"/>` +
    `<polygon class="rs-twinkle" style="--dur:3.9s;--delay:0.1s" points="${starPoints(65, 206, 4, 5.2, 1.5)}" fill="#f4e6ca" fill-opacity="0.92"/>` +
    `</svg>`
  );
}

export function buildHeroHaloBackSvg() {
  // Concentric gothic stained-glass rose halo centered behind Yukina (viewBox 740x860)
  const ticks = [];
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180;
    const major = i % 6 === 0;
    const mid = i % 3 === 0 && !major;
    const r0 = 266;
    const r1 = major ? 336 : mid ? 308 : 288;
    const col = major ? '#e8d8b8' : mid ? '#8ea8ff' : '#9c82ff';
    const op = major ? '0.68' : mid ? '0.46' : '0.26';
    const sw = major ? '1.6' : mid ? '1.15' : '0.85';
    ticks.push(
      `<line x1="${(r0 * Math.cos(a)).toFixed(1)}" y1="${(r0 * Math.sin(a)).toFixed(1)}" ` +
      `x2="${(r1 * Math.cos(a)).toFixed(1)}" y2="${(r1 * Math.sin(a)).toFixed(1)}" ` +
      `stroke="${col}" stroke-opacity="${op}" stroke-width="${sw}"/>`
    );
    if (major) {
      const sx = (r1 + 11) * Math.cos(a);
      const sy = (r1 + 11) * Math.sin(a);
      ticks.push(`<polygon points="${starPoints(sx, sy, 4, 7.2, 1.9)}" fill="#e8d8b8" fill-opacity="0.84"/>`);
    }
  }

  // 12 stained-glass gothic pointed arches inside the hero halo
  const petals = [];
  for (let k = 0; k < 12; k++) {
    petals.push(
      `<g transform="rotate(${k * 30})">` +
      `<path d="M 0,-182 Q 26,-222 0,-256 Q -26,-222 0,-182" fill="none" stroke="#8ea8ff" stroke-opacity="0.34" stroke-width="1.2"/>` +
      `</g>`
    );
  }

  return (
    `<svg class="rs-halo-back" viewBox="0 0 740 860" overflow="visible" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<radialGradient id="rs-hero-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="#6b84ff" stop-opacity="0.40"/>` +
    `<stop offset="44%" stop-color="#9e6eff" stop-opacity="0.20"/>` +
    `<stop offset="100%" stop-color="#0b0c1f" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="rs-ribbon-back" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="#62d4ff"/>` +
    `<stop offset="38%" stop-color="#6b84ff"/>` +
    `<stop offset="72%" stop-color="#b47eff"/>` +
    `<stop offset="100%" stop-color="#e8d8b8"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<circle class="rs-hero-aura" cx="385" cy="330" r="355" fill="url(#rs-hero-glow)"/>` +
    `<g transform="translate(385, 330)">` +
    `<g class="rs-spin-ccw">` +
    `<circle cx="0" cy="0" r="182" fill="#4c64d8" fill-opacity="0.07" stroke="#8ea8ff" stroke-opacity="0.34" stroke-width="1.2"/>` +
    `<circle cx="0" cy="0" r="236" fill="none" stroke="#e8d8b8" stroke-opacity="0.48" stroke-width="1.4"/>` +
    `<circle cx="0" cy="0" r="256" fill="none" stroke="#7f9aff" stroke-opacity="0.44" stroke-width="1.9" stroke-dasharray="260 65 220 75"/>` +
    petals.join('') +
    ticks.join('') +
    `</g></g>` +
    // Back half of 3D orbiting musical ribbon
    `<g transform="translate(392, 515) rotate(-19)" class="rs-orbit-sway">` +
    `<path d="M -350 0 A 350 102 0 0 1 350 0" fill="none" stroke="url(#rs-ribbon-back)" stroke-opacity="0.62" stroke-width="2.8"/>` +
    `<path class="rs-orbit-dash" d="M -388 0 A 388 120 0 0 1 388 0" fill="none" stroke="url(#rs-ribbon-back)" stroke-opacity="0.46" stroke-width="1.7" stroke-dasharray="10 8"/>` +
    `<circle r="4.5" fill="#92c8ff" fill-opacity="0.90">` +
    `<animateMotion dur="15s" repeatCount="indefinite" path="M -350 0 A 350 102 0 0 1 350 0"/>` +
    `</circle></g>` +
    `</svg>`
  );
}

export function buildHeroHaloFrontSvg() {
  return (
    `<svg class="rs-halo-front" viewBox="0 0 740 860" overflow="visible" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<linearGradient id="rs-ribbon-front" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="#76dcff"/>` +
    `<stop offset="36%" stop-color="#7c96ff"/>` +
    `<stop offset="72%" stop-color="#c494ff"/>` +
    `<stop offset="100%" stop-color="#f2e2c2"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<g transform="translate(392, 515) rotate(-19)" class="rs-orbit-sway">` +
    `<path d="M 350 0 A 350 102 0 0 1 -350 0" fill="none" stroke="url(#rs-ribbon-front)" stroke-opacity="0.92" stroke-width="3.0"/>` +
    `<path class="rs-orbit-dash" d="M 388 0 A 388 120 0 0 1 -388 0" fill="none" stroke="url(#rs-ribbon-front)" stroke-opacity="0.68" stroke-width="1.8" stroke-dasharray="10 8"/>` +
    // Orbiting bright silver-gold 4-pt star & musical note ♪!
    `<g><polygon points="${starPoints(0, 0, 4, 11.0, 2.8)}" fill="#f8f2e4" fill-opacity="0.96"/>` +
    `<animateMotion dur="15s" repeatCount="indefinite" path="M 350 0 A 350 102 0 0 1 -350 0"/>` +
    `</g>` +
    `<g><text x="0" y="6" text-anchor="middle" font-size="22" fill="#cfe0ff" opacity="0.92" font-family="Georgia, serif">♪</text>` +
    `<animateMotion dur="21s" begin="-7s" repeatCount="indefinite" path="M 388 0 A 388 120 0 0 1 -388 0"/>` +
    `</g></g></svg>`
  );
}

export function buildGothicFrameSvg() {
  return (
    `<svg class="rs-svg-frame" xmlns="http://www.w3.org/2000/svg">` +
    `<rect x="10" y="10" width="calc(100% - 20px)" height="calc(100% - 20px)" rx="6" fill="none" stroke="#c8d6ff" stroke-opacity="0.28" stroke-width="1.15"/>` +
    `<rect x="16" y="16" width="calc(100% - 32px)" height="calc(100% - 32px)" rx="4" fill="none" stroke="#e8d8b8" stroke-opacity="0.18" stroke-width="0.9"/>` +
    `<svg x="2" y="2" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#e8d8b8" fill-opacity="0.82"/></svg>` +
    `<svg x="calc(100% - 18px)" y="2" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#e8d8b8" fill-opacity="0.82"/></svg>` +
    `<svg x="2" y="calc(100% - 18px)" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#e8d8b8" fill-opacity="0.82"/></svg>` +
    `<svg x="calc(100% - 18px)" y="calc(100% - 18px)" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#e8d8b8" fill-opacity="0.82"/></svg>` +
    `</svg>`
  );
}
