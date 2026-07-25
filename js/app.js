import { isDemoMode } from './db.js';

const CLASS_KEY = 'tinyquest_class';
const STUDENT_KEY = 'tinyquest_student';
const ROLE_KEY = 'tinyquest_role';

export function saveClassContext(cls) {
  sessionStorage.setItem(CLASS_KEY, JSON.stringify(cls));
}

export function getClassContext() {
  const raw = sessionStorage.getItem(CLASS_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveStudentContext(student) {
  sessionStorage.setItem(STUDENT_KEY, JSON.stringify(student));
}

export function getStudentContext() {
  const raw = sessionStorage.getItem(STUDENT_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function setRole(role) {
  sessionStorage.setItem(ROLE_KEY, role);
}

export function getRole() {
  return sessionStorage.getItem(ROLE_KEY);
}

export function clearSession() {
  sessionStorage.removeItem(CLASS_KEY);
  sessionStorage.removeItem(STUDENT_KEY);
  sessionStorage.removeItem(ROLE_KEY);
}

export function requireClass() {
  const cls = getClassContext();
  if (!cls) {
    window.location.href = 'index.html';
    return null;
  }
  return cls;
}

export function requireTeacher() {
  if (getRole() !== 'teacher') {
    window.location.href = 'teacher-login.html';
    return null;
  }
  return requireClass();
}

export function requireStudent() {
  if (getRole() !== 'student') {
    window.location.href = 'student-enter.html';
    return null;
  }
  const student = getStudentContext();
  if (!student) {
    window.location.href = 'student-enter.html';
    return null;
  }
  return { class: requireClass(), student };
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso.includes('T') ? iso : iso + 'T12:00:00');
  return d.toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString('vi-VN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function showToast(message, type = 'info') {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  const isError = type === 'error';
  el.innerHTML = isError
    ? `<span class="toast-emoji" aria-hidden="true">!</span><span class="toast-msg">${escapeHtml(message)}</span>`
    : `<span class="toast-msg">${escapeHtml(message)}</span>`;
  el.className = `toast toast-${type} show${isError ? ' toast-error' : ''}`;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), isError ? 3200 : 2800);
}

export function showToastWithUndo(message, onUndo, duration = 6000) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.innerHTML = `<span class="toast-msg">${escapeHtml(message)}</span><button type="button" class="toast-undo">Hoàn tác</button>`;
  el.className = 'toast toast-success toast-with-action show';
  clearTimeout(el._timer);
  let undone = false;
  el.querySelector('.toast-undo').onclick = () => {
    if (undone) return;
    undone = true;
    clearTimeout(el._timer);
    el.classList.remove('show');
    onUndo();
  };
  el._timer = setTimeout(() => el.classList.remove('show'), duration);
}

export async function setLoading(container, show) {
  if (!container) return;
  if (show) {
    const { loadingState } = await import('./mascot.js');
    container.innerHTML = loadingState();
  }
}

export function isDemoModeBadge() {
  return isDemoMode() ? '<span class="demo-badge">Demo</span>' : '';
}