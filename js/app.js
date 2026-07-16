import { isDemoMode } from './db.js';

const CLASS_KEY = 'tinyquest_class';

export function saveClassContext(cls) {
  sessionStorage.setItem(CLASS_KEY, JSON.stringify(cls));
}

export function getClassContext() {
  const raw = sessionStorage.getItem(CLASS_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function requireClass() {
  const cls = getClassContext();
  if (!cls) {
    window.location.href = 'index.html';
    return null;
  }
  return cls;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function showToast(message, type = 'info') {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.className = `toast toast-${type} show`;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2800);
}

export function initNav(activePage) {
  const cls = getClassContext();
  const demoBadge = isDemoMode()
    ? '<span class="demo-badge">Demo</span>'
    : '';

  const nav = document.getElementById('main-nav');
  if (!nav) return;

  nav.innerHTML = `
    <a href="index.html" class="nav-brand">🌿 TinyQuest</a>
    ${cls ? `<span class="nav-class">${cls.name}${demoBadge}</span>` : ''}
    <div class="nav-links">
      <a href="students.html" class="${activePage === 'students' ? 'active' : ''}">Học sinh</a>
      <a href="attendance.html" class="${activePage === 'attendance' ? 'active' : ''}">Điểm danh</a>
    </div>
  `;
}

export function setLoading(container, show) {
  if (!container) return;
  if (show) {
    container.innerHTML = '<div class="loading-leaves">🍃 Đang tải...</div>';
  }
}