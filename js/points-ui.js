import {
  applyBehavior, getTodayBehaviorCounts, getClassPointHistory,
  undoPointTransaction, deletePointTransaction, getWeeklyLimits, setWeeklyLimits,
} from './db.js';
import {
  getCardQuickBehaviors, getMoreBehaviors, getBehavior, getDailyCountBehaviors,
  BEHAVIOR_TIER_LABELS, TOAST_UNDO_MS, DELETE_WINDOW_MS, POINT_BEHAVIORS,
} from './config.js';
import { escapeHtml, showToast, showToastWithUndo, formatDateTime } from './app.js';
import { renderAvatar } from './avatar.js?v=32';
import { emptyState } from './mascot.js?v=32';
import { animatePointsValue } from './ui-effects.js';
import { icon } from './icons.js';

let cls = null;
let students = [];
let todayCounts = {};
let pointsSubView = 'grid';
let onStudentsReload = null;
/** Prevent double-tap while saving */
const busyKeys = new Set();

export function initPointsUI(context) {
  cls = context.cls;
  students = context.students;
  onStudentsReload = context.onStudentsReload;
}

export async function renderPointsPage(root) {
  root.innerHTML = `
    <div class="points-toolbar">
      <div class="points-view-toggle">
        <button type="button" class="btn btn-sm ${pointsSubView === 'grid' ? 'btn-primary' : 'btn-ghost'}" data-sub="grid">Student cards</button>
        <button type="button" class="btn btn-sm ${pointsSubView === 'history' ? 'btn-primary' : 'btn-ghost'}" data-sub="history">Point history</button>
      </div>
      <details class="limits-details">
        <summary>Weekly limits</summary>
        <form id="limits-form" class="limits-form"></form>
      </details>
    </div>
    <div id="points-body"></div>
    <div id="behavior-modal" class="modal-overlay hidden" role="dialog" aria-modal="true"></div>
  `;

  await paintLimitsForm();
  root.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pointsSubView = btn.dataset.sub;
      renderPointsPage(root);
    });
  });

  const body = document.getElementById('points-body');
  if (pointsSubView === 'history') {
    await renderHistory(body);
  } else {
    await renderGrid(body);
  }
}

async function paintLimitsForm() {
  const limits = await getWeeklyLimits(cls.id);
  const form = document.getElementById('limits-form');
  if (!form) return;

  const limitables = POINT_BEHAVIORS.filter((b) => b.repeatable && b.amount > 0 && b.tier === 'positive');
  form.innerHTML = `
    <p class="limits-hint">Repeat actions still count times after the cap, but stop adding points.</p>
    ${limitables.map((b) => `
      <label>${escapeHtml(b.label)} max / week
        <input type="number" name="${b.id}" min="0" max="999" value="${limits[b.id] ?? 10}" />
      </label>
    `).join('')}
    <button type="submit" class="btn btn-sm btn-primary">Save</button>
  `;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const next = {};
    limitables.forEach((b) => {
      next[b.id] = Math.max(0, Number(fd.get(b.id)) || 0);
    });
    await setWeeklyLimits(cls.id, next);
    showToast('Weekly limits saved', 'success');
  };
}

function buildDailyCountHtml(counts) {
  const lines = getDailyCountBehaviors()
    .map((b) => {
      const n = counts[b.id] || 0;
      if (n <= 0) return null;
      return `${escapeHtml(b.label)}: ${n}x today`;
    })
    .filter(Boolean);
  if (!lines.length) return '';
  return `<div class="daily-count">${lines.join('<br>')}</div>`;
}

