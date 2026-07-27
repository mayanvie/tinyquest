/**
 * Simple flat scene backgrounds for avatar frames.
 * Each scene = a few cozy objects that form one mini setting
 * (room, library, park, playground, cafe). ViewBox 200×210.
 */

export const SCENES = [
  { id: 'none', label: 'Plain' },
  { id: 'room', label: 'Cozy room' },
  { id: 'library', label: 'Library' },
  { id: 'park', label: 'Park' },
  { id: 'playground', label: 'Playground' },
  { id: 'cafe', label: 'Cafe' },
];

const SCENE_SET = new Set(SCENES.map((s) => s.id));

export function normalizeScene(id) {
  if (!id || id === 'none') return 'none';
  return SCENE_SET.has(id) ? id : 'none';
}

/** Inner SVG markup only (no root <svg>) — viewBox 0 0 200 210 */
export function sceneMarkup(id) {
  const scene = normalizeScene(id);
  switch (scene) {
    case 'room':
      // wall · floor · window · curtains · desk · lamp · plant · sleepy cat
      return `
        <rect width="200" height="210" fill="#F7EFE4"/>
        <rect y="148" width="200" height="62" fill="#E6D4BC"/>
        <rect y="146" width="200" height="4" fill="#D4C0A4"/>
        <!-- window -->
        <rect x="18" y="28" width="58" height="48" rx="4" fill="#C5E6F4" stroke="#8A8098" stroke-width="2"/>
        <line x1="47" y1="28" x2="47" y2="76" stroke="#8A8098" stroke-width="1.5"/>
        <line x1="18" y1="52" x2="76" y2="52" stroke="#8A8098" stroke-width="1.5"/>
        <circle cx="64" cy="40" r="7" fill="#F5E6A0" opacity="0.75"/>
        <!-- curtains -->
        <path d="M18 28 Q28 48 18 76" fill="#E8A8C0" opacity="0.85"/>
        <path d="M76 28 Q66 48 76 76" fill="#E8A8C0" opacity="0.85"/>
        <!-- desk -->
        <rect x="112" y="122" width="70" height="12" rx="2" fill="#C4A882"/>
        <rect x="118" y="134" width="8" height="24" fill="#B89870"/>
        <rect x="168" y="134" width="8" height="24" fill="#B89870"/>
        <!-- lamp -->
        <rect x="124" y="104" width="4" height="18" fill="#A89070"/>
        <path d="M116 104 L136 104 L132 90 L120 90 Z" fill="#F5E6A0"/>
        <!-- plant pot -->
        <rect x="14" y="118" width="20" height="28" rx="2" fill="#D4B898"/>
        <ellipse cx="24" cy="106" rx="14" ry="16" fill="#6BBC78"/>
        <ellipse cx="24" cy="106" rx="8" ry="9" fill="#8FD48A"/>
        <!-- sleepy cat on desk -->
        <ellipse cx="156" cy="116" rx="12" ry="8" fill="#E8C4A0"/>
        <circle cx="168" cy="110" r="7" fill="#E8C4A0"/>
        <ellipse cx="164" cy="104" rx="2.5" ry="4" fill="#E8C4A0"/>
        <ellipse cx="172" cy="104" rx="2.5" ry="4" fill="#E8C4A0"/>
        <circle cx="166" cy="109" r="1" fill="#5A5070"/>
        <circle cx="171" cy="109" r="1" fill="#5A5070"/>
        <path d="M174 112 Q178 114 174 116" fill="none" stroke="#C4A080" stroke-width="1.2"/>
        <!-- picture frame -->
        <rect x="100" y="36" width="28" height="24" rx="2" fill="#FFF8F0" stroke="#B89870" stroke-width="2"/>
        <circle cx="114" cy="46" r="5" fill="#F5D76E"/>
        <ellipse cx="114" cy="54" rx="8" ry="4" fill="#7EC87A"/>`;

    case 'library':
      // tall shelves · colorful books · ladder · small stool · rug
      return `
        <rect width="200" height="210" fill="#F0E8D8"/>
        <rect y="158" width="200" height="52" fill="#D4C4A8"/>
        <ellipse cx="100" cy="190" rx="55" ry="12" fill="#E8A898" opacity="0.55"/>
        <!-- big bookshelf -->
        <rect x="6" y="20" width="188" height="130" rx="4" fill="#C4A882" stroke="#8A7060" stroke-width="2"/>
        <rect x="10" y="24" width="180" height="6" fill="#B89870"/>
        <rect x="10" y="62" width="180" height="6" fill="#B89870"/>
        <rect x="10" y="100" width="180" height="6" fill="#B89870"/>
        <rect x="10" y="138" width="180" height="6" fill="#B89870"/>
        ${shelfBooks(14, 32)}
        ${shelfBooks(14, 70)}
        ${shelfBooks(14, 108)}
        <!-- ladder -->
        <rect x="166" y="36" width="8" height="118" rx="2" fill="#A89070"/>
        <rect x="158" y="52" width="24" height="4" rx="1" fill="#A89070"/>
        <rect x="158" y="88" width="24" height="4" rx="1" fill="#A89070"/>
        <rect x="158" y="124" width="24" height="4" rx="1" fill="#A89070"/>
        <!-- stool -->
        <ellipse cx="40" cy="168" rx="16" ry="5" fill="#B89870"/>
        <rect x="28" y="168" width="6" height="18" fill="#A89070"/>
        <rect x="46" y="168" width="6" height="18" fill="#A89070"/>
        <!-- open book on floor -->
        <path d="M150 172 L170 168 L188 172 L170 178 Z" fill="#FFF8F0" stroke="#8A8098" stroke-width="1"/>
        <line x1="170" y1="168" x2="170" y2="178" stroke="#C8B8A0" stroke-width="1"/>`;

    case 'park':
      // sky · sun · cloud · tree · grass · flowers · bench
      return `
        <rect width="200" height="210" fill="#B8DCE8"/>
        <!-- cloud -->
        <ellipse cx="48" cy="40" rx="18" ry="10" fill="#FFF8F0" opacity="0.9"/>
        <ellipse cx="62" cy="38" rx="14" ry="9" fill="#FFF8F0" opacity="0.9"/>
        <ellipse cx="36" cy="42" rx="10" ry="7" fill="#FFF8F0" opacity="0.9"/>
        <!-- sun -->
        <circle cx="168" cy="36" r="18" fill="#F5E6A0"/>
        <circle cx="168" cy="36" r="12" fill="#FFE88A"/>
        <!-- grass hills -->
        <ellipse cx="100" cy="200" rx="130" ry="58" fill="#8FCF9A"/>
        <ellipse cx="30" cy="178" rx="55" ry="30" fill="#7EC08A"/>
        <ellipse cx="170" cy="185" rx="45" ry="26" fill="#7EC08A"/>
        <!-- tree -->
        <rect x="46" y="118" width="14" height="52" rx="3" fill="#A07850"/>
        <circle cx="40" cy="106" r="22" fill="#5AAD6A"/>
        <circle cx="66" cy="110" r="18" fill="#6BBC78"/>
        <circle cx="52" cy="92" r="17" fill="#6BBC78"/>
        <!-- bench -->
        <rect x="118" y="148" width="58" height="8" rx="2" fill="#C4A882"/>
        <rect x="122" y="156" width="6" height="16" fill="#B89870"/>
        <rect x="166" y="156" width="6" height="16" fill="#B89870"/>
        <rect x="118" y="142" width="58" height="5" rx="1" fill="#D4B898"/>
        <!-- flowers -->
        <circle cx="28" cy="168" r="4" fill="#F4A7B9"/>
        <circle cx="28" cy="168" r="1.5" fill="#F5E6A0"/>
        <circle cx="90" cy="175" r="3.5" fill="#A890D4"/>
        <circle cx="90" cy="175" r="1.2" fill="#F5E6A0"/>
        <circle cx="150" cy="178" r="4" fill="#F08070"/>
        <circle cx="150" cy="178" r="1.5" fill="#F5E6A0"/>
        <circle cx="175" cy="165" r="3" fill="#F5D76E"/>`;

    case 'playground':
      // sky · sand · slide · swing · ball · cone
      return `
        <rect width="200" height="118" fill="#A8D4E8"/>
        <rect y="118" width="200" height="92" fill="#E8D4A0"/>
        <ellipse cx="100" cy="200" rx="115" ry="42" fill="#D8C090"/>
        <!-- cloud -->
        <ellipse cx="40" cy="32" rx="16" ry="9" fill="#FFF8F0" opacity="0.85"/>
        <ellipse cx="52" cy="30" rx="12" ry="8" fill="#FFF8F0" opacity="0.85"/>
        <!-- sun -->
        <circle cx="170" cy="28" r="14" fill="#F5E6A0"/>
        <!-- slide -->
        <rect x="128" y="88" width="11" height="72" rx="2" fill="#8A8098"/>
        <rect x="158" y="88" width="11" height="72" rx="2" fill="#8A8098"/>
        <path d="M38 98 L38 150 L139 150 L139 98 Z" fill="#7B6AAB"/>
        <path d="M38 98 Q90 38 139 98" fill="#A890D4"/>
        <rect x="32" y="148" width="113" height="10" rx="3" fill="#6A5A98"/>
        <!-- swing (simple) -->
        <rect x="14" y="70" width="6" height="80" rx="1" fill="#8A8098"/>
        <rect x="48" y="70" width="6" height="80" rx="1" fill="#8A8098"/>
        <rect x="14" y="70" width="40" height="5" rx="1" fill="#8A8098"/>
        <line x1="24" y1="75" x2="24" y2="118" stroke="#C4A882" stroke-width="2"/>
        <line x1="40" y1="75" x2="40" y2="118" stroke="#C4A882" stroke-width="2"/>
        <rect x="20" y="116" width="24" height="8" rx="2" fill="#F08070"/>
        <!-- ball -->
        <circle cx="100" cy="168" r="13" fill="#F08070"/>
        <ellipse cx="95" cy="163" rx="4" ry="3" fill="#FFF8F0" opacity="0.45"/>
        <path d="M88 168 Q100 158 112 168" fill="none" stroke="#FFF8F0" stroke-width="1.2" opacity="0.5"/>
        <!-- traffic cone toy -->
        <path d="M172 170 L180 140 L188 170 Z" fill="#F08070"/>
        <rect x="170" y="168" width="20" height="6" rx="1" fill="#F5E6A0"/>`;

    case 'cafe':
      // warm wall · window · counter · cups · plant · menu · lights
      return `
        <rect width="200" height="210" fill="#F8E8D8"/>
        <rect y="152" width="200" height="58" fill="#E0C8B0"/>
        <rect y="150" width="200" height="4" fill="#D4B898"/>
        <!-- window with steam-ish curve -->
        <rect x="16" y="28" width="56" height="46" rx="3" fill="#C8E4F0" stroke="#8A8098" stroke-width="1.8"/>
        <line x1="44" y1="28" x2="44" y2="74" stroke="#8A8098" stroke-width="1.2"/>
        <line x1="16" y1="51" x2="72" y2="51" stroke="#8A8098" stroke-width="1.2"/>
        <path d="M24 66 Q44 52 64 66" fill="none" stroke="#8A8098" stroke-width="1" opacity="0.5"/>
        <!-- hanging lights -->
        <line x1="100" y1="20" x2="100" y2="38" stroke="#A89070" stroke-width="1.5"/>
        <circle cx="100" cy="44" r="7" fill="#F5E6A0"/>
        <line x1="130" y1="20" x2="130" y2="38" stroke="#A89070" stroke-width="1.5"/>
        <circle cx="130" cy="44" r="7" fill="#F5E6A0"/>
        <line x1="160" y1="20" x2="160" y2="38" stroke="#A89070" stroke-width="1.5"/>
        <circle cx="160" cy="44" r="7" fill="#F5E6A0"/>
        <!-- menu board -->
        <rect x="96" y="58" width="40" height="36" rx="3" fill="#5A4A40" stroke="#3A3028" stroke-width="1.5"/>
        <line x1="102" y1="68" x2="130" y2="68" stroke="#F5E6A0" stroke-width="1.5"/>
        <line x1="102" y1="76" x2="126" y2="76" stroke="#F5E6A0" stroke-width="1.2"/>
        <line x1="102" y1="84" x2="128" y2="84" stroke="#F5E6A0" stroke-width="1.2"/>
        <!-- counter -->
        <rect x="8" y="128" width="184" height="28" rx="4" fill="#C4A882"/>
        <rect x="8" y="148" width="184" height="8" fill="#B89870"/>
        <!-- coffee machine -->
        <rect x="18" y="100" width="36" height="28" rx="3" fill="#8A7060"/>
        <ellipse cx="36" cy="100" rx="14" ry="5" fill="#6A5040"/>
        <rect x="28" y="112" width="10" height="8" rx="1" fill="#5A4030"/>
        <!-- cups -->
        <rect x="78" y="114" width="14" height="14" rx="2" fill="#FFF8F0" stroke="#8A8098" stroke-width="1.2"/>
        <ellipse cx="85" cy="114" rx="7" ry="3" fill="#FFF8F0" stroke="#8A8098" stroke-width="1"/>
        <path d="M92 120 Q98 120 98 126 Q98 130 92 130" fill="none" stroke="#8A8098" stroke-width="1.2"/>
        <rect x="104" y="116" width="12" height="12" rx="2" fill="#F5E6A0" stroke="#8A8098" stroke-width="1.2"/>
        <ellipse cx="110" cy="116" rx="6" ry="2.5" fill="#F5E6A0"/>
        <!-- plant -->
        <rect x="162" y="112" width="14" height="18" rx="2" fill="#C4A882"/>
        <circle cx="169" cy="100" r="14" fill="#7EC87A"/>
        <circle cx="162" cy="96" r="8" fill="#6BBC78"/>
        <circle cx="176" cy="98" r="7" fill="#8FD48A"/>
        <!-- pastry plate -->
        <ellipse cx="140" cy="124" rx="12" ry="5" fill="#FFF8F0"/>
        <ellipse cx="140" cy="121" rx="7" ry="4" fill="#E8A898"/>`;

    default:
      // plain soft beige (matches frame)
      return `<rect width="200" height="210" fill="#F5EFE4"/>`;
  }
}

function shelfBooks(x, y) {
  const colors = ['#E88AB0', '#5BAFE8', '#F5D76E', '#A890D4', '#6BCB8A', '#F08070', '#7B5CFF', '#E8C84A', '#5BAFE8', '#E88AB0'];
  let html = '';
  let cx = x;
  for (let i = 0; i < 10; i++) {
    const w = 12 + (i % 3) * 2;
    const h = 22 + (i % 4) * 2;
    html += `<rect x="${cx}" y="${y + (28 - h)}" width="${w}" height="${h}" rx="1" fill="${colors[i % colors.length]}"/>`;
    cx += w + 2;
  }
  return html;
}

export function scenePreviewSvg(id, size = 64) {
  return `<svg class="scene-thumb" viewBox="0 0 200 210" width="${size}" height="${Math.round(size * 1.05)}"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${sceneMarkup(id)}
  </svg>`;
}
