/**
 * TinyQuest mascot — flat purple wizard (original version)
 * Pointed hat, white face, robe, wand + sparkles.
 * Poses: idle | wave | jump | sit | cheer | shy | tip | sleep
 *
 * Optional customize: skin (face), cloak (body/hat), accessory
 */
const INK = '#2A2018';
const BLUSH = '#F5B0C0';
const DEFAULT_FACE = '#FFFDF8';
const DEFAULT_CLOAK = '#7B5CFF';
const DEFAULT_HAT = '#F5D89A';      // cream party-hat yellow (pairs with cloak)
const DEFAULT_HAIR = '#C47850';     // soft auburn bangs
const DEFAULT_STAR = '#F5E6A0';

export const POSES = [
  { id: 'idle',  label: 'Idle' },
  { id: 'wave',  label: 'Wave' },
  { id: 'jump',  label: 'Jump' },
  { id: 'sit',   label: 'Sit' },
  { id: 'cheer', label: 'Cheer' },
  { id: 'shy',   label: 'Shy' },
  { id: 'tip',   label: 'Tip' },
  { id: 'sleep', label: 'Sleep' },
];

/** 10 cute side accessories (+ none) */
export const ACCESSORIES = [
  { id: 'none', label: 'None' },
  { id: 'flower', label: 'Flower' },
  { id: 'ball', label: 'Ball' },
  { id: 'star', label: 'Star' },
  { id: 'cat', label: 'Cat' },
  { id: 'sword', label: 'Sword' },
  { id: 'bow', label: 'Bow' },
  { id: 'pan_egg', label: 'Egg pan' },
  { id: 'heart', label: 'Heart' },
  { id: 'book', label: 'Book' },
  { id: 'candy', label: 'Candy' },
];

const POSE_SET = new Set(POSES.map((p) => p.id));
const ACC_SET = new Set(ACCESSORIES.map((a) => a.id));

export function normalizePose(id) {
  const map = { happy: 'idle', empty: 'shy', error: 'shy' };
  const raw = map[id] || id || 'idle';
  return POSE_SET.has(raw) ? raw : 'idle';
}

export function normalizeAccessory(id) {
  // legacy wand_* → none (wand is always on character)
  if (!id || id === 'none' || String(id).startsWith('wand_')) return 'none';
  return ACC_SET.has(id) ? id : 'none';
}

