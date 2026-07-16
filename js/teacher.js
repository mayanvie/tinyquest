import {
  initDb, getStudents, getOrCreateSession, getAttendanceForSession, setAttendance,
  addPointTransaction, getQuests, createQuest, completeQuestForStudent,
  getShopItems, saveShopItem, deleteShopItem, createStudent,
} from './db.js';
import { QUICK_POINT_ACTIONS, ITEM_CATEGORIES } from './config.js';
import {
  requireTeacher, todayISO, showToast, escapeHtml, isDemoModeBadge, clearSession, formatDate,
} from './app.js';
import { renderAvatar } from './avatar.js';

const NAV = [
  { id: 'attendance', label: 'Điểm danh', icon: '📋' },
  { id: 'points', label: 'Điểm số', icon: '⭐' },
  { id: 'quest', label: 'Quest', icon: '🎯' },
  { id: 'shop', label: 'Cửa hàng', icon: '🛍️' },
  { id: 'settings', label: 'Cài đặt lớp', icon: '⚙️' },
];

const cls = requireTeacher();
if (!cls) throw new Error('no access');

let students = [];
let session = null;
let records = {};
let activeStudentCard = null;
let currentView = 'attendance';

await initDb();
await loadStudents();
initShell();
renderView(location.hash.slice(1) || 'attendance');

window.addEventListener('hashchange', () => renderView(location.hash.slice(1) || 'attendance'));

document.getElementById('btn-logout').addEventListener('click', () => {
  clearSession();
  window.location.href = 'index.html';
});

document.getElementById('nav-toggle').addEventListener('click', () => {
  document.getElementById('teacher-sidebar').classList.toggle('open');
});

async function loadStudents() {
  students = await getStudents(cls.id);
}

function initShell() {
  document.getElementById('sidebar-class').innerHTML = `
    <div class="sidebar-class-name">${escapeHtml(cls.name)}</div>
    <div class="sidebar-class-code">Mã: <strong>${escapeHtml(cls.class_code)}</strong> ${isDemoModeBadge()}</div>
  `;

  document.getElementById('sidebar-nav').innerHTML = NAV.map((n) => `
    <a href="#${n.id}" class="sidebar-link" data-view="${n.id}">
      <span>${n.icon}</span> ${n.label}
    </a>
  `).join('');
}

function setActiveNav(view) {
  currentView = view;
  document.querySelectorAll('.sidebar-link').forEach((a) => {
    a.classList.toggle('active', a.dataset.view === view);
  });
  const item = NAV.find((n) => n.id === view);
  document.getElementById('teacher-topbar').innerHTML = `
    <h2>${item?.icon || ''} ${item?.label || view}</h2>
  `;
  document.getElementById('teacher-sidebar').classList.remove('open');
}

async function renderView(view) {
  if (!NAV.some((n) => n.id === view)) view = 'attendance';
  location.hash = view;
  setActiveNav(view);
  const root = document.getElementById('teacher-content');
  activeStudentCard = null;

  switch (view) {
    case 'attendance': await renderAttendance(root); break;
    case 'points': renderPoints(root); break;
    case 'quest': await renderQuest(root); break;
    case 'shop': await renderShop(root); break;
    case 'settings': renderSettings(root); break;
  }
}

// ─── ĐIỂM DANH ───
async function renderAttendance(root) {
  root.innerHTML = `
    <div class="panel-toolbar">
      <div class="input-group compact">
        <label>Ngày</label>
        <input type="date" id="att-date" value="${todayISO()}" />
      </div>
      <div class="input-group compact">
        <label>Buổi</label>
        <input type="text" id="att-label" placeholder="Buổi sáng" />
      </div>
      <button class="btn btn-sm btn-primary" id="att-reload">Tải</button>
      <button class="btn btn-sm btn-ghost" id="att-all-present">✓ Tất cả</button>
    </div>
    <div class="stats-row" id="att-stats"></div>
    <div class="student-grid" id="att-grid"></div>
  `;

  document.getElementById('att-reload').onclick = () => loadAttendance();
  document.getElementById('att-all-present').onclick = markAllPresent;
  document.getElementById('att-date').onchange = loadAttendance;
  await loadAttendance();
}

