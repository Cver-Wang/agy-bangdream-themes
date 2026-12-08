// Bespoke Starlight KiraKira Celestial Compass, Sakura-Ribbon Corner Filigree,
// Random-Star Pick Pendant & Concert Halo SVG builders for Agy Poppin'Party.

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

export function buildStarBeatCompassSvg(starIconDataUrl = '') {
  const cx = 740;
  const cy = 472;
  const R = 304;
  const r2 = R * 0.85;
  const r3 = R * 0.68;
  const r4 = R * 0.44;

  // Fine starlight champagne-gold & sakura-rose concentric celestial rings
  const outer = [
    `<circle cx="0" cy="0" r="${R}" fill="none" stroke="#ff82b2" stroke-opacity="0.34" stroke-width="1.05"/>`,
    `<circle cx="0" cy="0" r="${R - 7}" fill="none" stroke="#ffe094" stroke-opacity="0.22" stroke-width="0.75"/>`,
    `<circle cx="0" cy="0" r="${r2.toFixed(1)}" fill="none" stroke="#ff9cc2" stroke-opacity="0.28" stroke-width="0.9"/>`,
    `<circle cx="0" cy="0" r="${r3.toFixed(1)}" fill="none" stroke="#ffe094" stroke-opacity="0.22" stroke-width="0.8"/>`
  ];

  // 60 fine starburst ticks
  for (let k = 0; k < 60; k++) {
    const a = (2 * Math.PI * k) / 60;
    const len = k % 6 === 0 ? 15 : k % 3 === 0 ? 9 : 5;
    const col = k % 6 === 0 ? '#ffe094' : '#ff8eb8';
    const op = k % 6 === 0 ? '0.46' : '0.24';
    outer.push(
      `<line x1="${(R * Math.cos(a)).toFixed(1)}" y1="${(R * Math.sin(a)).toFixed(1)}" ` +
      `x2="${((R + len) * Math.cos(a)).toFixed(1)}" y2="${((R + len) * Math.sin(a)).toFixed(1)}" ` +
      `stroke="${col}" stroke-opacity="${op}" stroke-width="0.85"/>`
    );
  }

  // Twin delicate 5-pointed starlight pentagram lace (Poppin'Party iconic 5-star bond!)
  const starLace = [
    `<polygon points="${starPoints(0, 0, 5, r2, r3 * 0.56, 0)}" fill="none" stroke="#ffe094" stroke-opacity="0.20" stroke-width="0.95"/>`,
    `<polygon points="${starPoints(0, 0, 5, r2 * 0.94, r3 * 0.52, 36)}" fill="none" stroke="#ff88b8" stroke-opacity="0.22" stroke-width="0.85" stroke-dasharray="4 6"/>`
  ];

  // 10 delicate star-petal nodes along the ring
  for (let k = 0; k < 10; k++) {
    const a = (2 * Math.PI * k) / 10 - Math.PI / 2;
    const rm = (r2 + r3) * 0.5;
    const sx = rm * Math.cos(a);
    const sy = rm * Math.sin(a);
    starLace.push(
      `<polygon points="${starPoints(sx, sy, 5, 7.2, 3.0, k * 18)}" fill="${k % 2 === 0 ? '#ffe094' : '#ff8cb8'}" fill-opacity="0.46"/>`
    );
  }

  // 5 Poppin'Party Member-Colored Jewel Stars (Kasumi, Tae, Rimi, Saaya, Arisa!)
  const memberColors = ['#ff5588', '#38b6ff', '#ff6bc8', '#ffc94d', '#b482ff'];
  const memberStars = memberColors.map((col, idx) => {
    const a = ((idx * 72 - 90) * Math.PI) / 180;
    const rr = R + 24;
    const sx = rr * Math.cos(a);
    const sy = rr * Math.sin(a);
    return (
      `<polygon class="pp-twinkle" style="--dur:${(4.0 + idx * 0.5).toFixed(2)}s;--delay:${(idx * 0.6).toFixed(2)}s" ` +
      `points="${starPoints(sx, sy, 5, 9.2, 3.8, idx * 14)}" fill="${col}" fill-opacity="0.82"/>`
    );
  }).join('');

  // Inner counter-rotating dashed star-ring + subtle official Poppin'Party Star Emblem watermark!
  const innerCrest =
    `<g class="pp-spin-ccw-slow">` +
    `<circle cx="0" cy="0" r="${r4.toFixed(1)}" fill="none" stroke="#ffe094" stroke-opacity="0.34" stroke-width="0.95" stroke-dasharray="3.5 7.5"/>` +
    `<circle cx="0" cy="0" r="${(r4 * 0.84).toFixed(1)}" fill="none" stroke="#ff88b8" stroke-opacity="0.24" stroke-width="0.8"/>` +
    (starIconDataUrl
      ? `<image href="${starIconDataUrl}" x="-82" y="-82" width="164" height="164" opacity="0.14" preserveAspectRatio="xMidYMid meet"/>`
      : '') +
    `</g>`;

  // Twin graceful shooting-star elliptical orbits
  const orbits = [
    { rx: R * 0.96, ry: R * 0.34, rot: -17, dur: 42, col: '#ffe094' },
    { rx: R * 0.82, ry: R * 0.28, rot: 21, dur: 58, col: '#ff88b8' }
  ].map((o, idx) => {
    const d = `M ${-o.rx.toFixed(1)},0 A ${o.rx.toFixed(1)},${o.ry.toFixed(1)} 0 1,0 ${o.rx.toFixed(1)},0 A ${o.rx.toFixed(1)},${o.ry.toFixed(1)} 0 1,0 ${-o.rx.toFixed(1)},0`;
    return (
      `<g transform="rotate(${o.rot})">` +
      `<path d="${d}" fill="none" stroke="#ff96be" stroke-opacity="0.24" stroke-width="0.85" stroke-dasharray="4.5 5"/>` +
      `<circle r="3.8" fill="${o.col}" fill-opacity="0.82">` +
      `<animateMotion dur="${o.dur}s" begin="${-idx * 17}s" repeatCount="indefinite" path="${d}"/>` +
      `</circle></g>`
    );
  }).join('');

  const accentStars = [
    [220, 128, 7.2, 4.1, 0.2, '#ffe094'],
    [1090, 182, 7.6, 4.7, 1.1, '#ff98c0'],
    [1350, 178, 6.2, 5.1, 0.7, '#76ceff'],
    [335, 745, 6.6, 4.5, 1.6, '#ffe094'],
    [970, 822, 6.8, 5.0, 0.9, '#d6a4ff'],
    [1488, 312, 7.2, 4.3, 1.0, '#ff88b8']
  ].map(([x, y, r, dur, dl, col]) =>
    `<polygon class="pp-twinkle" style="--dur:${dur}s;--delay:${dl}s" points="${starPoints(x, y, 4, r, r * 0.28)}" fill="${col}" fill-opacity="0.82"/>`
  ).join('');

  return (
    `<svg class="pp-svg-bg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">` +
    accentStars +
    `<g transform="translate(${cx}, ${cy})">` +
    `<g class="pp-spin-cw-ultra">${outer.join('')}${starLace.join('')}</g>` +
    memberStars +
    innerCrest +
    orbits +
    `</g></svg>`
  );
}

