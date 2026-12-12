// art.js — every picture in the game is drawn here as inline SVG: the keeper,
// the drowned foes, card glyphs, relic charms, and the lighthouse itself.
// No image files, no fonts, no network: shapes, gradients, and glow filters only.

const DEFS = `
<defs>
  <radialGradient id="glowAmber" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffe9a8"/><stop offset="55%" stop-color="#ffb703"/>
    <stop offset="100%" stop-color="#fb8500" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#123a5c"/><stop offset="100%" stop-color="#071a2e"/>
  </linearGradient>
  <linearGradient id="cloakGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#2a9d8f"/><stop offset="100%" stop-color="#14524a"/>
  </linearGradient>
</defs>`;

export function keeperSvg(size = 190) {
  return `<svg viewBox="0 0 200 240" width="${size}" height="${size * 1.2}" aria-label="The lantern keeper">
  ${DEFS}
  <ellipse cx="100" cy="228" rx="62" ry="9" fill="#000" opacity="0.35"/>
  <path d="M100 38 C70 60 58 120 52 224 L148 224 C142 120 130 60 100 38Z" fill="url(#cloakGrad)"/>
  <path d="M100 38 C78 56 68 96 64 150 L136 150 C132 96 122 56 100 38Z" fill="#1d6f63" opacity="0.65"/>
  <circle cx="100" cy="72" r="26" fill="#f2c79b"/>
  <path d="M72 64 a28 28 0 0 1 56 0 l4 -6 a33 33 0 0 0 -64 0Z" fill="#0e3a34"/>
  <rect x="66" y="52" width="68" height="8" rx="4" fill="#ffb703"/>
  <circle cx="90" cy="74" r="3.4" fill="#263238"/><circle cx="110" cy="74" r="3.4" fill="#263238"/>
  <path d="M92 88 q8 6 16 0" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M58 128 q-26 18 -30 52" stroke="#14524a" stroke-width="17" fill="none" stroke-linecap="round"/>
  <path d="M142 128 q30 10 38 -18" stroke="#14524a" stroke-width="17" fill="none" stroke-linecap="round"/>
  <line x1="180" y1="110" x2="180" y2="92" stroke="#5b4326" stroke-width="5" stroke-linecap="round"/>
  <circle cx="180" cy="128" r="42" fill="url(#glowAmber)" opacity="0.85"/>
  <rect x="164" y="104" width="32" height="44" rx="7" fill="#263238"/>
  <rect x="169" y="110" width="22" height="32" rx="5" fill="#ffd166"/>
  <path d="M180 116 q8 10 0 20 q-8 -10 0 -20Z" fill="#fb8500"/>
  <rect x="160" y="98" width="40" height="8" rx="4" fill="#5b4326"/>
  <path d="M76 224 l6 -34 M124 224 l-6 -34" stroke="#0e3a34" stroke-width="7" stroke-linecap="round"/>
</svg>`;
}