async function loadAttendance() {
  const date = document.getElementById('att-date').value;
  const label = document.getElementById('att-label')?.value?.trim() || '';
  session = await getOrCreateSession(cls.id, date, label);
  const recs = await getAttendanceForSession(session.id);
  records = {};
  recs.forEach((r) => { records[r.student_id] = r.status; });
  paintAttendanceGrid();
}

function paintAttendanceGrid() {
  const grid = document.getElementById('att-grid');
  if (!grid) return;

  grid.innerHTML = students.map((s) => {
    const st = records[s.id];
    const cls2 = st === 'present' ? 'card-present' : st === 'absent' ? 'card-absent' : st === 'late' ? 'card-late' : '';
    const badge = st === 'present' ? '✓' : st === 'absent' ? '✗' : st === 'late' ? '⏰' : '';
    return `
      <div class="student-mini-card ${cls2}" data-sid="${s.id}" data-mode="att">
        <div class="mini-av" id="av-att-${s.id}"></div>
        <div class="mini-name">${escapeHtml(s.name)}</div>
        <div class="mini-badge">${badge}</div>
        <div class="inline-actions hidden" id="act-att-${s.id}">
          <button class="quick-btn present" data-st="present">✓</button>
          <button class="quick-btn absent" data-st="absent">✗</button>
          <button class="quick-btn late" data-st="late">⏰</button>
        </div>
      </div>
    `;
  }).join('');

  students.forEach((s) => renderAvatar(document.getElementById(`av-att-${s.id}`), s.avatar_config, { size: 64, showShadow: false }));

  grid.querySelectorAll('.student-mini-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.quick-btn')) return;
      toggleCardActions(card, 'att');
    });
    card.querySelectorAll('.quick-btn').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const sid = card.dataset.sid;
        const st = btn.dataset.st;
        records[sid] = st;
        await setAttendance(session.id, sid, st);
        paintAttendanceGrid();
        updateAttStats();
        showToast('Đã lưu điểm danh', 'success');
      });
    });
  });
  updateAttStats();
}

function updateAttStats() {
  const el = document.getElementById('att-stats');
  if (!el) return;
  const p = Object.values(records).filter((s) => s === 'present' || s === 'late').length;
  const a = Object.values(records).filter((s) => s === 'absent').length;
  el.innerHTML = `<span class="stat-pill present">✓ ${p}</span><span class="stat-pill absent">✗ ${a}</span><span class="stat-pill">${students.length - Object.keys(records).length} chưa chọn</span>`;
}

async function markAllPresent() {
  for (const s of students) {
    records[s.id] = 'present';
    await setAttendance(session.id, s.id, 'present');
  }
  paintAttendanceGrid();
  showToast('Tất cả có mặt!', 'success');
}

// ─── ĐIỂM SỐ ───
function renderPoints(root) {
  root.innerHTML = `<div class="student-grid" id="pts-grid"></div><div id="pts-actions-panel" class="actions-panel hidden"></div>`;
  paintPointsGrid();
}

function paintPointsGrid() {
  const grid = document.getElementById('pts-grid');
  grid.innerHTML = students.map((s) => `
    <div class="student-mini-card" data-sid="${s.id}" data-mode="pts">
      <div class="mini-av" id="av-pts-${s.id}"></div>
      <div class="mini-name">${escapeHtml(s.name)}</div>
      <div class="mini-points">⭐ ${s.total_points}</div>
    </div>
  `).join('');

  students.forEach((s) => renderAvatar(document.getElementById(`av-pts-${s.id}`), s.avatar_config, { size: 64, showShadow: false }));

  grid.querySelectorAll('.student-mini-card').forEach((card) => {
    card.addEventListener('click', () => openPointsPanel(card.dataset.sid));
  });
}