function shade(hex, pct) {
  const h = String(hex).replace('#', '');
  if (h.length !== 6) return hex;
  const n = parseInt(h, 16);
  let r = (n >> 16) + pct;
  let g = ((n >> 8) & 0xff) + pct;
  let b = (n & 0xff) + pct;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function resolveStyle(opts = {}) {
  const face = opts.skin || DEFAULT_FACE;
  const cloak = opts.cloak || DEFAULT_CLOAK;
  // hat defaults to soft cream yellow (distinct from cloak)
  const hat = opts.hat || DEFAULT_HAT;
  const hair = opts.hair || DEFAULT_HAIR;
  const accessory = normalizeAccessory(opts.accessory);

  return {
    face,
    cloak,
    cloakDeep: shade(cloak, -22),
    hat,
    hair,
    band: shade(hat, 35),
    clasp: shade(hat, 20),
    accessory,
    wandColor: cloak,
    showWand: true,
    sparkle: DEFAULT_STAR,
  };
}

/* ── face on white/skin circle ── */
const FX = 100;
const FY = 112;
const FR = 26;

function faceBits(kind) {
  const ey = FY - 2;
  const lx = FX - 9;
  const rx = FX + 9;
  const my = FY + 10;

  if (kind === 'closed' || kind === 'sleep') {
    return `
      <path d="M${lx - 3} ${ey} Q${lx + 2} ${ey - 4} ${lx + 7} ${ey}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M${rx - 7} ${ey} Q${rx - 2} ${ey - 4} ${rx + 3} ${ey}" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M${FX - 4} ${my} Q${FX} ${my + 3} ${FX + 4} ${my}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  if (kind === 'happy') {
    return `
      <path d="M${lx - 3} ${ey + 1} Q${lx + 2} ${ey - 5} ${lx + 7} ${ey + 1}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M${rx - 7} ${ey + 1} Q${rx - 2} ${ey - 5} ${rx + 3} ${ey + 1}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="${FX}" cy="${my + 1}" rx="4" ry="3.2" fill="${INK}"/>`;
  }
  if (kind === 'shy') {
    return `
      <circle cx="${lx}" cy="${ey}" r="3" fill="${INK}"/>
      <circle cx="${rx}" cy="${ey}" r="3" fill="${INK}"/>
      <ellipse cx="${lx - 3}" cy="${ey + 7}" rx="4.5" ry="2.8" fill="${BLUSH}" opacity="0.85"/>
      <ellipse cx="${rx + 3}" cy="${ey + 7}" rx="4.5" ry="2.8" fill="${BLUSH}" opacity="0.85"/>
      <ellipse cx="${FX}" cy="${my}" rx="2.6" ry="2" fill="${INK}"/>`;
  }
  // open — original two dots + small mouth
  return `
    <circle cx="${lx}" cy="${ey}" r="3.3" fill="${INK}"/>
    <circle cx="${rx}" cy="${ey}" r="3.3" fill="${INK}"/>
    <ellipse cx="${FX}" cy="${my}" rx="2.8" ry="2.2" fill="${INK}"/>`;
}

/**
 * Head stack: face + auburn bangs + cream party-style cone hat (≠ cloak color)
 */
function headStack(expr, st) {
  const top = FY - FR; // ~86
  const brimY = top - 2;
  // simple cone tip centered (party hat vibe like the ref)
  const tipX = FX;
  const tipY = brimY - 48;
  const bangsY = top + 10;

  return `
    <!-- face -->
    <circle cx="${FX}" cy="${FY}" r="${FR}" fill="${st.face}"/>

    <!-- soft bangs (hair color, not cloak) -->
    <ellipse cx="${FX}" cy="${bangsY}" rx="24" ry="13" fill="${st.hair}"/>
    <ellipse cx="${FX - 14}" cy="${bangsY + 5}" rx="12" ry="11" fill="${st.hair}"/>
    <ellipse cx="${FX + 14}" cy="${bangsY + 5}" rx="12" ry="11" fill="${st.hair}"/>

    <!-- cone hat (hat color) -->
    <path d="M${FX - 28} ${brimY + 6}
             L${tipX} ${tipY}
             L${FX + 28} ${brimY + 6} Z" fill="${st.hat}"/>
    <!-- soft brim -->
    <ellipse cx="${FX}" cy="${brimY + 6}" rx="30" ry="8" fill="${st.hat}"/>
    <!-- light band -->
    <rect x="${FX - 22}" y="${brimY + 1}" width="44" height="6" rx="3" fill="${st.band}" opacity="0.9"/>

    ${faceBits(expr)}`;
}

function sparkles(x, y, color, scale = 1) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z" fill="${color}"/>
      <path d="M14 -16 L15 -12 L19 -11 L15 -10 L14 -6 L13 -10 L9 -11 L13 -12 Z" fill="${color}"/>
      <path d="M18 6 L19 9 L22 10 L19 11 L18 14 L17 11 L14 10 L17 9 Z" fill="${color}"/>
    </g>`;
}

/** 10 cute props beside the wizard (left/right near feet or hip) */
function sideAccessory(st) {
  const a = st.accessory;
  if (a === 'flower') {
    return `<g transform="translate(30,148)">
      <circle cx="0" cy="0" r="6" fill="#F4A7B9"/>
      <circle cx="7" cy="2" r="5.5" fill="#F4A7B9"/>
      <circle cx="-5" cy="5" r="5.5" fill="#F4A7B9"/>
      <circle cx="2" cy="7" r="5.5" fill="#E88A9A"/>
      <circle cx="1" cy="3" r="3.5" fill="#F5D76E"/>
      <rect x="-1" y="9" width="3.5" height="14" rx="1.5" fill="#7EC87A"/>
    </g>`;
  }
  if (a === 'ball') {
    return `<g transform="translate(28,168)">
      <circle cx="0" cy="0" r="12" fill="#F08070"/>
      <ellipse cx="-3" cy="-3" rx="4" ry="3" fill="#FFF8F0" opacity="0.5"/>
      <path d="M-10 0 Q0 -4 10 0" fill="none" stroke="#FFF8F0" stroke-width="1.5" opacity="0.6"/>
    </g>`;
  }
  if (a === 'star') {
    return `<g transform="translate(170,100)">
      <path d="M0 -11 L2.5 -2.5 L11 0 L2.5 2.5 L0 11 L-2.5 2.5 L-11 0 L-2.5 -2.5 Z" fill="#F5C842"/>
    </g>`;
  }
  if (a === 'cat') {
    return `<g transform="translate(170,155)">
      <ellipse cx="0" cy="6" rx="11" ry="8" fill="#E8C4A0"/>
      <circle cx="0" cy="-2" r="9" fill="#E8C4A0"/>
      <ellipse cx="-6" cy="-10" rx="3" ry="5" fill="#E8C4A0"/>
      <ellipse cx="6" cy="-10" rx="3" ry="5" fill="#E8C4A0"/>
      <circle cx="-3" cy="-3" r="1.4" fill="${INK}"/>
      <circle cx="3" cy="-3" r="1.4" fill="${INK}"/>
      <ellipse cx="0" cy="1" rx="2" ry="1.3" fill="#F5B0C0"/>
    </g>`;
  }
  if (a === 'sword') {
    return `<g transform="translate(168,118) rotate(18)">
      <rect x="-2.5" y="0" width="5" height="34" rx="2" fill="#C0C8D4"/>
      <rect x="-7" y="30" width="14" height="4.5" rx="2" fill="#E8C86A"/>
      <rect x="-1.5" y="34" width="3" height="11" rx="1.5" fill="#8B6B4A"/>
      <ellipse cx="0" cy="0" rx="4.5" ry="3.5" fill="#E8F0F8"/>
    </g>`;
  }
  if (a === 'bow') {
    return `<g transform="translate(30,120)">
      <ellipse cx="-8" cy="0" rx="9" ry="7" fill="#F4A7B9"/>
      <ellipse cx="8" cy="0" rx="9" ry="7" fill="#F4A7B9"/>
      <circle cx="0" cy="0" r="4.5" fill="#E88A9A"/>
      <rect x="-1.5" y="4" width="3" height="8" rx="1" fill="#E88A9A"/>
    </g>`;
  }
  if (a === 'pan_egg') {
    return `<g transform="translate(26,155)">
      <ellipse cx="2" cy="4" rx="14" ry="5" fill="#6B6B6B"/>
      <ellipse cx="0" cy="0" rx="13" ry="9" fill="#8A8A8A"/>
      <ellipse cx="0" cy="-1" rx="9" ry="6" fill="#FFF8F0"/>
      <circle cx="1" cy="-1" r="3.5" fill="#F5D76E"/>
      <rect x="12" y="-2" width="10" height="3.5" rx="1.5" fill="#6B6B6B"/>
    </g>`;
  }
  if (a === 'heart') {
    return `<g transform="translate(170,130)">
      <circle cx="-5" cy="-2" r="6" fill="#F08090"/>
      <circle cx="5" cy="-2" r="6" fill="#F08090"/>
      <path d="M-10 0 L0 12 L10 0 Z" fill="#F08090"/>
    </g>`;
  }
  if (a === 'book') {
    return `<g transform="translate(26,150)">
      <rect x="0" y="0" width="16" height="20" rx="2" fill="#5BAFE8"/>
      <rect x="12" y="1" width="3" height="18" rx="1" fill="#FFF8F0"/>
      <rect x="3" y="4" width="7" height="2" rx="1" fill="#FFF8F0" opacity="0.8"/>
      <rect x="3" y="9" width="6" height="2" rx="1" fill="#FFF8F0" opacity="0.6"/>
    </g>`;
  }
  if (a === 'candy') {
    return `<g transform="translate(168,145)">
      <ellipse cx="0" cy="0" rx="8" ry="6" fill="#E88AB0"/>
      <path d="M-8 0 L-14 -6 L-14 6 Z" fill="#F5D76E"/>
      <path d="M8 0 L14 -6 L14 6 Z" fill="#6BCB8A"/>
      <ellipse cx="-1" cy="-1" rx="2.5" ry="1.5" fill="#FFF8F0" opacity="0.5"/>
    </g>`;
  }
  return '';
}

function wand(x, y, rot, st, len = 48) {
  if (!st.showWand) return '';
  return `
    <rect x="${x}" y="${y}" width="5.5" height="${len}" rx="2.5" fill="${st.cloak}"
      transform="rotate(${rot} ${x + 2.75} ${y + len / 2})"/>
    ${sparkles(x + 14 + (rot > 10 ? 6 : 0), y - 4, st.sparkle, 0.95)}`;
}

function bodyParts(st) {
  return {
    body: `
      <ellipse cx="100" cy="158" rx="46" ry="40" fill="${st.cloak}"/>
      <rect x="58" y="130" width="84" height="48" rx="28" fill="${st.cloak}"/>
      <circle cx="100" cy="140" r="4.5" fill="${st.clasp}"/>`,
    feet: `
      <ellipse cx="78" cy="192" rx="15" ry="8" fill="${st.cloakDeep}"/>
      <ellipse cx="122" cy="192" rx="15" ry="8" fill="${st.cloakDeep}"/>`,
    armL: `<ellipse cx="56" cy="150" rx="13" ry="19" fill="${st.cloak}"/>`,
  };
}

function wizardMarkup(pose, st) {
  const { body, feet, armL } = bodyParts(st);
  const prop = sideAccessory(st);

  switch (pose) {
    case 'wave':
      return `
        <ellipse cx="100" cy="198" rx="40" ry="6" fill="${INK}" opacity="0.07"/>
        ${feet}${body}${armL}${prop}
        <ellipse cx="142" cy="118" rx="12" ry="20" fill="${st.cloak}" transform="rotate(-32 142 118)"/>
        ${wand(148, 70, -14, st, 50)}
        ${headStack('open', st)}`;

    case 'jump':
      return `
        <ellipse cx="100" cy="200" rx="28" ry="5" fill="${INK}" opacity="0.06"/>
        <g transform="translate(0,-14)">
          ${feet}${body}${prop}
          <ellipse cx="54" cy="116" rx="11" ry="17" fill="${st.cloak}" transform="rotate(-42 54 116)"/>
          <ellipse cx="146" cy="116" rx="11" ry="17" fill="${st.cloak}" transform="rotate(42 146 116)"/>
          ${wand(150, 68, 20, st, 44)}
          ${headStack('happy', st)}
        </g>`;

    case 'sit':
      return `
        <ellipse cx="100" cy="198" rx="46" ry="6" fill="${INK}" opacity="0.07"/>
        <g transform="translate(0,12)">
          <ellipse cx="72" cy="176" rx="17" ry="10" fill="${st.cloakDeep}"/>
          <ellipse cx="128" cy="176" rx="17" ry="10" fill="${st.cloakDeep}"/>
          ${body}${prop}
          <ellipse cx="58" cy="152" rx="13" ry="15" fill="${st.cloak}"/>
          <ellipse cx="142" cy="146" rx="11" ry="17" fill="${st.cloak}" transform="rotate(22 142 146)"/>
          ${wand(148, 96, 0, st, 42)}
          ${headStack('open', st)}
        </g>`;

    case 'cheer':
      return `
        <ellipse cx="100" cy="198" rx="40" ry="6" fill="${INK}" opacity="0.07"/>
        ${feet}${body}${prop}
        <ellipse cx="52" cy="106" rx="11" ry="17" fill="${st.cloak}" transform="rotate(-48 52 106)"/>
        <ellipse cx="148" cy="106" rx="11" ry="17" fill="${st.cloak}" transform="rotate(48 148 106)"/>
        ${wand(152, 56, 28, st, 46)}
        ${headStack('happy', st)}`;

    case 'shy':
      return `
        <ellipse cx="100" cy="198" rx="40" ry="6" fill="${INK}" opacity="0.07"/>
        ${feet}${body}${prop}
        <ellipse cx="70" cy="140" rx="15" ry="13" fill="${st.cloak}"/>
        <ellipse cx="130" cy="140" rx="15" ry="13" fill="${st.cloak}"/>
        ${headStack('shy', st)}`;

    case 'tip':
      return `
        <ellipse cx="100" cy="198" rx="42" ry="6" fill="${INK}" opacity="0.07"/>
        <g transform="rotate(-9 100 140)">
          ${feet}${body}${armL}${prop}
          <ellipse cx="142" cy="134" rx="12" ry="19" fill="${st.cloak}" transform="rotate(18 142 134)"/>
          ${wand(150, 86, 10, st, 44)}
          ${headStack('open', st)}
        </g>`;

    case 'sleep':
      return `
        <ellipse cx="100" cy="198" rx="42" ry="6" fill="${INK}" opacity="0.07"/>
        <g transform="translate(4,8) rotate(7 100 140)">
          ${feet}${body}${prop}
          <ellipse cx="60" cy="150" rx="13" ry="15" fill="${st.cloak}"/>
          <ellipse cx="140" cy="150" rx="13" ry="15" fill="${st.cloak}"/>
          ${headStack('sleep', st)}
          <text x="150" y="50" font-size="15" fill="${st.cloak}" opacity="0.5" font-family="Nunito,sans-serif" font-weight="700">z</text>
          <text x="162" y="36" font-size="11" fill="${st.cloak}" opacity="0.35" font-family="Nunito,sans-serif" font-weight="700">z</text>
        </g>`;

    default: // idle — classic pose like the screenshot
      return `
        <ellipse cx="100" cy="198" rx="40" ry="6" fill="${INK}" opacity="0.07"/>
        ${feet}${body}${armL}${prop}
        <ellipse cx="140" cy="136" rx="12" ry="20" fill="${st.cloak}" transform="rotate(10 140 136)"/>
        ${wand(148, 76, 0, st, 52)}
        ${headStack('open', st)}`;
  }
}

/**
 * @param {string|object} poseOrConfig
 * @param {number} size
 * @param {object} opts  { skin, cloak, accessory }
 */
export function mascotSVG(poseOrConfig = 'idle', size = 120, opts = {}) {
  let pose = 'idle';
  let styleOpts = { ...opts };

  if (poseOrConfig && typeof poseOrConfig === 'object') {
    pose = normalizePose(poseOrConfig.pose || poseOrConfig.mood);
    styleOpts = {
      skin: poseOrConfig.skin || poseOrConfig.skin_hex || opts.skin,
      cloak: poseOrConfig.cloak || poseOrConfig.cloak_hex || opts.cloak,
      hat: poseOrConfig.hat || opts.hat,
      hair: poseOrConfig.hair || opts.hair,
      accessory: poseOrConfig.accessory || opts.accessory,
      ...opts,
    };
  } else {
    pose = normalizePose(poseOrConfig);
  }

  // map skin id → hex if needed is done in avatar.js; accept hex here
  const st = resolveStyle(styleOpts);
  const body = wizardMarkup(pose, st);

  // Used when compositing over a scene background
  if (opts.innerOnly) return body;

  return `<svg class="mascot-svg mascot-wizard" data-pose="${pose}"
    viewBox="0 0 200 210" width="${size}" height="${Math.round(size * 1.05)}"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img">
    <title>Little wizard — ${pose}</title>
    ${body}
  </svg>`;
}

export function emptyState(message, mood = 'shy', extra = '') {
  return `
    <div class="empty-state">
      <div class="empty-state-mascot">${mascotSVG(mood, 100)}</div>
      <p class="empty-state-msg">${message}</p>
      ${extra}
    </div>
  `;
}

export function loadingState(message = 'Loading...') {
  return `
    <div class="empty-state loading-state">
      <div class="empty-state-mascot mascot-bob">${mascotSVG('idle', 88)}</div>
      <p class="empty-state-msg">${message}</p>
    </div>
  `;
}