async function renderGrid(body) {
  todayCounts = await getTodayBehaviorCounts(cls.id, students.map((s) => s.id));
  const quickBehaviors = getCardQuickBehaviors();

  body.innerHTML = students.length
    ? `<div class="student-grid points-grid" id="pts-grid"></div>`
    : emptyState('No students yet — add some in Settings', 'empty');

  const grid = document.getElementById('pts-grid');
  if (!grid) return;

  grid.innerHTML = students.map((s) => {
    const counts = todayCounts[s.id] || {};
    const countLine = buildDailyCountHtml(counts);

    const quickBtns = quickBehaviors.map((b) => {
      const sign = b.amount > 0 ? '+' : '';
      const tone = b.amount > 0 ? 'pt-btn-plus' : 'pt-btn-minus';
      const amt = `${sign}${Math.abs(b.amount)}`;
      return `<button type="button" class="pt-quick-btn ${tone}" data-sid="${s.id}" data-bid="${b.id}" title="${escapeHtml(b.label)}"><span class="pt-amt">${amt}</span><span class="pt-lbl">${escapeHtml(b.label)}</span></button>`;
    }).join('');

    return `
      <div class="student-mini-card points-card" data-sid="${s.id}">
        <div class="mini-av" id="av-pts-${s.id}"></div>
        <div class="mini-name">${escapeHtml(s.name)}</div>
        <div class="mini-points"><span class="inline-icon">${icon('points', 14)}</span> <span id="pts-val-${s.id}">${s.total_points}</span></div>
        ${countLine}
        <div class="pt-quick-row">${quickBtns}</div>
        <button type="button" class="pt-more-btn" data-sid="${s.id}">More…</button>
      </div>
    `;
  }).join('');

  students.forEach((s) => {
    renderAvatar(document.getElementById(`av-pts-${s.id}`), s.avatar_config, { size: 56, showShadow: false });
  });

  grid.querySelectorAll('.pt-quick-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleBehavior(btn.dataset.sid, btn.dataset.bid);
    });
  });

  grid.querySelectorAll('.pt-more-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openMoreModal(btn.dataset.sid);
    });
  });
}

async function handleBehavior(studentId, behaviorId, note = '') {
  const key = `${studentId}:${behaviorId}`;
  if (busyKeys.has(key)) return;
  busyKeys.add(key);

  const student = students.find((s) => s.id === studentId);
  try {
    const { tx, behavior, amount, countedForPoints } = await applyBehavior(
      studentId, cls.id, behaviorId, note
    );

    students = await onStudentsReload();
    refreshCard(studentId, amount > 0 || (amount === 0 && behavior.amount > 0));

    let msg;
    if (!countedForPoints && behavior.amount > 0) {
      msg = `${student.name}: ${behavior.label} (weekly limit reached — no points)`;
    } else {
      const sign = amount > 0 ? '+' : '';
      msg = `${sign}${amount} pts · ${student.name} · ${behavior.label}`;
    }

    showToastWithUndo(msg, async () => {
      try {
        await undoPointTransaction(tx.id);
        students = await onStudentsReload();
        refreshCard(studentId);
        showToast('Undone', 'success');
      } catch (err) {
        showToast(err.message || 'Could not undo', 'error');
      }
    }, TOAST_UNDO_MS);
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    busyKeys.delete(key);
  }
}

function refreshCard(studentId, flashPlus = null) {
  const student = students.find((s) => s.id === studentId);
  const valEl = document.getElementById(`pts-val-${studentId}`);
  if (valEl && student) {
    valEl.textContent = student.total_points;
    if (flashPlus !== null) animatePointsValue(valEl, flashPlus);
  }

  getTodayBehaviorCounts(cls.id, [studentId]).then((counts) => {
    todayCounts[studentId] = counts[studentId] || {};
    const card = document.querySelector(`.points-card[data-sid="${studentId}"]`);
    if (!card) return;

    const html = buildDailyCountHtml(todayCounts[studentId]);
    let countEl = card.querySelector('.daily-count');
    if (html) {
      if (countEl) countEl.outerHTML = html;
      else {
        const wrap = document.createElement('div');
        wrap.innerHTML = html;
        card.querySelector('.mini-points').after(wrap.firstChild);
      }
    } else if (countEl) {
      countEl.remove();
    }
  });
}