function openPointsPanel(studentId) {
  const student = students.find((s) => s.id === studentId);
  const panel = document.getElementById('pts-actions-panel');
  panel.classList.remove('hidden');

  document.querySelectorAll('.student-mini-card[data-mode="pts"]').forEach((c) => {
    c.classList.toggle('card-selected', c.dataset.sid === studentId);
  });

  panel.innerHTML = `
    <div class="actions-panel-head">
      <strong>${escapeHtml(student.name)}</strong>
      <span>⭐ ${student.total_points} điểm</span>
    </div>
    <div class="quick-actions-row">
      ${QUICK_POINT_ACTIONS.map((a) => `
        <button class="btn btn-sm ${a.amount < 0 ? 'btn-coral' : 'btn-primary'}" data-action="${a.id}">
          ${a.label} ${a.amount > 0 ? '+' : ''}${a.amount}
        </button>
      `).join('')}
    </div>
  `;

  panel.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const action = QUICK_POINT_ACTIONS.find((a) => a.id === btn.dataset.action);
      await addPointTransaction(studentId, cls.id, action.amount, action.label.replace(/^[^\s]+\s/, ''), action.category);
      await loadStudents();
      paintPointsGrid();
      openPointsPanel(studentId);
      showToast(`${action.amount > 0 ? '+' : ''}${action.amount} điểm cho ${student.name}`, 'success');
    });
  });

  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function toggleCardActions(card, mode) {
  const sid = card.dataset.sid;
  const actId = `act-${mode}-${sid}`;
  const actions = document.getElementById(actId);
  if (!actions) return;

  if (activeStudentCard && activeStudentCard !== card) {
    activeStudentCard.querySelector('.inline-actions')?.classList.add('hidden');
    activeStudentCard.classList.remove('card-selected');
  }

  const isOpen = !actions.classList.contains('hidden');
  actions.classList.toggle('hidden', isOpen);
  card.classList.toggle('card-selected', !isOpen);
  activeStudentCard = isOpen ? null : card;
}

