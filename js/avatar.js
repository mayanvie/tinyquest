import { AVATAR_OPTIONS } from './config.js';

function colorOf(group, id) {
  const opt = AVATAR_OPTIONS[group]?.find((o) => o.id === id);
  return opt?.color || '#F5C9A8';
}

function hairPath(style) {
  const paths = {
    short: 'M52 38 C52 22 68 14 80 14 C92 14 108 22 108 38 C108 48 104 54 98 56 L62 56 C56 54 52 48 52 38 Z',
    long: 'M48 40 C48 18 64 10 80 10 C96 10 112 18 112 40 L112 72 C112 78 106 82 100 82 L60 82 C54 82 48 78 48 72 Z',
    ponytail: 'M52 38 C52 22 68 14 80 14 C92 14 108 22 108 38 C108 46 104 52 98 54 L98 30 C110 28 118 36 120 50 C122 64 114 74 100 76 L62 56 C56 54 52 48 52 38 Z',
    curly: 'M50 40 C46 24 58 12 72 12 C78 12 82 16 84 20 C86 12 96 10 104 18 C112 26 110 38 104 44 C112 50 110 62 100 68 C94 72 86 70 82 66 C78 74 64 78 54 68 C46 60 46 48 50 40 Z',
    bob: 'M54 38 C54 20 66 12 80 12 C94 12 106 20 106 38 C106 52 102 64 96 70 L64 70 C58 64 54 52 54 38 Z',
  };
  return paths[style] || paths.short;
}

function outfitPath(style, color) {
  const outfits = {
    tshirt: `<path d="M58 88 L62 76 L72 80 L80 72 L88 80 L98 76 L102 88 L102 118 C102 124 96 128 90 128 L70 128 C64 128 58 124 58 118 Z" fill="${color}" stroke="#5C4A3A" stroke-width="2"/>`,
    hoodie: `<path d="M54 86 L58 74 L68 78 L80 68 L92 78 L102 74 L106 86 L106 120 C106 126 100 130 94 130 L66 130 C60 130 54 126 54 120 Z" fill="${color}" stroke="#5C4A3A" stroke-width="2"/><path d="M72 78 L80 88 L88 78" fill="none" stroke="#5C4A3A" stroke-width="2"/>`,
    dress: `<path d="M60 86 L64 74 L96 74 L100 86 L108 128 C108 132 102 134 96 134 L64 134 C58 134 52 132 52 128 Z" fill="${color}" stroke="#5C4A3A" stroke-width="2"/>`,
    overalls: `<path d="M58 88 L62 76 L72 80 L80 72 L88 80 L98 76 L102 88 L102 128 L58 128 Z" fill="${color}" stroke="#5C4A3A" stroke-width="2"/><rect x="68" y="88" width="24" height="40" rx="4" fill="${color}" stroke="#5C4A3A" stroke-width="2"/><path d="M72 76 L72 88 M88 76 L88 88" stroke="#5C4A3A" stroke-width="3"/>`,
  };
  return outfits[style] || outfits.tshirt;
}

function accessorySvg(type) {
  const items = {
    none: '',
    glasses: '<g stroke="#5C4A3A" stroke-width="2.5" fill="none"><circle cx="70" cy="58" r="7"/><circle cx="90" cy="58" r="7"/><path d="M77 58 L83 58"/></g>',
    bow: '<path d="M80 32 L72 26 L72 38 Z M80 32 L88 26 L88 38 Z M80 32 C76 36 76 40 80 44 C84 40 84 36 80 32 Z" fill="#FF8FAB" stroke="#5C4A3A" stroke-width="1.5"/>',
    hat: '<ellipse cx="80" cy="30" rx="28" ry="8" fill="#7EC8E3" stroke="#5C4A3A" stroke-width="2"/><path d="M64 30 C64 14 80 8 96 14 C96 24 92 30 80 30 Z" fill="#7EC8E3" stroke="#5C4A3A" stroke-width="2"/>',
    flower: '<circle cx="80" cy="28" r="6" fill="#FFD93D"/><circle cx="74" cy="32" r="5" fill="#FFB7B2"/><circle cx="86" cy="32" r="5" fill="#FFB7B2"/><circle cx="76" cy="24" r="5" fill="#FFB7B2"/><circle cx="84" cy="24" r="5" fill="#FFB7B2"/>',
  };
  return items[type] || '';
}