export function buildCornerRibbonSvg(starIconDataUrl = '') {
  return (
    `<svg class="pp-corner-filigree" viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<linearGradient id="pp-rib-grad" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#ffe296" stop-opacity="0.92"/>` +
    `<stop offset="52%" stop-color="#ff6ca4" stop-opacity="0.78"/>` +
    `<stop offset="100%" stop-color="#c28eff" stop-opacity="0.22"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<path d="M 18 18 C 72 12, 136 28, 208 16 C 174 38, 128 44, 82 40 C 120 52, 148 74, 150 104 C 132 80, 102 66, 62 62 C 56 106, 44 146, 22 184 C 24 134, 28 84, 18 18 Z" fill="rgba(255, 96, 152, 0.14)" stroke="url(#pp-rib-grad)" stroke-width="1.45"/>` +
    `<path d="M 26 26 C 88 26, 138 36, 190 24" fill="none" stroke="#ffe296" stroke-opacity="0.56" stroke-width="1.15"/>` +
    `<path d="M 26 26 C 34 78, 30 124, 18 164" fill="none" stroke="#ffe296" stroke-opacity="0.48" stroke-width="1.15"/>` +
    (starIconDataUrl
      ? `<image href="${starIconDataUrl}" x="14" y="14" width="52" height="52" opacity="0.95"/>`
      : `<polygon points="${starPoints(40, 40, 5, 18, 8)}" fill="#ff6098"/>`) +
    `<polygon class="pp-twinkle" style="--dur:3.8s;--delay:0.2s" points="${starPoints(118, 22, 5, 8.2, 3.4)}" fill="#ffe296" fill-opacity="0.92"/>` +
    `<polygon class="pp-twinkle" style="--dur:4.6s;--delay:0.9s" points="${starPoints(76, 86, 4, 6.0, 1.8)}" fill="#ff84b6" fill-opacity="0.88"/>` +
    `<polygon class="pp-twinkle" style="--dur:4.3s;--delay:0.5s" points="${starPoints(42, 136, 5, 5.4, 2.2)}" fill="#78ceff" fill-opacity="0.82"/>` +
    `</svg>`
  );
}