// ─── QUEST ───
async function renderQuest(root) {
  const quests = await getQuests(cls.id);
  root.innerHTML = `
    <div class="two-col-panels">
      <section class="card">
        <h3 class="panel-title">🎯 Quest đang mở</h3>
        <div id="quest-list">${quests.length ? '' : '<p class="empty-msg">Chưa có quest nào.</p>'}</div>
      </section>
      <section class="card">
        <h3 class="panel-title">➕ Tạo quest mới</h3>
        <form id="quest-form" class="stack-form">
          <div class="input-group"><label>Tên quest</label><input name="title" required placeholder="Phát biểu 3 lần..." /></div>
          <div class="input-group"><label>Mô tả</label><input name="description" placeholder="Chi tiết..." /></div>
          <div class="input-group"><label>Điểm thưởng</label><input name="reward" type="number" min="1" value="10" required /></div>
          <button type="submit" class="btn btn-primary">Tạo quest</button>
        </form>
      </section>
    </div>
  `;

  const list = document.getElementById('quest-list');
  if (quests.length) {
    list.innerHTML = quests.map((q) => `
      <div class="quest-card">
        <div class="quest-info">
          <strong>${escapeHtml(q.title)}</strong>
          <span class="quest-pts">+${q.reward_points} ⭐</span>
          ${q.description ? `<p>${escapeHtml(q.description)}</p>` : ''}
        </div>
        <div class="quest-verify">
          <label class="picker-label">Xác nhận học sinh:</label>
          <select class="quest-student-select" data-qid="${q.id}">
            <option value="">— Chọn —</option>
            ${students.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}
          </select>
          <button class="btn btn-sm btn-primary quest-confirm" data-qid="${q.id}">Xác nhận ✓</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.quest-confirm').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const qid = btn.dataset.qid;
        const sel = list.querySelector(`select[data-qid="${qid}"]`);
        if (!sel.value) { showToast('Chọn học sinh trước'); return; }
        const s = students.find((x) => x.id === sel.value);
        await completeQuestForStudent(qid, sel.value, cls.id);
        await loadStudents();
        showToast(`Đã thưởng quest cho ${s.name}!`, 'success');
      });
    });
  }

  document.getElementById('quest-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await createQuest(cls.id, fd.get('title'), fd.get('description'), Number(fd.get('reward')));
    showToast('Đã tạo quest!', 'success');
    renderView('quest');
  };
}

// ─── CỬA HÀNG GV ───
async function renderShop(root) {
  const items = await getShopItems(cls.id);
  root.innerHTML = `
    <div class="panel-toolbar">
      <button class="btn btn-primary" id="add-item-btn">+ Thêm vật phẩm</button>
    </div>
    <div class="shop-grid" id="shop-grid"></div>
    <div id="shop-form-panel" class="card hidden" style="margin-top:1rem"></div>
  `;

  paintShopGrid(items);

  document.getElementById('add-item-btn').onclick = () => showShopForm(null);

  async function paintShopGrid(items) {
    const grid = document.getElementById('shop-grid');
    grid.innerHTML = items.map((item) => `
      <div class="shop-item-card">
        <div class="shop-item-icon">${item.icon || '🎁'}</div>
        <div class="shop-item-name">${escapeHtml(item.name)}</div>
        <div class="shop-item-price">⭐ ${item.price}</div>
        <div class="shop-item-cat">${ITEM_CATEGORIES.find((c) => c.id === item.category)?.label || item.category}</div>
        <div class="shop-item-actions">
          <button class="btn btn-sm btn-ghost edit-item" data-id="${item.id}">Sửa</button>
          <button class="btn btn-sm btn-coral del-item" data-id="${item.id}">Xóa</button>
        </div>
      </div>
    `).join('') || '<p class="empty-msg">Chưa có vật phẩm.</p>';

    grid.querySelectorAll('.edit-item').forEach((b) => b.onclick = () => showShopForm(items.find((i) => i.id === b.dataset.id)));
    grid.querySelectorAll('.del-item').forEach((b) => b.onclick = async () => {
      if (confirm('Xóa vật phẩm này?')) {
        await deleteShopItem(b.dataset.id);
        renderView('shop');
        showToast('Đã xóa', 'success');
      }
    });
  }

  function showShopForm(item) {
    const panel = document.getElementById('shop-form-panel');
    panel.classList.remove('hidden');
    panel.innerHTML = `
      <h3>${item ? 'Sửa' : 'Thêm'} vật phẩm</h3>
      <form id="item-form" class="stack-form">
        <div class="input-group"><label>Tên</label><input name="name" required value="${item ? escapeHtml(item.name) : ''}" /></div>
        <div class="input-group"><label>Giá (điểm)</label><input name="price" type="number" min="1" required value="${item?.price || 30}" /></div>
        <div class="input-group"><label>Loại</label>
          <select name="category">${ITEM_CATEGORIES.map((c) => `<option value="${c.id}" ${item?.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
        </div>
        <div class="input-group"><label>Icon (emoji)</label><input name="icon" value="${item?.icon || '🎁'}" /></div>
        <button type="submit" class="btn btn-primary">Lưu</button>
        <button type="button" class="btn btn-ghost" id="cancel-item">Hủy</button>
      </form>
    `;
    document.getElementById('cancel-item').onclick = () => panel.classList.add('hidden');
    document.getElementById('item-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const cat = fd.get('category');
      const slotMap = { outfit: 'body', accessory: 'accessory', pet: 'pet', tool: 'tool' };
      await saveShopItem(cls.id, {
        id: item?.id,
        name: fd.get('name'),
        price: Number(fd.get('price')),
        category: cat,
        slot: slotMap[cat] || 'body',
        icon: fd.get('icon'),
        sprite_config: item?.sprite_config || {},
      });
      panel.classList.add('hidden');
      renderView('shop');
      showToast('Đã lưu vật phẩm', 'success');
    };
  }
}

// ─── CÀI ĐẶT ───
function renderSettings(root) {
  root.innerHTML = `
    <div class="card" style="max-width:480px">
      <h3 class="panel-title">⚙️ Thông tin lớp</h3>
      <p><strong>Tên lớp:</strong> ${escapeHtml(cls.name)}</p>
      <p><strong>Mã lớp:</strong> <code>${escapeHtml(cls.class_code)}</code></p>
      <p><strong>Số học sinh:</strong> ${students.length}</p>
      <hr style="border:none;border-top:2px dashed var(--border);margin:1rem 0" />
      <h3 class="panel-title">➕ Thêm học sinh</h3>
      <form id="add-student-form" class="stack-form">
        <div class="input-group"><label>Tên</label><input name="name" required /></div>
        <div class="input-group"><label>Mã HS</label><input name="code" required placeholder="VD: AB01" /></div>
        <button type="submit" class="btn btn-primary">Thêm</button>
      </form>
    </div>
  `;

  document.getElementById('add-student-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await createStudent(cls.id, fd.get('name'), fd.get('code'));
    await loadStudents();
    showToast('Đã thêm học sinh!', 'success');
    e.target.reset();
    renderSettings(root);
  };
}