function openMoreModal(studentId) {
  const student = students.find((s) => s.id === studentId);
  const modal = document.getElementById('behavior-modal');
  const more = getMoreBehaviors();
  const tiers = ['positive', 'quest', 'light', 'medium', 'heavy'];

  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <strong>More… — ${escapeHtml(student.name)}</strong>
        <button type="button" class="modal-close" aria-label="Close">✕</button>
      </div>
      <div class="modal-body">
        ${tiers.map((tier) => {
          const items = more.filter((b) => b.tier === tier);
          if (!items.length) return '';
          return `
            <div class="behavior-tier">
              <div class="behavior-tier-label">${BEHAVIOR_TIER_LABELS[tier]}</div>
              <div class="behavior-tier-btns">
                ${items.map((b) => `
                  <button type="button" class="behavior-pick-btn ${b.amount > 0 ? 'plus' : 'minus'}"
                    data-bid="${b.id}" data-reason="${b.requireReason ? '1' : '0'}">
                    ${b.amount > 0 ? '+' : ''}${b.amount} ${escapeHtml(b.label)}
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
        <div id="reason-box" class="reason-box hidden">
          <label>Specific reason (required for serious issues)</label>
          <textarea id="reason-input" rows="2" placeholder="Describe what happened..."></textarea>
          <button type="button" class="btn btn-coral btn-sm" id="reason-confirm">Confirm</button>
        </div>
      </div>
    </div>
  `;

  let pendingBehaviorId = null;

  modal.querySelector('.modal-close').onclick = closeModal;
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  modal.querySelectorAll('.behavior-pick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bid = btn.dataset.bid;
      if (btn.dataset.reason === '1') {
        pendingBehaviorId = bid;
        const box = document.getElementById('reason-box');
        box.classList.remove('hidden');
        const beh = getBehavior(bid);
        box.querySelector('label').textContent = `Reason — ${beh?.label || ''} (required)`;
        document.getElementById('reason-input').focus();
        return;
      }
      closeModal();
      handleBehavior(studentId, bid);
    });
  });

  document.getElementById('reason-confirm').onclick = () => {
    const note = document.getElementById('reason-input').value.trim();
    if (!note) {
      showToast('Please enter a reason before saving', 'error');
      return;
    }
    closeModal();
    handleBehavior(studentId, pendingBehaviorId, note);
  };
}

function closeModal() {
  const modal = document.getElementById('behavior-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.innerHTML = '';
  }
}

async function renderHistory(body) {
  const txs = await getClassPointHistory(cls.id, 80);
  const studentMap = Object.fromEntries(students.map((s) => [s.id, s.name]));
  const now = Date.now();

  body.innerHTML = `
    <div class="history-teacher-list">
      ${txs.length ? txs.map((t) => {
        const age = now - new Date(t.created_at).getTime();
        const canDelete = age <= DELETE_WINDOW_MS;
        const name = t.student_name || studentMap[t.student_id] || 'Student';
        const capped = t.counted_for_points === false;
        return `
          <div class="history-item ${t.amount >= 0 ? 'plus' : 'minus'} ${capped ? 'capped' : ''}">
            <div class="history-amount">${t.amount > 0 ? '+' : ''}${t.amount} <span class="inline-icon">${icon('points', 14)}</span></div>
            <div class="history-detail">
              <div><strong>${escapeHtml(name)}</strong> — ${escapeHtml(t.reason)}</div>
              <div class="history-time">${formatDateTime(t.created_at)}${capped ? ' · no points (weekly limit)' : ''}</div>
            </div>
            ${canDelete ? `<button type="button" class="btn btn-sm btn-ghost hist-del" data-tid="${t.id}">Delete</button>` : ''}
          </div>
        `;
      }).join('') : emptyState('No point history yet', 'empty')}
    </div>
    <p class="hint">You can only delete transactions from the last ${DELETE_WINDOW_MS / 60000} minutes (fixing taps). Older ones stay for transparency.</p>
  `;

  body.querySelectorAll('.hist-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await deletePointTransaction(btn.dataset.tid);
        students = await onStudentsReload();
        showToast('Transaction deleted', 'success');
        renderHistory(body);
      } catch (err) {
        showToast(err.message || 'Could not delete', 'error');
      }
    });
  });
}
