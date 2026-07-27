/**
 * Student avatar = wizard + optional scene background
 * avatar_config: { pose, skin, cloak, accessory, background }
 */
import { mascotSVG, POSES, ACCESSORIES, normalizePose, normalizeAccessory } from './mascot.js';
import { sceneMarkup, scenePreviewSvg, SCENES, normalizeScene } from './scenes.js';
import { AVATAR_OPTIONS } from './config.js';

export const AVATAR_VERSION = 33;
export const VB_W = 200;
export const VB_H = 210;

export { POSES, ACCESSORIES, SCENES, normalizePose, normalizeScene };

function colorOf(group, id, fallback) {
  return AVATAR_OPTIONS[group]?.find((o) => o.id === id)?.color || fallback;
}

export function normalizeConfig(config = {}) {
  const pose = normalizePose(config.pose || config.mood || 'idle');
  const skinId = config.skin || 'cream';
  const cloakId = config.cloak || 'purple';
  const accessory = normalizeAccessory(config.accessory || 'none');
  const background = normalizeScene(config.background || 'none');

  return {
    pose,
    skin: skinId,
    cloak: cloakId,
    accessory,
    background,
    skin_hex: colorOf('skin', skinId, '#FFFDF8'),
    cloak_hex: colorOf('cloak', cloakId, '#7B5CFF'),
  };
}

export function buildAvatarSvg(config = {}, opts = {}) {
  const size = opts.size || 160;
  const cfg = normalizeConfig(config);
  const h = Math.round(size * (VB_H / VB_W));
  const showShadow = opts.showShadow !== false;
  const uid = `av${Math.random().toString(36).slice(2, 9)}`;

  const charInner = mascotSVG({
    pose: cfg.pose,
    skin: cfg.skin_hex,
    cloak: cfg.cloak_hex,
    accessory: cfg.accessory,
  }, size, { showShadow, innerOnly: true });

  // Center + nudge down so feet sit on scene floor (scale 0.9 → pad x by 10)
  const charGroup = `<g transform="translate(10, 20) scale(0.9)">${charInner}</g>`;

  return `<svg class="avatar-svg avatar-scene mascot-wizard" data-avatar-v="${AVATAR_VERSION}"
    data-bg="${cfg.background}" viewBox="0 0 ${VB_W} ${VB_H}"
    width="${size}" height="${h}"
    xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <clipPath id="frame-${uid}">
        <circle cx="100" cy="105" r="100"/>
      </clipPath>
    </defs>
    <g clip-path="url(#frame-${uid})">
      ${sceneMarkup(cfg.background)}
      ${charGroup}
    </g>
  </svg>`;
}

export function renderAvatar(container, config = {}, opts = {}) {
  if (!container) return;
  container.innerHTML = buildAvatarSvg(config, opts);
}

/**
 * Visual picker. opts.ownedBackgrounds = ['room','library',...] from shop.
 * Always includes 'none'.
 */
