/** TinyQuest mascot — flat 2D leaf-squirrel matching homepage key art */

const LINE = '#5C4030';
const SW = 2.2;

const MOODS = {
  happy: { mouth: 'M90 84 Q100 94 110 84', eyes: 'open', blush: true },
  wave: { mouth: 'M90 84 Q100 94 110 84', eyes: 'open', blush: true, wave: true },
  empty: { mouth: 'M92 86 Q100 82 108 86', eyes: 'sad', blush: false },
  error: { mouth: 'M92 88 L108 88', eyes: 'worried', blush: false },
  sleep: { mouth: 'M90 86 Q100 90 110 86', eyes: 'closed', blush: false },
};

export function mascotSVG(mood = 'happy', size = 120) {
  const m = MOODS[mood] || MOODS.happy;
  const eyeOpen = `
    <ellipse cx="86" cy="70" rx="5" ry="6" fill="${LINE}"/>
    <ellipse cx="114" cy="70" rx="5" ry="6" fill="${LINE}"/>
    <circle cx="87.5" cy="68" r="1.6" fill="#FFF8E8"/>
    <circle cx="115.5" cy="68" r="1.6" fill="#FFF8E8"/>`;
  const eyeSad = `
    <path d="M80 70 Q86 76 92 70" fill="none" stroke="${LINE}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M108 70 Q114 76 120 70" fill="none" stroke="${LINE}" stroke-width="2.4" stroke-linecap="round"/>`;
  const eyeWorried = `
    <ellipse cx="86" cy="72" rx="5" ry="6" fill="${LINE}"/>
    <ellipse cx="114" cy="72" rx="5" ry="6" fill="${LINE}"/>`;
  const eyeClosed = `
    <path d="M80 70 Q86 66 92 70" fill="none" stroke="${LINE}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M108 70 Q114 66 120 70" fill="none" stroke="${LINE}" stroke-width="2.4" stroke-linecap="round"/>`;
  const eyes = m.eyes === 'sad' ? eyeSad : m.eyes === 'worried' ? eyeWorried : m.eyes === 'closed' ? eyeClosed : eyeOpen;
  const blush = m.blush
    ? `<ellipse cx="74" cy="78" rx="7" ry="4" fill="#F0B8A8" opacity="0.75"/><ellipse cx="126" cy="78" rx="7" ry="4" fill="#F0B8A8" opacity="0.75"/>`
    : '';
  const wave = m.wave
    ? `<g transform="translate(138,95) rotate(-12)">
        <ellipse cx="10" cy="16" rx="8" ry="6" fill="#F0C9A0" stroke="${LINE}" stroke-width="1.6"/>
        <path d="M4 10 L8 2 L12 10" fill="#F0C9A0" stroke="${LINE}" stroke-width="1.5"/>
      </g>`
    : '';

  return `<svg class="mascot-svg mascot-flat" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
    <ellipse cx="100" cy="178" rx="44" ry="7" fill="${LINE}" opacity="0.12"/>
    <ellipse cx="100" cy="112" rx="42" ry="48" fill="#A8C97A" stroke="${LINE}" stroke-width="${SW}"/>
    <ellipse cx="100" cy="72" rx="38" ry="36" fill="#F0C9A0" stroke="${LINE}" stroke-width="${SW}"/>
    ${eyes}
    <path d="${m.mouth}" fill="none" stroke="#C48878" stroke-width="2.4" stroke-linecap="round"/>
    ${blush}
    <path d="M60 66 C60 36 78 24 100 24 C122 24 140 36 140 66 C140 78 134 88 126 92 L74 92 C66 88 60 78 60 66 Z"
      fill="#6FAF68" stroke="${LINE}" stroke-width="${SW}" stroke-linejoin="round"/>
    <ellipse cx="68" cy="32" rx="11" ry="6.5" fill="#F5D76E" stroke="${LINE}" stroke-width="1.6"/>
    <ellipse cx="132" cy="32" rx="11" ry="6.5" fill="#F5D76E" stroke="${LINE}" stroke-width="1.6"/>
    <circle cx="100" cy="24" r="5.5" fill="#E8C86A" stroke="${LINE}" stroke-width="1.4"/>
    ${wave}
  </svg>`;
}

export function emptyState(message, mood = 'empty', extra = '') {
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
      <div class="empty-state-mascot mascot-bob">${mascotSVG('happy', 88)}</div>
      <p class="empty-state-msg">${message}</p>
    </div>
  `;
}
