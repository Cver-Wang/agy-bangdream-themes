// Pure SVG architectural stage decorations for BanG Dream! Mugendai Mewtype (夢限大みゅーたいぷ).
// Cyber-Dream Hologram ∞ Infinity Radar + Y2K Neon Ribbon + Swaying ∞ Crystal Pendant + Prism Halo + HUD Frame.

export function buildInfinityRadarSvg(emblemDataUrl = '') {
  const ticks = [];
  for (let i = 0; i < 60; i++) {
    const ang = (i / 60) * Math.PI * 2;
    const major = i % 5 === 0;
    const r0 = major ? 286 : 294;
    const r1 = 304;
    const x0 = (360 + r0 * Math.cos(ang)).toFixed(1);
    const y0 = (360 + r0 * Math.sin(ang)).toFixed(1);
    const x1 = (360 + r1 * Math.cos(ang)).toFixed(1);
    const y1 = (360 + r1 * Math.sin(ang)).toFixed(1);
    ticks.push(
      `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${major ? 'rgba(50,216,255,0.46)' : 'rgba(255,108,168,0.22)'}" stroke-width="${major ? '1.6' : '0.9'}"/>`
    );
  }
  const nodes = [
    { deg: -90, col: '#ffe655' },  // Arale
    { deg: -18, col: '#ffbbcc' },  // Nonoka
    { deg: 54, col: '#32d8ff' },   // Ritsu
    { deg: 126, col: '#b484ff' },  // Miyako
    { deg: 198, col: '#f25284' }   // Yuno
  ].map(n => {
    const rad = (n.deg * Math.PI) / 180;
    const cx = (360 + 258 * Math.cos(rad)).toFixed(1);
    const cy = (360 + 258 * Math.sin(rad)).toFixed(1);
    return `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${n.col}" opacity="0.62"/><circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="${n.col}" stroke-width="1" opacity="0.34"/>`;
  }).join('');

  const centerEmblem = emblemDataUrl
    ? `<image href="${emblemDataUrl}" x="296" y="296" width="128" height="128" opacity="0.28"/>`
    : '';

  return `<svg class="mt-radar-svg" viewBox="0 0 720 720" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="mt-rad-g1" x1="60" y1="60" x2="660" y2="660" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#32d8ff" stop-opacity="0.45"/>
        <stop offset="50%" stop-color="#ff659c" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#ffe655" stop-opacity="0.38"/>
      </linearGradient>
    </defs>
    <g class="mt-rad-cw">
      <circle cx="360" cy="360" r="304" stroke="url(#mt-rad-g1)" stroke-width="1.2" stroke-dasharray="16 10"/>
      <circle cx="360" cy="360" r="258" stroke="rgba(255,112,172,0.22)" stroke-width="1"/>
      ${ticks.join('')}
      ${nodes}
    </g>
    <g class="mt-rad-ccw">
      <circle cx="360" cy="360" r="196" stroke="rgba(50,216,255,0.26)" stroke-width="1.1" stroke-dasharray="6 9"/>
      <path d="M220 360 C220 290, 304 290, 360 360 C416 430, 500 430, 500 360 C500 290, 416 290, 360 360 C304 430, 220 430, 220 360 Z"
            stroke="url(#mt-rad-g1)" stroke-width="2.2" opacity="0.44"/>
      <polygon points="360,180 516,450 204,450" stroke="rgba(255,230,85,0.16)" stroke-width="1" fill="none"/>
      <polygon points="360,540 204,270 516,270" stroke="rgba(50,216,255,0.16)" stroke-width="1" fill="none"/>
    </g>
    ${centerEmblem}
  </svg>`;
}

export function buildCyberRibbonSvg() {
  return `<svg class="mt-corner-ribbon" viewBox="0 0 280 96" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="mt-rib-g" x1="0" y1="0" x2="260" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#32d8ff" stop-opacity="0.88"/>
        <stop offset="52%" stop-color="#ff5d94" stop-opacity="0.82"/>
        <stop offset="100%" stop-color="#ffe655" stop-opacity="0.72"/>
      </linearGradient>
    </defs>
    <path d="M12 14 L236 14 L252 30" stroke="url(#mt-rib-g)" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M12 14 L12 72 L24 84" stroke="url(#mt-rib-g)" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="24" y="24" width="6" height="6" fill="#32d8ff" opacity="0.85"/>
    <rect x="35" y="24" width="6" height="6" fill="#ff5d94" opacity="0.85"/>
    <rect x="46" y="24" width="6" height="6" fill="#ffe655" opacity="0.85"/>
    <text x="62" y="31" fill="rgba(230,248,255,0.80)" font-size="9.5" font-weight="700" font-family="ui-monospace,Consolas,monospace" letter-spacing="2.4">MUGENDAI MEWTYPE ∞</text>
    <path d="M24 44 L178 44" stroke="rgba(50,216,255,0.28)" stroke-width="1" stroke-dasharray="4 4"/>
  </svg>`;
}