export function createAvatarPicker(container, config, onChange, opts = {}) {
  const current = normalizeConfig(config);
  const ownedBg = new Set(['none', ...(opts.ownedBackgrounds || [])]);

  function emit() {
    onChange({
      pose: current.pose,
      skin: current.skin,
      cloak: current.cloak,
      accessory: current.accessory,
      background: current.background,
    });
  }

  function charOpts(extra = {}) {
    return {
      pose: current.pose,
      skin: colorOf('skin', current.skin, '#FFFDF8'),
      cloak: colorOf('cloak', current.cloak, '#7B5CFF'),
      accessory: current.accessory,
      background: current.background,
      ...extra,
    };
  }

  function thumbPose(p) {
    const active = current.pose === p.id ? 'active' : '';
    const svg = buildAvatarSvg({ ...current, pose: p.id }, { size: 68, showShadow: false });
    return `<button type="button" class="picker-thumb picker-pose ${active}"
      data-group="pose" data-value="${p.id}" title="${p.label}" aria-label="${p.label}">
      <span class="picker-thumb-face">${svg}</span>
    </button>`;
  }

  function thumbAcc(a) {
    const active = current.accessory === a.id ? 'active' : '';
    const svg = buildAvatarSvg({ ...current, accessory: a.id }, { size: 68, showShadow: false });
    return `<button type="button" class="picker-thumb picker-pose ${active}"
      data-group="accessory" data-value="${a.id}" title="${a.label}" aria-label="${a.label}">
      <span class="picker-thumb-face">${svg}</span>
    </button>`;
  }

  function thumbBg(s) {
    const owned = ownedBg.has(s.id);
    const active = current.background === s.id ? 'active' : '';
    const locked = !owned ? 'locked' : '';
    const svg = owned
      ? buildAvatarSvg({ ...current, background: s.id }, { size: 68, showShadow: false })
      : scenePreviewSvg(s.id, 68);
    return `<button type="button" class="picker-thumb picker-pose ${active} ${locked}"
      data-group="background" data-value="${s.id}" title="${s.label}${owned ? '' : ' (buy in shop)'}"
      aria-label="${s.label}" ${owned ? '' : 'disabled'}>
      <span class="picker-thumb-face">${svg}</span>
      ${owned ? '' : '<span class="picker-lock">🔒</span>'}
    </button>`;
  }

  function swatch(group, opt) {
    const active = current[group] === opt.id ? 'active' : '';
    return `<button type="button" class="picker-swatch ${active}"
      data-group="${group}" data-value="${opt.id}"
      style="background:${opt.color}" title="${opt.label}" aria-label="${opt.label}"></button>`;
  }

  function paint() {
    // Show all scenes: owned selectable, others locked (buy in Shop)
    container.innerHTML = `
      <div class="picker-group">
        <span class="picker-label">Pose</span>
        <div class="picker-options picker-options-visual pose-grid">
          ${POSES.map(thumbPose).join('')}
        </div>
      </div>

      <div class="picker-group">
        <span class="picker-label">Skin</span>
        <div class="picker-options">
          ${(AVATAR_OPTIONS.skin || []).map((o) => swatch('skin', o)).join('')}
        </div>
      </div>

      <div class="picker-group">
        <span class="picker-label">Cloak</span>
        <div class="picker-options">
          ${(AVATAR_OPTIONS.cloak || []).map((o) => swatch('cloak', o)).join('')}
        </div>
      </div>

      <div class="picker-group">
        <span class="picker-label">Accessories</span>
        <div class="picker-options picker-options-visual pose-grid acc-grid">
          ${ACCESSORIES.map(thumbAcc).join('')}
        </div>
      </div>

      <div class="picker-group">
        <span class="picker-label">Background</span>
        <div class="picker-options picker-options-visual pose-grid acc-grid">
          ${SCENES.map(thumbBg).join('')}
        </div>
      </div>

      <p class="picker-note">Buy a scene in the Shop, then choose it here for your avatar frame.</p>`;

    container.querySelectorAll('[data-group][data-value]:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.group;
        current[g] = btn.dataset.value;
        Object.assign(current, normalizeConfig(current));
        emit();
        paint();
      });
    });
  }

  paint();
  return {
    pose: current.pose,
    skin: current.skin,
    cloak: current.cloak,
    accessory: current.accessory,
    background: current.background,
  };
}

export const SAMPLE_PRESETS = {
  idle: { pose: 'idle', skin: 'cream', cloak: 'purple', accessory: 'star', background: 'room' },
  wave: { pose: 'wave', skin: 'fair', cloak: 'pink', accessory: 'flower', background: 'park' },
  jump: { pose: 'jump', skin: 'peach', cloak: 'sky', accessory: 'sword', background: 'playground' },
  sit: { pose: 'sit', skin: 'cream', cloak: 'mint', accessory: 'cat', background: 'cafe' },
  cheer: { pose: 'cheer', skin: 'fair', cloak: 'coral', accessory: 'bow', background: 'library' },
};