const ENEMY_BODIES = {
  crab: (hue) => `
    <ellipse cx="100" cy="150" rx="66" ry="44" fill="${hue}"/>
    <ellipse cx="100" cy="138" rx="52" ry="34" fill="#e07a5f"/>
    <circle cx="78" cy="104" r="11" fill="#fff"/><circle cx="122" cy="104" r="11" fill="#fff"/>
    <circle cx="78" cy="106" r="5.5" fill="#1d3557"/><circle cx="122" cy="106" r="5.5" fill="#1d3557"/>
    <path d="M40 128 q-34 -22 -40 -52 q30 2 44 26Z" fill="${hue}"/>
    <path d="M160 128 q34 -22 40 -52 q-30 2 -44 26Z" fill="${hue}"/>
    <path d="M52 186 l-24 20 M78 194 l-12 24 M148 186 l24 20 M122 194 l12 24" stroke="${hue}" stroke-width="10" stroke-linecap="round"/>
    <path d="M78 158 q22 12 44 0" stroke="#7f1d1d" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  eel: (hue) => `
    <path d="M36 196 q30 -70 70 -74 q52 -5 58 -52" stroke="${hue}" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M36 196 q30 -70 70 -74 q52 -5 58 -52" stroke="#8fd0a5" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.7"/>
    <circle cx="168" cy="64" r="24" fill="${hue}"/>
    <circle cx="176" cy="58" r="6" fill="#fff"/><circle cx="178" cy="59" r="3" fill="#102a43"/>
    <path d="M188 74 l16 6 l-16 8Z" fill="#f4f1de"/>
    <path d="M60 150 q-24 -6 -34 -26 M96 118 q-10 -24 2 -40" stroke="#2f6f4e" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  bell: (hue) => `
    <path d="M100 34 q52 8 54 78 l8 44 l-124 0 l8 -44 q2 -70 54 -78Z" fill="${hue}"/>
    <path d="M100 34 q52 8 54 78 l3 18 l-114 0 l3 -18 q2 -70 54 -78Z" fill="#a8b2c1" opacity="0.55"/>
    <rect x="88" y="14" width="24" height="26" rx="6" fill="#5c677d"/>
    <circle cx="100" cy="176" r="17" fill="#495057"/>
    <circle cx="80" cy="104" r="8" fill="#14213d"/><circle cx="120" cy="104" r="8" fill="#14213d"/>
    <path d="M76 132 q24 -14 48 0" stroke="#14213d" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M52 70 q-14 30 -8 62 M148 70 q14 30 8 62" stroke="#e9c46a" stroke-width="5" fill="none" opacity="0.8"/>`,
  moth: (hue) => `
    <ellipse cx="52" cy="104" rx="48" ry="66" fill="${hue}" opacity="0.9" transform="rotate(-24 52 104)"/>
    <ellipse cx="148" cy="104" rx="48" ry="66" fill="${hue}" opacity="0.9" transform="rotate(24 148 104)"/>
    <ellipse cx="58" cy="168" rx="34" ry="44" fill="#f2cc8f" opacity="0.85" transform="rotate(-18 58 168)"/>
    <ellipse cx="142" cy="168" rx="34" ry="44" fill="#f2cc8f" opacity="0.85" transform="rotate(18 142 168)"/>
    <ellipse cx="100" cy="132" rx="24" ry="62" fill="#6d4c2f"/>
    <circle cx="100" cy="66" r="24" fill="#8a6240"/>
    <circle cx="90" cy="64" r="6" fill="#ffd166"/><circle cx="110" cy="64" r="6" fill="#ffd166"/>
    <path d="M86 46 q-22 -26 -40 -30 M114 46 q22 -26 40 -30" stroke="#6d4c2f" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="104" r="12" fill="#bc6c25" opacity="0.7"/><circle cx="148" cy="104" r="12" fill="#bc6c25" opacity="0.7"/>`,
  warden: (hue) => `
    <path d="M100 30 l44 26 v84 q0 52 -44 72 q-44 -20 -44 -72 v-84Z" fill="${hue}"/>
    <path d="M100 30 l44 26 v84 q0 52 -44 72Z" fill="#35507a" opacity="0.7"/>
    <circle cx="100" cy="86" r="30" fill="#dbeafe"/>
    <path d="M70 86 a30 30 0 0 1 60 0Z" fill="#1d3557"/>
    <circle cx="88" cy="92" r="5" fill="#14213d"/><circle cx="112" cy="92" r="5" fill="#14213d"/>
    <path d="M84 112 h32" stroke="#14213d" stroke-width="6" stroke-linecap="round"/>
    <path d="M64 150 q36 20 72 0 M64 176 q36 20 72 0" stroke="#e9c46a" stroke-width="7" fill="none"/>
    <path d="M40 90 l-22 60 M160 90 l22 60" stroke="${hue}" stroke-width="16" stroke-linecap="round"/>`,
  witch: (hue) => `
    <path d="M100 84 C72 108 62 160 58 216 L142 216 C138 160 128 108 100 84Z" fill="${hue}"/>
    <circle cx="100" cy="78" r="27" fill="#cdb4db"/>
    <path d="M100 6 L138 62 L62 62Z" fill="#3c096c"/>
    <ellipse cx="100" cy="64" rx="52" ry="10" fill="#5a189a"/>
    <circle cx="90" cy="80" r="4" fill="#240046"/><circle cx="110" cy="80" r="4" fill="#240046"/>
    <path d="M90 96 q10 -6 20 0" stroke="#5a189a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M64 140 q-30 6 -40 34 M136 140 q30 -14 34 -44" stroke="${hue}" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="172" cy="88" r="15" fill="#80ffdb" opacity="0.9"/>
    <circle cx="172" cy="88" r="26" fill="#80ffdb" opacity="0.25"/>`,
  golem: (hue) => `
    <path d="M52 78 h96 l14 96 l-30 44 h-64 l-30 -44Z" fill="${hue}"/>
    <path d="M52 78 h96 l6 40 h-108Z" fill="#8a927a"/>
    <rect x="72" y="28" width="56" height="54" rx="10" fill="#7c8469"/>
    <circle cx="88" cy="54" r="6" fill="#ffd166"/><circle cx="112" cy="54" r="6" fill="#ffd166"/>
    <path d="M84 70 h32" stroke="#3f4436" stroke-width="6" stroke-linecap="round"/>
    <path d="M44 96 l-30 74 M156 96 l30 74" stroke="${hue}" stroke-width="24" stroke-linecap="round"/>
    <path d="M70 130 l22 26 l-14 30 M128 118 l-18 34 l20 22" stroke="#454b3a" stroke-width="6" fill="none"/>
    <path d="M60 84 q-18 -20 -8 -40 M140 84 q18 -20 8 -40" stroke="#588157" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  herald: (hue) => `
    <path d="M100 70 C70 96 60 152 56 218 L144 218 C140 152 130 96 100 70Z" fill="${hue}"/>
    <circle cx="100" cy="62" r="26" fill="#caf0f8"/>
    <path d="M74 54 q26 -34 52 0 l-8 -30 q-18 -14 -36 0Z" fill="#03045e"/>
    <circle cx="90" cy="64" r="4.5" fill="#03045e"/><circle cx="110" cy="64" r="4.5" fill="#03045e"/>
    <path d="M62 128 q-38 -18 -48 -58 M138 128 q38 -18 48 -58" stroke="${hue}" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M14 70 l-6 -34 l22 22 M186 70 l6 -34 l-22 22" stroke="#90e0ef" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M84 150 l16 22 l-12 24 M116 140 l-10 26 l14 18" stroke="#ffd166" stroke-width="6" fill="none" stroke-linejoin="round"/>`,
  boss: (hue) => `
    <path d="M100 96 C58 124 44 172 40 222 L160 222 C156 172 142 124 100 96Z" fill="${hue}"/>
    <path d="M100 96 C74 118 64 160 60 222 L140 222 C136 160 126 118 100 96Z" fill="#34345e"/>
    <circle cx="100" cy="72" r="38" fill="#191932"/>
    <path d="M62 72 a38 38 0 0 1 76 0 l10 -8 a48 48 0 0 0 -96 0Z" fill="#0d0d1f"/>
    <circle cx="84" cy="76" r="6" fill="#e0aaff"/><circle cx="116" cy="76" r="6" fill="#e0aaff"/>
    <path d="M80 100 q20 10 40 0" stroke="#e0aaff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M48 148 q-34 8 -44 44 M152 148 q34 -6 42 -44" stroke="${hue}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <circle cx="196" cy="96" r="30" fill="#5a189a" opacity="0.35"/>
    <rect x="184" y="78" width="24" height="36" rx="6" fill="#10002b"/>
    <rect x="189" y="84" width="14" height="24" rx="4" fill="#3c096c"/>
    <path d="M70 40 q-16 -28 -38 -34 M130 40 q16 -28 38 -34" stroke="#10002b" stroke-width="9" fill="none" stroke-linecap="round"/>`,
};

