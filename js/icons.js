/**
 * Flat 2D icons — match homepage key-art style
 * Outline #5C4030, soft fills, no gradients/gloss
 */

const LINE = '#5C4030';
const SW = 2;

function svg(inner, size = 24) {
  return `<svg class="tq-icon" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true" fill="none">${inner}</svg>`;
}

/** Named icons used in teacher/student chrome */
export const ICONS = {
  attendance: (s) => svg(`
    <rect x="6" y="4" width="20" height="24" rx="3" fill="#FFF8E8" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M10 2.5 V6 M22 2.5 V6" stroke="${LINE}" stroke-width="${SW}" stroke-linecap="round"/>
    <path d="M10 12 H22 M10 17 H22 M10 22 H18" stroke="${LINE}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="22" cy="22" r="3.5" fill="#A8C97A" stroke="${LINE}" stroke-width="1.5"/>
  `, s),

  points: (s) => svg(`
    <path d="M16 4 L19 12 H27 L21 17 L23 26 L16 21 L9 26 L11 17 L5 12 H13 Z"
      fill="#F5D76E" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
  `, s),

  quest: (s) => svg(`
    <circle cx="16" cy="16" r="11" fill="#FCE8C8" stroke="${LINE}" stroke-width="${SW}"/>
    <circle cx="16" cy="16" r="6.5" fill="#FFF8E8" stroke="${LINE}" stroke-width="1.6"/>
    <circle cx="16" cy="16" r="2.2" fill="${LINE}"/>
    <path d="M16 5 V9 M16 23 V27 M5 16 H9 M23 16 H27" stroke="${LINE}" stroke-width="1.6" stroke-linecap="round"/>
  `, s),

  shop: (s) => svg(`
    <path d="M5 12 H27 L25 26 H7 Z" fill="#E8B4A0" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M4 12 H28 L26 8 H6 Z" fill="#C4A06A" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M12 16 V22 M20 16 V22" stroke="${LINE}" stroke-width="1.7" stroke-linecap="round"/>
  `, s),

  settings: (s) => svg(`
    <circle cx="16" cy="16" r="5" fill="#FFF8E8" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M16 3 V7 M16 25 V29 M3 16 H7 M25 16 H29
      M6.5 6.5 L9.5 9.5 M22.5 22.5 L25.5 25.5
      M25.5 6.5 L22.5 9.5 M9.5 22.5 L6.5 25.5"
      stroke="${LINE}" stroke-width="1.8" stroke-linecap="round"/>
  `, s),

  profile: (s) => svg(`
    <path d="M4 26 V22 C4 17 10 14 16 14 C22 14 28 17 28 22 V26"
      fill="#F0C9A0" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <circle cx="16" cy="10" r="6" fill="#F0C9A0" stroke="${LINE}" stroke-width="${SW}"/>
  `, s),

  history: (s) => svg(`
    <rect x="6" y="4" width="18" height="24" rx="2" fill="#FFF8E8" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M10 10 H20 M10 15 H20 M10 20 H16" stroke="${LINE}" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="24" cy="24" r="5" fill="#F5D76E" stroke="${LINE}" stroke-width="1.6"/>
    <path d="M24 21.5 V24 H26.2" stroke="${LINE}" stroke-width="1.4" stroke-linecap="round"/>
  `, s),

  logout: (s) => svg(`
    <path d="M6 6 H16 V26 H6" fill="#FCE8C8" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M14 16 H28 M23 11 L28 16 L23 21" stroke="${LINE}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/>
  `, s),

  school: (s) => svg(`
    <path d="M4 14 L16 6 L28 14 V26 H4 Z" fill="#F7E8C8" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <rect x="13" y="18" width="6" height="8" fill="#C4A06A" stroke="${LINE}" stroke-width="1.5"/>
    <rect x="7" y="15" width="5" height="5" fill="#F5D76E" stroke="${LINE}" stroke-width="1.3"/>
    <rect x="20" y="15" width="5" height="5" fill="#F5D76E" stroke="${LINE}" stroke-width="1.3"/>
  `, s),

  check: (s) => svg(`
    <circle cx="16" cy="16" r="11" fill="#A8C97A" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M10 16 L14 20 L22 11" stroke="${LINE}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  `, s),

  absent: (s) => svg(`
    <circle cx="16" cy="16" r="11" fill="#F0C4B0" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M11 11 L21 21 M21 11 L11 21" stroke="${LINE}" stroke-width="2.2" stroke-linecap="round"/>
  `, s),

  late: (s) => svg(`
    <circle cx="16" cy="16" r="11" fill="#F5D76E" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M16 10 V16 L20 19" stroke="${LINE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `, s),

  gift: (s) => svg(`
    <rect x="6" y="14" width="20" height="14" rx="2" fill="#E8B4A0" stroke="${LINE}" stroke-width="${SW}"/>
    <rect x="5" y="10" width="22" height="6" rx="1.5" fill="#C4A06A" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M16 10 V28 M11 10 C11 6 16 6 16 10 C16 6 21 6 21 10" stroke="${LINE}" stroke-width="1.7" fill="none"/>
  `, s),

  outfit: (s) => svg(`
    <path d="M10 10 L16 14 L22 10 L26 14 V26 H6 V14 Z" fill="#A8C97A" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M13 14 V20 M19 14 V20" stroke="${LINE}" stroke-width="1.5" stroke-linecap="round"/>
  `, s),

  accessory: (s) => svg(`
    <path d="M10 18 C10 12 16 10 16 16 C16 10 22 12 22 18 C22 24 16 28 16 28 C16 28 10 24 10 18 Z"
      fill="#E8A090" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
  `, s),

  pet: (s) => svg(`
    <ellipse cx="16" cy="18" rx="9" ry="8" fill="#E8C4A0" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M9 12 L12 6 L15 12 M17 12 L20 6 L23 12" fill="#E8C4A0" stroke="${LINE}" stroke-width="1.5"/>
    <circle cx="13" cy="17" r="1.3" fill="${LINE}"/><circle cx="19" cy="17" r="1.3" fill="${LINE}"/>
  `, s),

  tool: (s) => svg(`
    <rect x="14" y="4" width="4" height="14" rx="1" fill="#C4A06A" stroke="${LINE}" stroke-width="1.6"/>
    <path d="M8 20 H24 L22 28 H10 Z" fill="#8B6B4A" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
  `, s),

  star: (s) => ICONS.points(s),

  leaf: (s) => svg(`
    <path d="M16 6 C24 8 28 16 24 24 C16 28 8 24 8 16 C8 10 12 6 16 6 Z"
      fill="#A8C97A" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M16 10 Q18 16 14 24" stroke="${LINE}" stroke-width="1.5" fill="none"/>
  `, s),

  book: (s) => svg(`
    <path d="M6 6 H15 V26 H6 Z" fill="#A8C97A" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M17 6 H26 V26 H17 Z" fill="#FCE8C8" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M15 6 V26" stroke="${LINE}" stroke-width="1.5"/>
  `, s),

  glasses: (s) => svg(`
    <circle cx="11" cy="16" r="5.5" fill="#FFF8E8" stroke="${LINE}" stroke-width="${SW}"/>
    <circle cx="21" cy="16" r="5.5" fill="#FFF8E8" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M16.5 16 H15.5 M5.5 16 H3 M26.5 16 H29" stroke="${LINE}" stroke-width="1.6" stroke-linecap="round"/>
  `, s),

  hat: (s) => svg(`
    <ellipse cx="16" cy="20" rx="12" ry="4" fill="#E8B86A" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M8 20 C8 12 16 8 24 12 C24 16 22 20 16 20 Z" fill="#E8B86A" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
  `, s),

  dress: (s) => svg(`
    <path d="M12 8 L16 12 L20 8 L24 12 V14 L26 26 H6 L8 14 V12 Z"
      fill="#E8A090" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
  `, s),

  hoodie: (s) => svg(`
    <path d="M8 12 L12 8 L16 12 L20 8 L24 12 V26 H8 Z" fill="#D4C4E8" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <path d="M13 12 C14 16 18 16 19 12" fill="none" stroke="${LINE}" stroke-width="1.5"/>
  `, s),

  cat: (s) => svg(`
    <ellipse cx="16" cy="18" rx="9" ry="8" fill="#E8C4A0" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M9 12 L12 5 L15 12 M17 12 L20 5 L23 12" fill="#E8C4A0" stroke="${LINE}" stroke-width="1.5"/>
    <circle cx="13" cy="17" r="1.2" fill="${LINE}"/><circle cx="19" cy="17" r="1.2" fill="${LINE}"/>
  `, s),

  bunny: (s) => svg(`
    <ellipse cx="12" cy="8" rx="3" ry="8" fill="#FFF5F0" stroke="${LINE}" stroke-width="1.5"/>
    <ellipse cx="20" cy="8" rx="3" ry="8" fill="#FFF5F0" stroke="${LINE}" stroke-width="1.5"/>
    <ellipse cx="16" cy="20" rx="8" ry="7" fill="#FFF5F0" stroke="${LINE}" stroke-width="${SW}"/>
    <circle cx="13" cy="19" r="1.1" fill="${LINE}"/><circle cx="19" cy="19" r="1.1" fill="${LINE}"/>
  `, s),

  more: (s) => svg(`
    <circle cx="8" cy="16" r="2.5" fill="${LINE}"/>
    <circle cx="16" cy="16" r="2.5" fill="${LINE}"/>
    <circle cx="24" cy="16" r="2.5" fill="${LINE}"/>
  `, s),

  plus: (s) => svg(`
    <circle cx="16" cy="16" r="11" fill="#E8F2D4" stroke="${LINE}" stroke-width="${SW}"/>
    <path d="M16 10 V22 M10 16 H22" stroke="${LINE}" stroke-width="2.2" stroke-linecap="round"/>
  `, s),

  gear: (s) => ICONS.settings(s),
};