export function buildInfinityPendantSvg() {
  return `<svg class="mt-pendant-svg" viewBox="0 0 96 220" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="mt-pend-g" x1="18" y1="74" x2="78" y2="196" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#32d8ff"/>
        <stop offset="50%" stop-color="#ff659c"/>
        <stop offset="100%" stop-color="#ffe655"/>
      </linearGradient>
    </defs>
    <line x1="48" y1="0" x2="48" y2="90" stroke="url(#mt-pend-g)" stroke-width="1.4" stroke-dasharray="3 3"/>
    <circle cx="48" cy="48" r="3.5" fill="#32d8ff"/>
    <circle cx="48" cy="72" r="2.6" fill="#ff659c"/>
    <g transform="translate(48, 128)">
      <!-- Cyber cat-ear hexagon charm -->
      <path d="M-24 -12 L-28 -32 L-10 -20 L10 -20 L28 -32 L24 -12 L30 14 L0 32 L-30 14 Z"
            fill="rgba(20,14,48,0.82)" stroke="url(#mt-pend-g)" stroke-width="2.2"/>
      <path d="M-17 4 C-17 -7, -6 -7, 0 4 C6 15, 17 15, 17 4 C17 -7, 6 -7, 0 4 C-6 15, -17 15, -17 4 Z"
            stroke="url(#mt-pend-g)" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="0" cy="-10" r="2.6" fill="#ffe655"/>
    </g>
    <line x1="48" y1="162" x2="48" y2="190" stroke="rgba(255,230,85,0.65)" stroke-width="1.2"/>
    <polygon points="48,188 56,202 48,214 40,202" fill="url(#mt-pend-g)" opacity="0.86"/>
  </svg>`;
}

export function buildHeroHaloBackSvg() {
  return `<svg class="mt-halo-back" viewBox="0 0 420 420" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="mt-hb-g" x1="30" y1="30" x2="390" y2="390" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#32d8ff" stop-opacity="0.72"/>
        <stop offset="50%" stop-color="#ff5d94" stop-opacity="0.62"/>
        <stop offset="100%" stop-color="#ffe655" stop-opacity="0.58"/>
      </linearGradient>
    </defs>
    <circle cx="210" cy="210" r="184" stroke="url(#mt-hb-g)" stroke-width="1.8" stroke-dasharray="14 8"/>
    <circle cx="210" cy="210" r="152" stroke="rgba(50,216,255,0.34)" stroke-width="1.2"/>
    <path d="M84 210 C84 148, 160 148, 210 210 C260 272, 336 272, 336 210 C336 148, 260 148, 210 210 C160 272, 84 272, 84 210 Z"
          stroke="url(#mt-hb-g)" stroke-width="3" opacity="0.46"/>
    <polygon points="210,36 216,54 234,60 216,66 210,84 204,66 186,60 204,54" fill="#ffe655" opacity="0.72"/>
  </svg>`;
}

export function buildHeroHaloFrontSvg() {
  return `<svg class="mt-halo-front" viewBox="0 0 420 420" fill="none" aria-hidden="true">
    <path d="M56 296 A176 176 0 0 0 364 296" stroke="rgba(50,216,255,0.52)" stroke-width="1.6" stroke-dasharray="8 6"/>
    <path d="M74 316 A164 164 0 0 0 346 316" stroke="rgba(255,104,166,0.44)" stroke-width="1.2"/>
    <polygon points="354,284 358,295 369,299 358,303 354,314 350,303 339,299 350,295" fill="#32d8ff" opacity="0.84"/>
    <polygon points="66,284 70,293 79,297 70,301 66,310 62,301 53,297 62,293" fill="#ff659c" opacity="0.82"/>
  </svg>`;
}

export function buildDreamStageFrameSvg() {
  return `<svg class="mt-stage-frame" viewBox="0 0 1200 760" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path d="M18 52 L18 18 L52 18" stroke="rgba(50,216,255,0.36)" stroke-width="1.6"/>
    <path d="M1148 18 L1182 18 L1182 52" stroke="rgba(255,104,166,0.36)" stroke-width="1.6"/>
    <path d="M18 708 L18 742 L52 742" stroke="rgba(255,104,166,0.34)" stroke-width="1.6"/>
    <path d="M1148 742 L1182 742 L1182 708" stroke="rgba(50,216,255,0.34)" stroke-width="1.6"/>
    <line x1="68" y1="18" x2="1132" y2="18" stroke="rgba(50,216,255,0.10)" stroke-width="1"/>
    <line x1="68" y1="742" x2="1132" y2="742" stroke="rgba(255,104,166,0.10)" stroke-width="1"/>
  </svg>`;
}