export function enemySvg(enemy, size = 200) {
  const body = ENEMY_BODIES[enemy.glyph] || ENEMY_BODIES.crab;
  return `<svg viewBox="0 0 200 240" width="${size}" height="${size * 1.2}" aria-label="${enemy.name}">
  ${DEFS}
  <ellipse cx="100" cy="226" rx="64" ry="9" fill="#000" opacity="0.35"/>
  ${body(enemy.hue)}
</svg>`;
}

const GLYPHS = {
  flame: '<path d="M50 6 q26 30 12 52 q-6 10 -12 12 q-6 -2 -12 -12 q-14 -22 12 -52Z" fill="#fb8500"/><path d="M50 34 q14 16 6 28 q-3 5 -6 6 q-3 -1 -6 -6 q-8 -12 6 -28Z" fill="#ffd166"/>',
  shield: '<path d="M50 6 l34 12 v30 q0 34 -34 46 q-34 -12 -34 -46 v-30Z" fill="#4cc9f0"/><path d="M50 16 l24 9 v24 q0 26 -24 35Z" fill="#4361ee" opacity="0.65"/>',
  wave: '<path d="M6 62 q16 -26 32 0 q16 26 32 0 q12 -20 24 -8 v30 q-12 -12 -24 8 q-16 26 -32 0 q-16 -26 -32 0Z" fill="#219ebc"/><path d="M6 40 q16 -26 32 0 q16 26 32 0 q12 -20 24 -8" stroke="#8ecae6" stroke-width="8" fill="none" stroke-linecap="round"/>',
  spark: '<path d="M56 4 L22 56 h22 L36 96 L78 40 H54Z" fill="#ffd166" stroke="#fb8500" stroke-width="4" stroke-linejoin="round"/>',
  blade: '<path d="M78 6 q6 44 -34 68 l-14 -14 q30 -24 48 -54Z" fill="#e9ecef"/><path d="M30 60 l-18 18 M14 92 l12 -12" stroke="#8a5a33" stroke-width="10" stroke-linecap="round"/>',
  fog: '<ellipse cx="38" cy="46" rx="30" ry="18" fill="#ced4da"/><ellipse cx="64" cy="36" rx="26" ry="16" fill="#e9ecef"/><path d="M14 74 h72 M24 88 h52" stroke="#adb5bd" stroke-width="8" stroke-linecap="round"/>',
  lantern: '<rect x="30" y="26" width="40" height="56" rx="9" fill="#263238"/><rect x="37" y="33" width="26" height="42" rx="6" fill="#ffd166"/><path d="M50 42 q9 11 0 22 q-9 -11 0 -22Z" fill="#fb8500"/><rect x="24" y="18" width="52" height="9" rx="4" fill="#5b4326"/><circle cx="50" cy="54" r="44" fill="#ffb703" opacity="0.18"/>',
  drop: '<path d="M50 6 q30 36 30 56 a30 30 0 1 1 -60 0 q0 -20 30 -56Z" fill="#4361ee"/><ellipse cx="38" cy="62" rx="8" ry="13" fill="#90e0ef" opacity="0.8"/>',
  chart: '<rect x="10" y="14" width="80" height="72" rx="8" fill="#f4e9d8"/><path d="M20 70 q18 -34 34 -30 q18 4 26 -18" stroke="#c75146" stroke-width="5" fill="none" stroke-dasharray="7 6"/><circle cx="20" cy="70" r="6" fill="#2a9d8f"/><path d="M74 16 l12 12 M86 16 L74 28" stroke="#c1121f" stroke-width="6" stroke-linecap="round"/>',
  anchor: '<circle cx="50" cy="16" r="10" fill="none" stroke="#495057" stroke-width="8"/><path d="M50 26 v56 M22 44 h56 M16 62 q4 28 34 30 q30 -2 34 -30" stroke="#495057" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M16 62 l-6 -16 M84 62 l6 -16" stroke="#495057" stroke-width="9" stroke-linecap="round"/>',
  beam: '<path d="M14 50 L86 22 v56Z" fill="#ffd166" opacity="0.9"/><rect x="6" y="34" width="14" height="32" rx="4" fill="#263238"/><path d="M30 38 L86 30 M30 62 L86 70" stroke="#ffb703" stroke-width="5"/>',
  feather: '<path d="M78 8 q4 52 -44 76 q-8 4 -16 2 q0 -8 6 -16 q24 -44 54 -62Z" fill="#e9ecef"/><path d="M74 14 q-30 36 -52 66" stroke="#adb5bd" stroke-width="5" fill="none"/>',
  key: '<circle cx="34" cy="34" r="20" fill="none" stroke="#ffb703" stroke-width="10"/><path d="M48 48 L86 86 M72 72 l14 -6 M82 82 l12 -4" stroke="#ffb703" stroke-width="10" stroke-linecap="round"/>',
  bell: '<path d="M50 12 q30 6 31 44 l5 24 H14 l5 -24 q1 -38 31 -44Z" fill="#e9c46a"/><circle cx="50" cy="90" r="9" fill="#bc6c25"/>',
};