/** Map common emoji / keys → icon name */
const EMOJI_MAP = {
  '📋': 'attendance', '⭐': 'points', '🎯': 'quest', '🛍️': 'shop', '⚙️': 'settings',
  '🏠': 'profile', '📜': 'history', '🎁': 'gift', '👕': 'outfit', '👗': 'dress',
  '🎀': 'accessory', '🐾': 'pet', '🔧': 'tool', '🧢': 'hat', '👓': 'glasses',
  '🐱': 'cat', '🐰': 'bunny', '🍂': 'leaf', '🏫': 'school', '✓': 'check',
  '✗': 'absent', '⏰': 'late', '🌿': 'leaf',
  attendance: 'attendance', points: 'points', quest: 'quest', shop: 'shop',
  settings: 'settings', profile: 'profile', history: 'history',
  outfit: 'outfit', accessory: 'accessory', pet: 'pet', tool: 'tool',
  gift: 'gift', star: 'star', book: 'book',
};

const ICON_BG = ['icon-bg-mint', 'icon-bg-peach', 'icon-bg-lemon'];

export function icon(nameOrEmoji, size = 22) {
  const key = EMOJI_MAP[nameOrEmoji] || nameOrEmoji;
  const fn = ICONS[key];
  if (fn) return fn(size);
  // fallback: gift
  return ICONS.gift(size);
}

/** Badge tile for shop / lists */
export function iconBadge(nameOrEmoji, variant = 0, size = 28) {
  const bg = ICON_BG[variant % ICON_BG.length];
  return `<span class="flat-item-icon ${bg}" aria-hidden="true">${icon(nameOrEmoji, size)}</span>`;
}

/** Legacy name used by teacher/student */
export function flatItemIcon(emoji, variant = 0) {
  return iconBadge(emoji || 'gift', variant, 28);
}
