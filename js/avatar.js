/**
 * Student avatar = flat cloak kid (no hood) + pose / skin / cloak / accessory
 *
 * avatar_config: { pose, skin, cloak, accessory }
 */
import { mascotSVG, POSES, ACCESSORIES, normalizePose, normalizeAccessory } from './mascot.js';
import { AVATAR_OPTIONS } from './config.js';

export const AVATAR_VERSION = 29;
export const VB_W = 200;
export const VB_H = 210;

export { POSES, ACCESSORIES, normalizePose };

function colorOf(group, id, fallback) {
  return AVATAR_OPTIONS[group]?.find((o) => o.id === id)?.color || fallback;
}

export function normalizeConfig(config = {}) {
  const pose = normalizePose(config.pose || config.mood || 'idle');
  const skinId = config.skin || 'cream';
  const cloakId = config.cloak || 'purple';
  const accessory = normalizeAccessory(config.accessory || 'none');

  return {
    pose,
    skin: skinId,
    cloak: cloakId,
    accessory,
    skin_hex: colorOf('skin', skinId, '#FFFDF8'),
    cloak_hex: colorOf('cloak', cloakId, '#7B5CFF'),
  };
}

export function buildAvatarSvg(config = {}, opts = {}) {
  const size = opts.size || 160;
  const cfg = normalizeConfig(config);
  return mascotSVG({
    pose: cfg.pose,
    skin: cfg.skin_hex,
    cloak: cfg.cloak_hex,
    accessory: cfg.accessory,
  }, size, { showShadow: opts.showShadow !== false });
}

export function renderAvatar(container, config = {}, opts = {}) {
  if (!container) return;
  container.innerHTML = buildAvatarSvg(config, opts);
}

/** Visual picker: pose + skin + cloak + accessory (pictures / swatches) */
export function createAvatarPicker(container, config, onChange) {
  const current = normalizeConfig(config);

  function emit() {
    // store ids only (hex derived from options)
    onChange({
      pose: current.pose,
      skin: current.skin,
      cloak: current.cloak,
      accessory: current.accessory,
    });
  }

  function thumbPose(p) {
    const active = current.pose === p.id ? 'active' : '';
    const svg = mascotSVG({
      pose: p.id,
      skin: colorOf('skin', current.skin, '#FFFDF8'),
      cloak: colorOf('cloak', current.cloak, '#7B5CFF'),
      accessory: current.accessory,
    }, 68, { showShadow: false });
    return `<button type="button" class="picker-thumb picker-pose ${active}"
      data-group="pose" data-value="${p.id}" title="${p.label}" aria-label="${p.label}">
      <span class="picker-thumb-face">${svg}</span>
    </button>`;
  }

  function thumbAcc(a) {
    const active = current.accessory === a.id ? 'active' : '';
    const svg = mascotSVG({
      pose: current.pose,
      skin: colorOf('skin', current.skin, '#FFFDF8'),
      cloak: colorOf('cloak', current.cloak, '#7B5CFF'),
      accessory: a.id,
    }, 68, { showShadow: false });
    return `<button type="button" class="picker-thumb picker-pose ${active}"
      data-group="accessory" data-value="${a.id}" title="${a.label}" aria-label="${a.label}">
      <span class="picker-thumb-face">${svg}</span>
    </button>`;
  }

  function swatch(group, opt) {
    const active = current[group] === opt.id ? 'active' : '';
    return `<button type="button" class="picker-swatch ${active}"
      data-group="${group}" data-value="${opt.id}"
      style="background:${opt.color}" title="${opt.label}" aria-label="${opt.label}"></button>`;
  }

  function paint() {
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

      <p class="picker-note">Little wizard · pose · skin · cloak · cute props.</p>`;

    container.querySelectorAll('[data-group][data-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.group;
        current[g] = btn.dataset.value;
        // refresh resolved hex
        const next = normalizeConfig(current);
        Object.assign(current, next);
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
  };
}

export const SAMPLE_PRESETS = {
  idle: { pose: 'idle', skin: 'cream', cloak: 'purple', accessory: 'star' },
  wave: { pose: 'wave', skin: 'fair', cloak: 'pink', accessory: 'flower' },
  jump: { pose: 'jump', skin: 'peach', cloak: 'sky', accessory: 'sword' },
  sit: { pose: 'sit', skin: 'cream', cloak: 'mint', accessory: 'cat' },
  cheer: { pose: 'cheer', skin: 'fair', cloak: 'coral', accessory: 'bow' },
  shy: { pose: 'shy', skin: 'honey', cloak: 'lavender', accessory: 'heart' },
  tip: { pose: 'tip', skin: 'peach', cloak: 'navy', accessory: 'ball' },
  sleep: { pose: 'sleep', skin: 'cream', cloak: 'purple', accessory: 'pan_egg' },
};