export function buildRandomStarPendantSvg(starIconDataUrl = '') {
  return (
    `<svg class="pp-pendant-svg" viewBox="0 0 130 220" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<linearGradient id="pp-pend-gold" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#fff0c2"/>` +
    `<stop offset="50%" stop-color="#ff8ab6"/>` +
    `<stop offset="100%" stop-color="#d29eff"/>` +
    `</linearGradient>` +
    `<linearGradient id="pp-bow-pink" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#ff669c" stop-opacity="0.88"/>` +
    `<stop offset="100%" stop-color="#8a2c6a" stop-opacity="0.92"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<line x1="65" y1="0" x2="65" y2="30" stroke="#ffe296" stroke-opacity="0.80" stroke-width="1.3"/>` +
    `<circle cx="65" cy="34" r="5" fill="none" stroke="#ffe296" stroke-width="1.5"/>` +
    // Starlight ribbon bow
    `<path d="M 65 48 C 44 30, 14 34, 18 56 C 21 70, 44 68, 65 56 Z" fill="url(#pp-bow-pink)" stroke="#ffd6e8" stroke-opacity="0.65" stroke-width="1.1"/>` +
    `<path d="M 65 48 C 86 30, 116 34, 112 56 C 109 70, 86 68, 65 56 Z" fill="url(#pp-bow-pink)" stroke="#ffd6e8" stroke-opacity="0.65" stroke-width="1.1"/>` +
    `<path d="M 56 56 L 34 114 L 46 106 L 54 118 L 63 60 Z" fill="rgba(220, 68, 128, 0.78)" stroke="#ffb8d6" stroke-opacity="0.48" stroke-width="0.9"/>` +
    `<path d="M 74 56 L 96 114 L 84 106 L 76 118 L 67 60 Z" fill="rgba(162, 86, 212, 0.78)" stroke="#e4c2ff" stroke-opacity="0.48" stroke-width="0.9"/>` +
    // Center Poppin'Party Star Medallion
    `<circle cx="65" cy="54" r="19" fill="#201134" stroke="url(#pp-pend-gold)" stroke-width="1.4"/>` +
    (starIconDataUrl
      ? `<image href="${starIconDataUrl}" x="48" y="37" width="34" height="34" opacity="0.96"/>`
      : `<polygon points="${starPoints(65, 54, 5, 12, 5)}" fill="#ff669c"/>`) +
    // Hanging golden starlight chains
    `<line x1="65" y1="74" x2="65" y2="156" stroke="url(#pp-pend-gold)" stroke-width="1.2" stroke-opacity="0.86"/>` +
    `<line x1="48" y1="98" x2="48" y2="146" stroke="#76ceff" stroke-width="0.9" stroke-opacity="0.62" stroke-dasharray="2 3"/>` +
    `<line x1="82" y1="98" x2="82" y2="146" stroke="#ffe094" stroke-width="0.9" stroke-opacity="0.62" stroke-dasharray="2 3"/>` +
    // Stylized Random-Star Guitar Pick Charm at bottom!
    `<polygon points="${starPoints(65, 174, 5, 20, 8.2, 0)}" fill="rgba(255, 92, 148, 0.42)" stroke="url(#pp-pend-gold)" stroke-width="1.5"/>` +
    `<polygon points="${starPoints(65, 174, 5, 9.5, 4.0, 0)}" fill="#ffe6a6" fill-opacity="0.88"/>` +
    `<text x="65" y="132" text-anchor="middle" font-size="26" fill="url(#pp-pend-gold)" opacity="0.92" font-family="Georgia, serif">♫</text>` +
    `<polygon class="pp-twinkle" style="--dur:4.0s;--delay:0.3s" points="${starPoints(48, 154, 4, 6.4, 2.0)}" fill="#76ceff" fill-opacity="0.90"/>` +
    `<polygon class="pp-twinkle" style="--dur:4.6s;--delay:1.1s" points="${starPoints(82, 154, 4, 6.4, 2.0)}" fill="#ffd678" fill-opacity="0.90"/>` +
    `<polygon class="pp-twinkle" style="--dur:3.7s;--delay:0.1s" points="${starPoints(65, 206, 4, 5.4, 1.6)}" fill="#fff2cc" fill-opacity="0.95"/>` +
    `</svg>`
  );
}

