/** Micro-interactions — short, flat (no glossy 3D flash) */
export { flatItemIcon, icon, iconBadge } from './icons.js';

export function animatePointsValue(el, isPlus = true) {
  if (!el) return;
  el.classList.remove('fx-bounce', 'fx-flash-plus', 'fx-flash-minus');
  void el.offsetWidth;
  el.classList.add('fx-bounce', isPlus ? 'fx-flash-plus' : 'fx-flash-minus');
  setTimeout(() => el.classList.remove('fx-flash-plus', 'fx-flash-minus'), 350);
}

export function sparkleElement(el) {
  if (!el) return;
  el.classList.remove('fx-sparkle', 'fx-hop');
  void el.offsetWidth;
  el.classList.add('fx-sparkle', 'fx-hop');
  setTimeout(() => el.classList.remove('fx-sparkle', 'fx-hop'), 500);
}