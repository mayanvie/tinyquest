/**
 * TinyQuest avatars — flat illustration portraits
 * Style ref: soft vector faces, rounded heads, layered hair ellipses
 * Slots: skin · hair · eyes · outfit · accessory · pet
 * Config = avatar_config JSON in db
 */
import { AVATAR_OPTIONS } from './config.js';

export const AVATAR_VERSION = 16;

const VB_W = 100;
const VB_H = 110;

function colorOf(group, id, fallback) {
  return AVATAR_OPTIONS[group]?.find((o) => o.id === id)?.color || fallback;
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

function normalizeConfig(config = {}) {
  return {
    skin: config.skin || 'light',
    hair_style: config.hair_style || 'bangs',
    hair_color: config.hair_color || 'brown',
    eyes: config.eyes || 'round',
    outfit: config.outfit || 'tshirt',
    outfit_color: config.outfit_color || 'mint',
    accessory: config.accessory || 'none',
    pet: config.pet || 'none',
  };
}

/* ═══════════════════════════════════════════
   FIXED BASE — bust portrait
   head center (48, 48)  · neck · shoulders
   hair pivot  (48, 22)  · hat  (48, 14)
   ═══════════════════════════════════════════ */

function gShadow() {
  return `<g id="shadow">
    <ellipse cx="50" cy="104" rx="28" ry="4.5" fill="rgba(60,40,30,0.12)"/>
  </g>`;
}

/** Soft shoulders / bust — outfit color applied here */
function gOutfit(outfit, cloth) {
  const light = shade(cloth, 22);
  const dark = shade(cloth, -18);
  const white = '#FFF6EE';

  // base bust shape (shared)
  const bust = `
    <ellipse cx="50" cy="98" rx="38" ry="22" fill="${cloth}"/>
    <ellipse cx="50" cy="92" rx="34" ry="16" fill="${light}" opacity="0.35"/>`;

  if (outfit === 'dress') {
    return `<g id="outfit_slot" data-outfit="dress">
      ${bust}
      <ellipse cx="50" cy="88" rx="18" ry="6" fill="${white}" opacity="0.9"/>
      <circle cx="50" cy="86" r="2.2" fill="${dark}"/>
    </g>`;
  }
  if (outfit === 'plaid') {
    return `<g id="outfit_slot" data-outfit="plaid">
      ${bust}
      <rect x="48" y="82" width="4" height="20" rx="1" fill="${dark}" opacity="0.45"/>
      <ellipse cx="50" cy="86" rx="14" ry="5" fill="${white}" opacity="0.85"/>
      <circle cx="50" cy="90" r="1.8" fill="#E8C86A"/>
    </g>`;
  }
  if (outfit === 'overalls') {
    return `<g id="outfit_slot" data-outfit="overalls">
      <ellipse cx="50" cy="98" rx="38" ry="22" fill="${white}"/>
      <ellipse cx="50" cy="100" rx="34" ry="18" fill="${cloth}"/>
      <rect x="34" y="78" width="7" height="18" rx="3" fill="${cloth}"/>
      <rect x="59" y="78" width="7" height="18" rx="3" fill="${cloth}"/>
      <circle cx="37.5" cy="88" r="2" fill="#E8C86A"/>
      <circle cx="62.5" cy="88" r="2" fill="#E8C86A"/>
    </g>`;
  }
  if (outfit === 'hoodie') {
    return `<g id="outfit_slot" data-outfit="hoodie">
      ${bust}
      <ellipse cx="50" cy="82" rx="22" ry="10" fill="${dark}" opacity="0.55"/>
      <ellipse cx="50" cy="84" rx="14" ry="6" fill="${cloth}"/>
    </g>`;
  }
  // tshirt
  return `<g id="outfit_slot" data-outfit="tshirt">
    ${bust}
    <ellipse cx="50" cy="86" rx="12" ry="5" fill="${white}" opacity="0.7"/>
  </g>`;
}

function gNeckHead(skin) {
  const shadow = shade(skin, -22);
  const mid = shade(skin, -8);
  return `<g id="head">
    <!-- neck -->
    <rect x="42" y="72" width="16" height="16" rx="6" fill="${skin}"/>
    <rect x="44" y="74" width="6" height="12" rx="3" fill="${mid}" opacity="0.35"/>
    <!-- ears -->
    <ellipse cx="22" cy="52" rx="6" ry="8" fill="${skin}"/>
    <ellipse cx="22" cy="52" rx="3.5" ry="5" fill="${shade(skin, -12)}" opacity="0.35"/>
    <ellipse cx="78" cy="52" rx="6" ry="8" fill="${skin}"/>
    <ellipse cx="78" cy="52" rx="3.5" ry="5" fill="${shade(skin, -12)}" opacity="0.35"/>
    <!-- face oval (slightly tilted look via soft shadow) -->
    <ellipse cx="50" cy="50" rx="30" ry="32" fill="${skin}"/>
    <!-- soft face shade (right side) — flat-illustration look -->
    <ellipse cx="62" cy="52" rx="16" ry="26" fill="${shadow}" opacity="0.14"/>
    <!-- cheek warmth -->
    <ellipse cx="50" cy="58" rx="22" ry="14" fill="${shade(skin, 18)}" opacity="0.12"/>
  </g>`;
}

function gFace(eyes, skin) {
  const eyeColor = '#5C2E3A';
  const blush = '#F2A8A0';
  let eyeMarkup = '';

  if (eyes === 'smile') {
    // closed happy — thin arcs as rounded rects
    eyeMarkup = `
      <rect x="34" y="48" width="10" height="3.2" rx="1.6" fill="${eyeColor}"/>
      <rect x="56" y="48" width="10" height="3.2" rx="1.6" fill="${eyeColor}"/>`;
  } else if (eyes === 'sparkle') {
    eyeMarkup = `
      <ellipse cx="39" cy="48" rx="4.2" ry="5" fill="${eyeColor}"/>
      <ellipse cx="61" cy="48" rx="4.2" ry="5" fill="${eyeColor}"/>
      <circle cx="40.5" cy="46.5" r="1.5" fill="#FFFDF8"/>
      <circle cx="62.5" cy="46.5" r="1.5" fill="#FFFDF8"/>
      <circle cx="37.5" cy="50" r="0.8" fill="#FFFDF8" opacity="0.8"/>
      <circle cx="59.5" cy="50" r="0.8" fill="#FFFDF8" opacity="0.8"/>`;
  } else if (eyes === 'soft') {
    eyeMarkup = `
      <ellipse cx="39" cy="48" rx="3.6" ry="4.4" fill="${eyeColor}"/>
      <ellipse cx="61" cy="48" rx="3.6" ry="4.4" fill="${eyeColor}"/>
      <circle cx="40.2" cy="46.8" r="1.1" fill="#FFFDF8" opacity="0.9"/>
      <circle cx="62.2" cy="46.8" r="1.1" fill="#FFFDF8" opacity="0.9"/>`;
  } else {
    // round — simple solid dots like the ref
    eyeMarkup = `
      <circle cx="39" cy="48" r="3.8" fill="${eyeColor}"/>
      <circle cx="61" cy="48" r="3.8" fill="${eyeColor}"/>
      <circle cx="40.2" cy="46.8" r="1.15" fill="#FFFDF8" opacity="0.85"/>
      <circle cx="62.2" cy="46.8" r="1.15" fill="#FFFDF8" opacity="0.85"/>`;
  }

  // simple nose (two soft dashes) + curved smile via stacked ellipses / rects
  return `<g id="face">
    ${eyeMarkup}
    <!-- soft blush -->
    <ellipse cx="31" cy="58" rx="7" ry="4.5" fill="${blush}" opacity="0.45"/>
    <ellipse cx="69" cy="58" rx="7" ry="4.5" fill="${blush}" opacity="0.45"/>
    <!-- nose -->
    <ellipse cx="50" cy="56" rx="2.2" ry="3.2" fill="${shade(skin, -28)}" opacity="0.28"/>
    <ellipse cx="48.5" cy="57" rx="1.2" ry="1.8" fill="${shade(skin, -35)}" opacity="0.2"/>
    <!-- gentle smile (arc approximated with thick rounded stroke via path — single simple curve) -->
    <path d="M40 64 Q50 72 60 64" fill="none" stroke="${shade(skin, -45)}" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
}

/* ── HAIR ── layered ellipses, soft like the reference sheet ── */

function gHairBack(style, hair) {
  const light = shade(hair, 18);
  const dark = shade(hair, -16);

  if (style === 'long' || style === 'bob') {
    // long wavy sides behind shoulders
    return `<g id="hair_back" data-style="${style}">
      <ellipse cx="22" cy="62" rx="14" ry="28" fill="${hair}"/>
      <ellipse cx="78" cy="62" rx="14" ry="28" fill="${hair}"/>
      <ellipse cx="18" cy="78" rx="12" ry="16" fill="${dark}"/>
      <ellipse cx="82" cy="78" rx="12" ry="16" fill="${dark}"/>
      <ellipse cx="28" cy="88" rx="14" ry="12" fill="${hair}"/>
      <ellipse cx="72" cy="88" rx="14" ry="12" fill="${hair}"/>
      <ellipse cx="50" cy="92" rx="30" ry="10" fill="${hair}"/>
    </g>`;
  }
  if (style === 'pigtails') {
    return `<g id="hair_back" data-style="pigtails">
      <ellipse cx="14" cy="58" rx="10" ry="16" fill="${hair}"/>
      <ellipse cx="86" cy="58" rx="10" ry="16" fill="${hair}"/>
      <circle cx="14" cy="72" r="8" fill="${hair}"/>
      <circle cx="86" cy="72" r="8" fill="${hair}"/>
      <circle cx="14" cy="72" r="3.5" fill="#F4A7B9"/>
      <circle cx="86" cy="72" r="3.5" fill="#F4A7B9"/>
    </g>`;
  }
  if (style === 'ponytail') {
    return `<g id="hair_back" data-style="ponytail">
      <ellipse cx="80" cy="48" rx="12" ry="18" fill="${hair}"/>
      <ellipse cx="84" cy="66" rx="10" ry="14" fill="${dark}"/>
      <circle cx="76" cy="38" r="5" fill="${light}"/>
    </g>`;
  }
  if (style === 'curly') {
    return `<g id="hair_back" data-style="curly">
      <circle cx="20" cy="40" r="12" fill="${hair}"/>
      <circle cx="80" cy="40" r="12" fill="${hair}"/>
      <circle cx="16" cy="56" r="11" fill="${hair}"/>
      <circle cx="84" cy="56" r="11" fill="${hair}"/>
      <circle cx="22" cy="70" r="10" fill="${dark}"/>
      <circle cx="78" cy="70" r="10" fill="${dark}"/>
    </g>`;
  }
  // short / bangs — light back volume
  return `<g id="hair_back" data-style="${style}">
    <ellipse cx="24" cy="42" rx="10" ry="14" fill="${hair}"/>
    <ellipse cx="76" cy="42" rx="10" ry="14" fill="${hair}"/>
  </g>`;
}

function gHairFront(style, hair) {
  const light = shade(hair, 20);
  const dark = shade(hair, -14);

  if (style === 'short') {
    // cowlick / side-sweep like bottom-middle ref
    return `<g id="hair_front" data-style="short">
      <ellipse cx="50" cy="28" rx="30" ry="20" fill="${hair}"/>
      <ellipse cx="38" cy="22" rx="16" ry="12" fill="${hair}"/>
      <ellipse cx="58" cy="16" rx="14" ry="12" fill="${light}"/>
      <ellipse cx="66" cy="22" rx="12" ry="10" fill="${hair}"/>
      <!-- fringe -->
      <ellipse cx="36" cy="36" rx="10" ry="8" fill="${dark}"/>
      <ellipse cx="50" cy="38" rx="12" ry="7" fill="${hair}"/>
      <ellipse cx="64" cy="36" rx="9" ry="7" fill="${dark}"/>
    </g>`;
  }
  if (style === 'bangs') {
    // neat side-part short (top-left ref)
    return `<g id="hair_front" data-style="bangs">
      <ellipse cx="50" cy="26" rx="32" ry="22" fill="${hair}"/>
      <ellipse cx="36" cy="20" rx="16" ry="14" fill="${light}"/>
      <ellipse cx="62" cy="18" rx="14" ry="12" fill="${hair}"/>
      <ellipse cx="70" cy="28" rx="10" ry="12" fill="${dark}"/>
      <!-- side-swept bangs -->
      <ellipse cx="40" cy="34" rx="14" ry="10" fill="${dark}"/>
      <ellipse cx="54" cy="36" rx="12" ry="8" fill="${hair}"/>
      <ellipse cx="30" cy="38" rx="8" ry="7" fill="${hair}"/>
    </g>`;
  }
  if (style === 'bob') {
    return `<g id="hair_front" data-style="bob">
      <ellipse cx="50" cy="28" rx="32" ry="20" fill="${hair}"/>
      <ellipse cx="50" cy="22" rx="26" ry="14" fill="${light}" opacity="0.5"/>
      <ellipse cx="34" cy="36" rx="12" ry="10" fill="${dark}"/>
      <ellipse cx="50" cy="38" rx="14" ry="9" fill="${hair}"/>
      <ellipse cx="66" cy="36" rx="12" ry="10" fill="${dark}"/>
    </g>`;
  }
  if (style === 'long') {
    // long wavy like top-middle ref
    return `<g id="hair_front" data-style="long">
      <ellipse cx="50" cy="26" rx="32" ry="20" fill="${hair}"/>
      <ellipse cx="34" cy="20" rx="14" ry="12" fill="${light}"/>
      <ellipse cx="64" cy="18" rx="14" ry="12" fill="${hair}"/>
      <ellipse cx="72" cy="30" rx="12" ry="14" fill="${dark}"/>
      <ellipse cx="28" cy="32" rx="12" ry="14" fill="${dark}"/>
      <!-- soft waves over forehead -->
      <ellipse cx="38" cy="36" rx="11" ry="9" fill="${hair}"/>
      <ellipse cx="52" cy="38" rx="10" ry="8" fill="${light}"/>
      <ellipse cx="64" cy="36" rx="10" ry="9" fill="${hair}"/>
    </g>`;
  }
  if (style === 'pigtails') {
    return `<g id="hair_front" data-style="pigtails">
      <ellipse cx="50" cy="26" rx="30" ry="18" fill="${hair}"/>
      <ellipse cx="50" cy="20" rx="22" ry="12" fill="${light}" opacity="0.45"/>
      <ellipse cx="36" cy="34" rx="10" ry="8" fill="${dark}"/>
      <ellipse cx="50" cy="36" rx="10" ry="7" fill="${hair}"/>
      <ellipse cx="64" cy="34" rx="10" ry="8" fill="${dark}"/>
    </g>`;
  }
  if (style === 'ponytail') {
    return `<g id="hair_front" data-style="ponytail">
      <ellipse cx="50" cy="26" rx="30" ry="18" fill="${hair}"/>
      <ellipse cx="40" cy="22" rx="14" ry="12" fill="${light}"/>
      <ellipse cx="58" cy="20" rx="12" ry="10" fill="${hair}"/>
      <ellipse cx="38" cy="36" rx="11" ry="8" fill="${dark}"/>
      <ellipse cx="52" cy="37" rx="10" ry="7" fill="${hair}"/>
      <ellipse cx="64" cy="35" rx="9" ry="7" fill="${dark}"/>
    </g>`;
  }
  // curly — big soft puffs (blue/black curly refs)
  return `<g id="hair_front" data-style="curly">
    <circle cx="32" cy="22" r="14" fill="${hair}"/>
    <circle cx="50" cy="16" r="16" fill="${hair}"/>
    <circle cx="68" cy="22" r="14" fill="${hair}"/>
    <circle cx="26" cy="36" r="12" fill="${hair}"/>
    <circle cx="74" cy="36" r="12" fill="${hair}"/>
    <circle cx="40" cy="28" r="11" fill="${light}" opacity="0.35"/>
    <circle cx="60" cy="28" r="11" fill="${light}" opacity="0.25"/>
    <circle cx="36" cy="38" r="9" fill="${dark}"/>
    <circle cx="50" cy="40" r="8" fill="${hair}"/>
    <circle cx="64" cy="38" r="9" fill="${dark}"/>
  </g>`;
}

function gAccessory(type, cloth) {
  const c = cloth || '#C4A06A';
  const dark = shade(c, -18);

  if (type === 'hat') {
    return `<g id="accessory_slot" data-acc="hat">
      <ellipse cx="50" cy="22" rx="36" ry="7" fill="#E8C86A"/>
      <ellipse cx="50" cy="14" rx="22" ry="12" fill="#E8C86A"/>
      <ellipse cx="50" cy="10" rx="16" ry="6" fill="${shade('#E8C86A', 22)}"/>
      <circle cx="68" cy="16" r="4" fill="#FFF8F0"/>
      <circle cx="68" cy="16" r="1.8" fill="#F5D76E"/>
    </g>`;
  }
  if (type === 'beret') {
    return `<g id="accessory_slot" data-acc="beret">
      <ellipse cx="50" cy="18" rx="26" ry="12" fill="${c}"/>
      <ellipse cx="48" cy="14" rx="18" ry="8" fill="${shade(c, 18)}"/>
      <rect x="64" y="12" width="7" height="4" rx="2" fill="${dark}"/>
    </g>`;
  }
  if (type === 'beanie') {
    return `<g id="accessory_slot" data-acc="beanie">
      <rect x="26" y="8" width="48" height="20" rx="12" fill="${c}"/>
      <ellipse cx="50" cy="10" rx="20" ry="7" fill="${shade(c, 16)}"/>
      <rect x="26" y="24" width="48" height="5" rx="2.5" fill="${dark}"/>
      <circle cx="50" cy="6" r="5" fill="#FFF8F0"/>
    </g>`;
  }
  if (type === 'cap') {
    return `<g id="accessory_slot" data-acc="cap">
      <ellipse cx="50" cy="20" rx="26" ry="10" fill="${c}"/>
      <rect x="28" y="10" width="44" height="14" rx="8" fill="${c}"/>
      <rect x="58" y="20" width="24" height="7" rx="3.5" fill="${dark}"/>
    </g>`;
  }
  if (type === 'glasses') {
    return `<g id="accessory_slot" data-acc="glasses">
      <rect x="28" y="44" width="18" height="12" rx="5" fill="none" stroke="#5C4030" stroke-width="2"/>
      <rect x="54" y="44" width="18" height="12" rx="5" fill="none" stroke="#5C4030" stroke-width="2"/>
      <rect x="46" y="48" width="8" height="2.5" rx="1.2" fill="#5C4030"/>
    </g>`;
  }
  if (type === 'bow') {
    return `<g id="accessory_slot" data-acc="bow">
      <ellipse cx="40" cy="16" rx="9" ry="6" fill="#F4A7B9"/>
      <ellipse cx="60" cy="16" rx="9" ry="6" fill="#F4A7B9"/>
      <circle cx="50" cy="16" r="4" fill="#E88A9A"/>
    </g>`;
  }
  if (type === 'flower') {
    return `<g id="accessory_slot" data-acc="flower">
      <circle cx="66" cy="18" r="5" fill="#F4A7B9"/>
      <circle cx="72" cy="18" r="5" fill="#F4A7B9"/>
      <circle cx="69" cy="14" r="5" fill="#F4A7B9"/>
      <circle cx="69" cy="22" r="5" fill="#F4A7B9"/>
      <circle cx="69" cy="18" r="3" fill="#F5D76E"/>
    </g>`;
  }
  return `<g id="accessory_slot" data-acc="none"></g>`;
}

function gPet(type) {
  if (type === 'cat') {
    return `<g id="pet_slot" data-pet="cat">
      <ellipse cx="86" cy="96" rx="9" ry="7" fill="#E8C4A0"/>
      <circle cx="86" cy="90" r="6.5" fill="#E8C4A0"/>
      <ellipse cx="82" cy="84" rx="2.2" ry="3.5" fill="#E8C4A0"/>
      <ellipse cx="90" cy="84" rx="2.2" ry="3.5" fill="#E8C4A0"/>
      <circle cx="84" cy="90" r="1" fill="#3D2E22"/>
      <circle cx="89" cy="90" r="1" fill="#3D2E22"/>
    </g>`;
  }
  if (type === 'dog') {
    return `<g id="pet_slot" data-pet="dog">
      <ellipse cx="86" cy="97" rx="10" ry="6.5" fill="#E8C86A"/>
      <circle cx="86" cy="91" r="6.5" fill="#E8C86A"/>
      <ellipse cx="79" cy="92" rx="3.5" ry="2.5" fill="#D4A050"/>
      <ellipse cx="93" cy="92" rx="3.5" ry="2.5" fill="#D4A050"/>
      <circle cx="84" cy="90" r="1" fill="#3D2E22"/>
      <circle cx="89" cy="90" r="1" fill="#3D2E22"/>
    </g>`;
  }
  if (type === 'bunny') {
    return `<g id="pet_slot" data-pet="bunny">
      <ellipse cx="86" cy="98" rx="8" ry="6" fill="#FFF5F0"/>
      <circle cx="86" cy="92" r="6" fill="#FFF5F0"/>
      <rect x="81" y="78" width="4" height="12" rx="2" fill="#FFF5F0"/>
      <rect x="87" y="78" width="4" height="12" rx="2" fill="#FFF5F0"/>
      <circle cx="84" cy="92" r="0.9" fill="#3D2E22"/>
      <circle cx="89" cy="92" r="0.9" fill="#3D2E22"/>
    </g>`;
  }
  return `<g id="pet_slot" data-pet="none"></g>`;
}

/* ═══════════════════════════════════════════
   COMPOSE
   ═══════════════════════════════════════════ */

export function buildAvatarSvg(config = {}, opts = {}) {
  const size = opts.size || 160;
  const showShadow = opts.showShadow !== false;
  const cfg = normalizeConfig(config);

  const skin = colorOf('skin', cfg.skin, '#F5C9A8');
  const hair = colorOf('hair_color', cfg.hair_color, '#8B5E3C');
  const cloth = colorOf('outfit_color', cfg.outfit_color, '#A8C97A');

  const h = Math.round(size * (VB_H / VB_W));

  return `<svg class="avatar-svg avatar-geo avatar-flat-illust" data-avatar-v="${AVATAR_VERSION}"
    viewBox="0 0 ${VB_W} ${VB_H}" width="${size}" height="${h}"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${showShadow ? gShadow() : ''}
    ${gPet(cfg.pet)}
    ${gOutfit(cfg.outfit, cloth)}
    ${gHairBack(cfg.hair_style, hair)}
    ${gNeckHead(skin)}
    ${gFace(cfg.eyes, skin)}
    ${gHairFront(cfg.hair_style, hair)}
    ${gAccessory(cfg.accessory, cloth)}
  </svg>`;
}

export function renderAvatar(container, config = {}, opts = {}) {
  if (!container) return;
  container.innerHTML = buildAvatarSvg(config, opts);
}

/** Mini preview config for a single option (other slots from current). */
function previewConfig(current, key, value) {
  const base = { ...current, [key]: value };
  // color-only previews stay simple; style previews use full face
  return base;
}

function emptySlotThumb(label) {
  return `<svg class="picker-thumb-svg" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
    <rect x="4" y="4" width="40" height="40" rx="12" fill="#F5F0E6" stroke="#C4A06A" stroke-width="2" stroke-dasharray="4 3"/>
    <line x1="14" y1="14" x2="34" y2="34" stroke="#C4A06A" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="34" y1="14" x2="14" y2="34" stroke="#C4A06A" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}

/**
 * Visual picker: every option is a picture (mini avatar / color face), not text chips.
 */
export function createAvatarPicker(container, config, onChange) {
  const groups = [
    { key: 'skin', label: 'Da' },
    { key: 'hair_style', label: 'Kiểu tóc' },
    { key: 'hair_color', label: 'Màu tóc' },
    { key: 'eyes', label: 'Mắt' },
    { key: 'outfit', label: 'Trang phục' },
    { key: 'outfit_color', label: 'Màu áo' },
    { key: 'accessory', label: 'Mũ / phụ kiện' },
    { key: 'pet', label: 'Thú cưng' },
  ];

  const current = normalizeConfig(config);

  function thumbHtml(key, opt) {
    const active = current[key] === opt.id ? 'active' : '';
    const title = opt.label || opt.id;

    // "none" → empty dashed box
    if (opt.id === 'none') {
      return `<button type="button" class="picker-thumb ${active}" data-group="${key}" data-value="${opt.id}" title="${title}" aria-label="${title}">
        ${emptySlotThumb(title)}
      </button>`;
    }

    // Mini full avatar with this option applied
    const cfg = previewConfig(current, key, opt.id);
    // For color groups keep face readable: force a visible hair/outfit style
    if (key === 'hair_color' && cfg.hair_style === 'bangs') {
      /* keep */
    }
    const svg = buildAvatarSvg(cfg, { size: 56, showShadow: false });
    return `<button type="button" class="picker-thumb ${active}" data-group="${key}" data-value="${opt.id}" title="${title}" aria-label="${title}">
      <span class="picker-thumb-face">${svg}</span>
    </button>`;
  }

  function paint() {
    container.innerHTML = groups.map((g) => {
      const optsList = AVATAR_OPTIONS[g.key] || [];
      return `
      <div class="picker-group" data-group-wrap="${g.key}">
        <span class="picker-label">${g.label}</span>
        <div class="picker-options picker-options-visual">
          ${optsList.map((opt) => thumbHtml(g.key, opt)).join('')}
        </div>
      </div>`;
    }).join('') + `<p class="picker-note">Chạm vào ảnh để chọn · bấm Lưu look khi xong.</p>`;

    container.querySelectorAll('.picker-thumb[data-group][data-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.group;
        current[g] = btn.dataset.value;
        onChange({ ...current });
        // re-paint so previews update with new colors/styles
        paint();
      });
    });
  }

  paint();
  return current;
}

/** Presets matching the reference sheet vibe */
export const SAMPLE_PRESETS = {
  base: {
    skin: 'light',
    hair_style: 'bangs',
    hair_color: 'slate',
    eyes: 'round',
    outfit: 'tshirt',
    outfit_color: 'mint',
    accessory: 'none',
    pet: 'none',
  },
  variant_a: {
    skin: 'fair',
    hair_style: 'long',
    hair_color: 'coral',
    eyes: 'soft',
    outfit: 'dress',
    outfit_color: 'coral',
    accessory: 'none',
    pet: 'none',
  },
  variant_b: {
    skin: 'light',
    hair_style: 'short',
    hair_color: 'ginger',
    eyes: 'round',
    outfit: 'hoodie',
    outfit_color: 'sky',
    accessory: 'none',
    pet: 'none',
  },
  variant_c: {
    skin: 'medium',
    hair_style: 'curly',
    hair_color: 'blue',
    eyes: 'sparkle',
    outfit: 'tshirt',
    outfit_color: 'lavender',
    accessory: 'none',
    pet: 'cat',
  },
};