export function buildHeroHaloBackSvg() {
  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const major = i % 5 === 0;
    const mid = i % 2 === 0 && !major;
    const r0 = 266;
    const r1 = major ? 338 : mid ? 306 : 288;
    const col = major ? '#ffe296' : mid ? '#ff8cb8' : '#c698ff';
    const op = major ? '0.72' : mid ? '0.46' : '0.26';
    const sw = major ? '1.6' : mid ? '1.15' : '0.85';
    ticks.push(
      `<line x1="${(r0 * Math.cos(a)).toFixed(1)}" y1="${(r0 * Math.sin(a)).toFixed(1)}" ` +
      `x2="${(r1 * Math.cos(a)).toFixed(1)}" y2="${(r1 * Math.sin(a)).toFixed(1)}" ` +
      `stroke="${col}" stroke-opacity="${op}" stroke-width="${sw}"/>`
    );
    if (major) {
      const sx = (r1 + 12) * Math.cos(a);
      const sy = (r1 + 12) * Math.sin(a);
      ticks.push(`<polygon points="${starPoints(sx, sy, 5, 8.2, 3.3, i * 6)}" fill="#ffe296" fill-opacity="0.86"/>`);
    }
  }

  return (
    `<svg class="pp-halo-back" viewBox="0 0 740 860" overflow="visible" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<radialGradient id="pp-hero-glow" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="#ff6ca4" stop-opacity="0.42"/>` +
    `<stop offset="46%" stop-color="#c27aff" stop-opacity="0.20"/>` +
    `<stop offset="100%" stop-color="#140c24" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="pp-ribbon-back" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="#5cc8ff"/>` +
    `<stop offset="38%" stop-color="#ff6ca4"/>` +
    `<stop offset="72%" stop-color="#ffd06b"/>` +
    `<stop offset="100%" stop-color="#c698ff"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<circle class="pp-hero-aura" cx="385" cy="330" r="355" fill="url(#pp-hero-glow)"/>` +
    `<g transform="translate(385, 330)">` +
    `<g class="pp-spin-ccw">` +
    `<circle cx="0" cy="0" r="186" fill="#ff669c" fill-opacity="0.06" stroke="#ff96be" stroke-opacity="0.34" stroke-width="1.2"/>` +
    `<circle cx="0" cy="0" r="236" fill="none" stroke="#ffe296" stroke-opacity="0.52" stroke-width="1.45"/>` +
    `<circle cx="0" cy="0" r="256" fill="none" stroke="#ff7cb0" stroke-opacity="0.44" stroke-width="1.9" stroke-dasharray="260 65 220 75"/>` +
    `<polygon points="${starPoints(0, 0, 5, 232, 112, 0)}" fill="none" stroke="#ffe296" stroke-opacity="0.26" stroke-width="1.2"/>` +
    ticks.join('') +
    `</g></g>` +
    `<g transform="translate(392, 515) rotate(-19)" class="pp-orbit-sway">` +
    `<path d="M -350 0 A 350 102 0 0 1 350 0" fill="none" stroke="url(#pp-ribbon-back)" stroke-opacity="0.64" stroke-width="2.8"/>` +
    `<path class="pp-orbit-dash" d="M -388 0 A 388 120 0 0 1 388 0" fill="none" stroke="url(#pp-ribbon-back)" stroke-opacity="0.48" stroke-width="1.7" stroke-dasharray="10 8"/>` +
    `<circle r="4.6" fill="#ffe296" fill-opacity="0.92">` +
    `<animateMotion dur="14s" repeatCount="indefinite" path="M -350 0 A 350 102 0 0 1 350 0"/>` +
    `</circle></g>` +
    `</svg>`
  );
}