export function glyphSvg(glyph, size = 54) {
  const body = GLYPHS[glyph] || GLYPHS.lantern;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
}

export function lighthouseSvg(size = 300, lit = false) {
  const beam = lit
    ? '<path d="M150 92 L292 40 L292 150Z" fill="#ffd166" opacity="0.5"/><path d="M150 92 L8 40 L8 150Z" fill="#ffd166" opacity="0.35"/>'
    : '';
  const lamp = lit ? '#ffd166' : '#3c096c';
  return `<svg viewBox="0 0 300 340" width="${size}" height="${size * 1.13}" aria-label="The lighthouse">
  ${DEFS}
  ${beam}
  <path d="M118 330 L136 120 h28 l18 210Z" fill="#e9ecef"/>
  <path d="M126 250 l6 -52 h36 l6 52Z" fill="#c75146"/>
  <path d="M132 168 l3 -34 h30 l3 34Z" fill="#c75146"/>
  <rect x="124" y="106" width="52" height="14" rx="4" fill="#263238"/>
  <rect x="132" y="72" width="36" height="36" rx="6" fill="#263238"/>
  <rect x="138" y="78" width="24" height="24" rx="4" fill="${lamp}"/>
  <path d="M150 82 q8 10 0 18 q-8 -8 0 -18Z" fill="${lit ? '#fb8500' : '#5a189a'}"/>
  <path d="M126 72 L150 44 L174 72Z" fill="#263238"/>
  <circle cx="150" cy="90" r="52" fill="url(#glowAmber)" opacity="${lit ? 0.9 : 0.12}"/>
  <path d="M60 330 q30 -26 60 -8 q30 -18 60 0 q30 -16 60 8Z" fill="#123a5c"/>
  <path d="M40 330 q40 -14 80 0 q40 -14 80 0 q40 -14 80 0" stroke="#219ebc" stroke-width="6" fill="none" stroke-linecap="round"/>
</svg>`;
}
