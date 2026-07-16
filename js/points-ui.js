import {
  applyBehavior, getTodayBehaviorCounts, getClassPointHistory,
  undoPointTransaction, deletePointTransaction, getWeeklyLimits, setWeeklyLimits,
} from './db.js';
import {
  getCardQuickBehaviors, getMoreBehaviors, getBehavior,
  BEHAVIOR_TIER_LABELS, UNDO_WINDOW_MS, DELETE_WINDOW_MS,
} from './config.js';
import { escapeHtml, showToast, showToastWithUndo, formatDateTime } from './app.js';
import { renderAvatar } from './avatar.js';

let cls = null;
let students = [];
let todayCounts = {};
let pointsSubView = 'grid';
let onStudentsReload = null;

export function initPointsUI(context) {
  cls = context.cls;
  students = context.students;
  onStudentsReload = context.onStudentsReload;
}

export async function renderPointsPage(root) {
  root.innerHTML = `
    <div class="points-toolbar">
      <div class="points-view-toggle">
        <button type="button" class="btn btn-sm ${pointsSubView === 'grid' ? 'btn-primary' : 'btn-ghost'}" data-sub="grid">Thẻ học sinh</button>
        <button type="button" class="btn btn-sm ${pointsSubView === 'history' ? 'btn-primary' : 'btn-ghost'}" data-sub="history">Lịch sử điểm</button>
      </div>
      <details class="limits-details">
        <summary>⚙️ Giới hạn tuần</summary>
        <form id="limits-form" class="limits-form"></form>
      </details>
    </div>
    <div id="points-body"></div>
    <div id="behavior-modal" class="modal-overlay hidden"></div>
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
  form.innerHTML = `
    <label>Phát biểu tối đa/tuần <input type="number" name="speak_up" min="0" value="${limits.speak_up ?? 10}" /></label>
    <label>Tích cực tối đa/tuần <input type="number" name="active" min="0" value="${limits.active ?? 10}" /></label>
    <button type="submit" class="btn btn-sm btn-primary">Lưu</button>
  `;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await setWeeklyLimits(cls.id, {
      speak_up: Number(fd.get('speak_up')),
      active: Number(fd.get('active')),
    });
    showToast('Đã lưu giới hạn tuần', 'success');
  };
}

async function renderGrid(body) {
  todayCounts = await getTodayBehaviorCounts(cls.id, students.map((s) => s.id));
  const quickBehaviors = getCardQuickBehaviors();

  body.innerHTML = `<div class="student-grid points-grid" id="pts-grid"></div>`;

  const grid = document.getElementById('pts-grid');
  grid.innerHTML = students.map((s) => {
    const counts = todayCounts[s.id] || {};
    const speakCount = counts.speak_up || 0;
    const countLine = speakCount > 0
      ? `<div class="daily-count">Phát biểu: ${speakCount} lần hôm nay</div>`
      : '';

    const quickBtns = quickBehaviors.map((b) => {
      const sign = b.amount > 0 ? '+' : '';
      const cls2 = b.amount > 0 ? 'pt-btn-plus' : 'pt-btn-minus';
      const amt = `${sign}${Math.abs(b.amount)}`;
      return `<button type="button" class="pt-quick-btn ${cls2}" data-sid="${s.id}" data-bid="${b.id}" title="${escapeHtml(b.label)}"><span class="pt-amt">${amt}</span><span class="pt-lbl">${escapeHtml(b.label)}</span></button>`;
    }).join('');

    return `
      <div class="student-mini-card points-card" data-sid="${s.id}">
        <div class="mini-av" id="av-pts-${s.id}"></div>
        <div class="mini-name">${escapeHtml(s.name)}</div>
        <div class="mini-points">⭐ <span id="pts-val-${s.id}">${s.total_points}</span></div>
        ${countLine}
        <div class="pt-quick-row">${quickBtns}</div>
        <button type="button" class="pt-more-btn" data-sid="${s.id}">Khác…</button>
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
  const student = students.find((s) => s.id === studentId);
  try {
    const { tx, behavior, amount, countedForPoints } = await applyBehavior(
      studentId, cls.id, behaviorId, note
    );

    students = await onStudentsReload();
    refreshCard(studentId);

    let msg;
    if (!countedForPoints && behavior.amount > 0) {
      msg = `${student.name}: ${behavior.label} (đã đạt giới hạn tuần — không cộng điểm)`;
    } else {
      const sign = amount > 0 ? '+' : '';
      msg = `${sign}${amount} ⭐ · ${student.name} · ${behavior.label}`;
    }

    showToastWithUndo(msg, async () => {
      await undoPointTransaction(tx.id);
      students = await onStudentsReload();
      refreshCard(studentId);
      showToast('Đã hoàn tác', 'success');
    }, UNDO_WINDOW_MS);

  } catch (err) {
    showToast(err.message);
  }
}