function petSvg(type) {
  const pets = {
    none: '',
    cat: '<g transform="translate(118,100)"><ellipse cx="16" cy="20" rx="14" ry="12" fill="#C9B1FF" stroke="#5C4A3A" stroke-width="1.5"/><path d="M8 12 L12 4 L16 12 M16 12 L20 4 L24 12" fill="#C9B1FF" stroke="#5C4A3A" stroke-width="1.5"/><circle cx="12" cy="18" r="2" fill="#2C2416"/><circle cx="20" cy="18" r="2" fill="#2C2416"/></g>',
    dog: '<g transform="translate(118,100)"><ellipse cx="16" cy="22" rx="15" ry="11" fill="#E8C872" stroke="#5C4A3A" stroke-width="1.5"/><ellipse cx="8" cy="14" rx="6" ry="10" fill="#E8C872" stroke="#5C4A3A" stroke-width="1.5"/><ellipse cx="24" cy="14" rx="6" ry="10" fill="#E8C872" stroke="#5C4A3A" stroke-width="1.5"/><circle cx="12" cy="20" r="2" fill="#2C2416"/><circle cx="20" cy="20" r="2" fill="#2C2416"/></g>',
    bunny: '<g transform="translate(118,92)"><ellipse cx="10" cy="6" rx="4" ry="14" fill="#FFF5F5" stroke="#5C4A3A" stroke-width="1.5"/><ellipse cx="22" cy="6" rx="4" ry="14" fill="#FFF5F5" stroke="#5C4A3A" stroke-width="1.5"/><ellipse cx="16" cy="28" rx="12" ry="10" fill="#FFF5F5" stroke="#5C4A3A" stroke-width="1.5"/><circle cx="12" cy="26" r="1.5" fill="#2C2416"/><circle cx="20" cy="26" r="1.5" fill="#2C2416"/></g>',
  };
  return pets[type] || '';
}

/**
 * Render avatar SVG vào container
 * @param {HTMLElement} container
 * @param {object} config - avatar_config từ DB
 * @param {object} opts - { size: number, showShadow: boolean }
 */
export function renderAvatar(container, config = {}, opts = {}) {
  const size = opts.size || 160;
  const cfg = {
    skin: config.skin || 'light',
    hair_style: config.hair_style || 'short',
    hair_color: config.hair_color || 'brown',
    outfit: config.outfit || 'tshirt',
    outfit_color: config.outfit_color || 'mint',
    accessory: config.accessory || 'none',
    pet: config.pet || 'none',
  };

  const skinColor = colorOf('skin', cfg.skin);
  const hairColor = colorOf('hair_color', cfg.hair_color);
  const outfitColor = colorOf('outfit_color', cfg.outfit_color);

  container.innerHTML = `
    <svg class="avatar-svg" viewBox="0 0 160 160" width="${size}" height="${size}" aria-hidden="true">
      <defs>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#8B7355" flood-opacity="0.25"/>
        </filter>
      </defs>
      ${opts.showShadow !== false ? '<ellipse cx="80" cy="142" rx="36" ry="8" fill="#8B735522"/>' : ''}
      ${petSvg(cfg.pet)}
      ${outfitPath(cfg.outfit, outfitColor)}
      <ellipse cx="80" cy="96" rx="28" ry="32" fill="${skinColor}" stroke="#5C4A3A" stroke-width="2" filter="url(#softShadow)"/>
      <ellipse cx="80" cy="58" rx="30" ry="28" fill="${skinColor}" stroke="#5C4A3A" stroke-width="2"/>
      <circle cx="70" cy="56" r="4" fill="#2C2416"/>
      <circle cx="90" cy="56" r="4" fill="#2C2416"/>
      <circle cx="71" cy="55" r="1.2" fill="#fff"/>
      <circle cx="91" cy="55" r="1.2" fill="#fff"/>
      <path d="M74 68 Q80 74 86 68" fill="none" stroke="#E8A0A0" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="64" cy="62" rx="6" ry="4" fill="#FFB7B244"/>
      <ellipse cx="96" cy="62" rx="6" ry="4" fill="#FFB7B244"/>
      <path d="${hairPath(cfg.hair_style)}" fill="${hairColor}" stroke="#5C4A3A" stroke-width="2"/>
      ${accessorySvg(cfg.accessory)}
    </svg>
  `;
}

export function createAvatarPicker(container, config, onChange) {
  const groups = [
    { key: 'skin', label: 'Màu da' },
    { key: 'hair_style', label: 'Kiểu tóc' },
    { key: 'hair_color', label: 'Màu tóc' },
    { key: 'outfit', label: 'Trang phục' },
    { key: 'outfit_color', label: 'Màu áo' },
    { key: 'accessory', label: 'Phụ kiện' },
    { key: 'pet', label: 'Thú cưng' },
  ];

  const current = { ...config };

  container.innerHTML = groups
    .map(
      (g) => `
      <div class="picker-group" data-group="${g.key}">
        <span class="picker-label">${g.label}</span>
        <div class="picker-options">
          ${AVATAR_OPTIONS[g.key]
            .map((opt) => {
              const isColor = !!opt.color;
              const active = current[g.key] === opt.id ? 'active' : '';
              if (isColor) {
                return `<button type="button" class="picker-swatch ${active}" data-group="${g.key}" data-value="${opt.id}" style="background:${opt.color}" title="${opt.label}"></button>`;
              }
              return `<button type="button" class="picker-chip ${active}" data-group="${g.key}" data-value="${opt.id}">${opt.label}</button>`;
            })
            .join('')}
        </div>
      </div>`
    )
    .join('');

  container.querySelectorAll('[data-group][data-value]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.group;
      const value = btn.dataset.value;
      current[group] = value;
      container.querySelectorAll(`[data-group="${group}"]`).forEach((el) => {
        if (el.dataset.value) el.classList.toggle('active', el.dataset.value === value);
      });
      onChange({ ...current });
    });
  });

  return current;
}