export function buildHeroHaloFrontSvg() {
  return (
    `<svg class="pp-halo-front" viewBox="0 0 740 860" overflow="visible" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>` +
    `<linearGradient id="pp-ribbon-front" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="#6cd2ff"/>` +
    `<stop offset="36%" stop-color="#ff74aa"/>` +
    `<stop offset="72%" stop-color="#ffe08c"/>` +
    `<stop offset="100%" stop-color="#d2a4ff"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<g transform="translate(392, 515) rotate(-19)" class="pp-orbit-sway">` +
    `<path d="M 350 0 A 350 102 0 0 1 -350 0" fill="none" stroke="url(#pp-ribbon-front)" stroke-opacity="0.94" stroke-width="3.0"/>` +
    `<path class="pp-orbit-dash" d="M 388 0 A 388 120 0 0 1 -388 0" fill="none" stroke="url(#pp-ribbon-front)" stroke-opacity="0.70" stroke-width="1.8" stroke-dasharray="10 8"/>` +
    `<g><polygon points="${starPoints(0, 0, 5, 12.2, 4.8)}" fill="#fff4d2" fill-opacity="0.98"/>` +
    `<animateMotion dur="14s" repeatCount="indefinite" path="M 350 0 A 350 102 0 0 1 -350 0"/>` +
    `</g>` +
    `<g><text x="0" y="6" text-anchor="middle" font-size="22" fill="#ffc4dc" opacity="0.94" font-family="Georgia, serif">★</text>` +
    `<animateMotion dur="19s" begin="-6s" repeatCount="indefinite" path="M 388 0 A 388 120 0 0 1 -388 0"/>` +
    `</g></g></svg>`
  );
}

export function buildStarlightFrameSvg() {
  return (
    `<svg class="pp-svg-frame" xmlns="http://www.w3.org/2000/svg">` +
    `<rect x="10" y="10" width="calc(100% - 20px)" height="calc(100% - 20px)" rx="6" fill="none" stroke="#ff9cc2" stroke-opacity="0.30" stroke-width="1.15"/>` +
    `<rect x="16" y="16" width="calc(100% - 32px)" height="calc(100% - 32px)" rx="4" fill="none" stroke="#ffe296" stroke-opacity="0.22" stroke-width="0.9"/>` +
    `<svg x="2" y="2" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#ffe296" fill-opacity="0.88"/></svg>` +
    `<svg x="calc(100% - 18px)" y="2" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#ffe296" fill-opacity="0.88"/></svg>` +
    `<svg x="2" y="calc(100% - 18px)" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#ffe296" fill-opacity="0.88"/></svg>` +
    `<svg x="calc(100% - 18px)" y="calc(100% - 18px)" width="16" height="16" viewBox="0 0 16 16"><polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill="#ffe296" fill-opacity="0.88"/></svg>` +
    `</svg>`
  );
}