function refreshCard(studentId) {
  const student = students.find((s) => s.id === studentId);
  const valEl = document.getElementById(`pts-val-${studentId}`);
  if (valEl && student) valEl.textContent = student.total_points;

  getTodayBehaviorCounts(cls.id, [studentId]).then((counts) => {
    todayCounts[studentId] = counts[studentId] || {};
    const card = document.querySelector(`.points-card[data-sid="${studentId}"]`);
    if (!card) return;
    const speakCount = todayCounts[studentId].speak_up || 0;
    let countEl = card.querySelector('.daily-count');
    if (speakCount > 0) {
      const html = `Phát biểu: ${speakCount} lần hôm nay`;
      if (countEl) countEl.textContent = html;
      else {
        const div = document.createElement('div');
        div.className = 'daily-count';
        div.textContent = html;
        card.querySelector('.mini-points').after(div);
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
        <strong>Khác… — ${escapeHtml(student.name)}</strong>
        <button type="button" class="modal-close" aria-label="Đóng">✕</button>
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
          <label>Lý do cụ thể (bắt buộc)</label>
          <textarea id="reason-input" rows="2" placeholder="Mô tả vi phạm..."></textarea>
          <button type="button" class="btn btn-coral btn-sm" id="reason-confirm">Xác nhận trừ điểm</button>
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
        document.getElementById('reason-box').classList.remove('hidden');
        document.getElementById('reason-input').focus();
        return;
      }
      closeModal();
      handleBehavior(studentId, bid);
    });
  });

  document.getElementById('reason-confirm').onclick = () => {
    const note = document.getElementById('reason-input').value.trim();
    if (!note) { showToast('Vui lòng nhập lý do cụ thể'); return; }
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
  const txs = await getClassPointHistory(cls.id, 60);
  const studentMap = Object.fromEntries(students.map((s) => [s.id, s.name]));
  const now = Date.now();

  body.innerHTML = `
    <div class="history-teacher-list">
      ${txs.length ? txs.map((t) => {
        const age = now - new Date(t.created_at).getTime();
        const canDelete = age <= DELETE_WINDOW_MS;
        const name = t.student_name || studentMap[t.student_id] || 'Học sinh';
        const capped = t.counted_for_points === false;
        return `
          <div class="history-item ${t.amount >= 0 ? 'plus' : 'minus'} ${capped ? 'capped' : ''}">
            <div class="history-amount">${t.amount > 0 ? '+' : ''}${t.amount} ⭐</div>
            <div class="history-detail">
              <div><strong>${escapeHtml(name)}</strong> — ${escapeHtml(t.reason)}</div>
              <div class="history-time">${formatDateTime(t.created_at)}${capped ? ' · không cộng điểm (giới hạn tuần)' : ''}</div>
            </div>
            ${canDelete ? `<button type="button" class="btn btn-sm btn-ghost hist-del" data-tid="${t.id}">Xóa</button>` : ''}
          </div>
        `;
      }).join('') : '<p class="empty-msg">Chưa có lịch sử điểm.</p>'}
    </div>
    <p class="hint">Chỉ xóa được giao dịch trong ${DELETE_WINDOW_MS / 60000} phút gần nhất.</p>
  `;

  body.querySelectorAll('.hist-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await deletePointTransaction(btn.dataset.tid);
      students = await onStudentsReload();
      showToast('Đã xóa giao dịch', 'success');
      renderHistory(body);
    });
  });
}