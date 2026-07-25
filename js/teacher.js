import {
  initDb, getStudents, getOrCreateSession, getAttendanceForSession, setAttendance,
  getQuests, createQuest, completeQuestForStudent,
  getShopItems, saveShopItem, deleteShopItem, createStudent,
} from './db.js';
import { ITEM_CATEGORIES } from './config.js';
import { initPointsUI, renderPointsPage } from './points-ui.js';
import { emptyState } from './mascot.js';
import { flatItemIcon } from './ui-effects.js';
import { icon } from './icons.js';
import {
  requireTeacher, todayISO, showToast, escapeHtml, isDemoModeBadge, clearSession, formatDate,
} from './app.js';
import { renderAvatar } from './avatar.js?v=16';

const NAV = [
  { id: 'attendance', label: 'Attendance', icon: 'attendance' },
  { id: 'points', label: 'Points', icon: 'points' },
  { id: 'quest', label: 'Quests', icon: 'quest' },
  { id: 'shop', label: 'Shop', icon: 'shop' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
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
initPointsUI({
  cls,
  students,
  onStudentsReload: loadStudents,
});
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
  return students;
}

function initShell() {
  document.getElementById('sidebar-class').innerHTML = `
    <div class="sidebar-class-name">${escapeHtml(cls.name)}</div>
    <div class="sidebar-class-code">Code: <strong>${escapeHtml(cls.class_code)}</strong> ${isDemoModeBadge()}</div>
  `;

  document.getElementById('sidebar-nav').innerHTML = NAV.map((n) => `
    <a href="#${n.id}" class="sidebar-link" data-view="${n.id}">
      <span class="nav-icon">${icon(n.icon, 20)}</span>
      <span>${n.label}</span>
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
    <h2><span class="nav-icon">${icon(item?.icon || 'school', 24)}</span> ${item?.label || view}</h2>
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

// â”€â”€â”€ ÄIá»‚M DANH â”€â”€â”€
async function renderAttendance(root) {
  root.innerHTML = `
    <div class="panel-toolbar">
      <div class="input-group compact">
        <label>NgÃ y</label>
        <input type="date" id="att-date" value="${todayISO()}" />
      </div>
      <div class="input-group compact">
        <label>Buá»•i</label>
        <input type="text" id="att-label" placeholder="Buá»•i sÃ¡ng" />
      </div>
      <button class="btn btn-sm btn-primary" id="att-reload">Táº£i</button>
      <button class="btn btn-sm btn-ghost" id="att-all-present">âœ“ Táº¥t cáº£</button>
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
    const badge = st === 'present' ? icon('check', 16) : st === 'absent' ? icon('absent', 16) : st === 'late' ? icon('late', 16) : '';
    return `
      <div class="student-mini-card ${cls2}" data-sid="${s.id}" data-mode="att">
        <div class="mini-av" id="av-att-${s.id}"></div>
        <div class="mini-name">${escapeHtml(s.name)}</div>
        <div class="mini-badge">${badge}</div>
        <div class="inline-actions hidden" id="act-att-${s.id}">
          <button class="quick-btn present" data-st="present" title="Present">${icon('check', 18)}</button>
          <button class="quick-btn absent" data-st="absent" title="Absent">${icon('absent', 18)}</button>
          <button class="quick-btn late" data-st="late" title="Late">${icon('late', 18)}</button>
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
        showToast('ÄÃ£ lÆ°u Ä‘iá»ƒm danh', 'success');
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
  el.innerHTML = `<span class="stat-pill present">${icon('check', 14)} ${p}</span><span class="stat-pill absent">${icon('absent', 14)} ${a}</span><span class="stat-pill">${students.length - Object.keys(records).length} left</span>`;
}

async function markAllPresent() {
  for (const s of students) {
    records[s.id] = 'present';
    await setAttendance(session.id, s.id, 'present');
  }
  paintAttendanceGrid();
  showToast('Táº¥t cáº£ cÃ³ máº·t!', 'success');
}

// â”€â”€â”€ ÄIá»‚M Sá» â”€â”€â”€
async function renderPoints(root) {
  initPointsUI({ cls, students, onStudentsReload: loadStudents });
  await renderPointsPage(root);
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

// â”€â”€â”€ QUEST â”€â”€â”€
async function renderQuest(root) {
  const quests = await getQuests(cls.id);
  root.innerHTML = `
    <div class="two-col-panels">
      <section class="card">
        <h3 class="panel-title"><span class="inline-icon">${icon('quest', 20)}</span> Open quests</h3>
        <div id="quest-list">${quests.length ? '' : emptyState('ChÆ°a cÃ³ quest nÃ o â€” táº¡o quest má»›i bÃªn cáº¡nh nhÃ©!', 'empty')}</div>
      </section>
      <section class="card">
        <h3 class="panel-title"><span class="inline-icon">${icon('plus', 20)}</span> New quest</h3>
        <form id="quest-form" class="stack-form">
          <div class="input-group"><label>TÃªn quest</label><input name="title" required placeholder="PhÃ¡t biá»ƒu 3 láº§n..." /></div>
          <div class="input-group"><label>MÃ´ táº£</label><input name="description" placeholder="Chi tiáº¿t..." /></div>
          <div class="input-group"><label>Äiá»ƒm thÆ°á»Ÿng</label><input name="reward" type="number" min="1" value="10" required /></div>
          <button type="submit" class="btn btn-primary">Táº¡o quest</button>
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
          <span class="quest-pts">+${q.reward_points} <span class="inline-icon">${icon('points', 14)}</span></span>
          ${q.description ? `<p>${escapeHtml(q.description)}</p>` : ''}
        </div>
        <div class="quest-verify">
          <label class="picker-label">XÃ¡c nháº­n há»c sinh:</label>
          <select class="quest-student-select" data-qid="${q.id}">
            <option value="">â€” Chá»n â€”</option>
            ${students.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('')}
          </select>
          <button class="btn btn-sm btn-primary quest-confirm" data-qid="${q.id}">XÃ¡c nháº­n âœ“</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.quest-confirm').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const qid = btn.dataset.qid;
        const sel = list.querySelector(`select[data-qid="${qid}"]`);
        if (!sel.value) { showToast('Chá»n há»c sinh trÆ°á»›c'); return; }
        const s = students.find((x) => x.id === sel.value);
        await completeQuestForStudent(qid, sel.value, cls.id);
        await loadStudents();
        showToast(`ÄÃ£ thÆ°á»Ÿng quest cho ${s.name}!`, 'success');
      });
    });
  }

  document.getElementById('quest-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await createQuest(cls.id, fd.get('title'), fd.get('description'), Number(fd.get('reward')));
    showToast('ÄÃ£ táº¡o quest!', 'success');
    renderView('quest');
  };
}

// â”€â”€â”€ Cá»¬A HÃ€NG GV â”€â”€â”€
async function renderShop(root) {
  const items = await getShopItems(cls.id);
  root.innerHTML = `
    <div class="panel-toolbar">
      <button class="btn btn-primary" id="add-item-btn">+ ThÃªm váº­t pháº©m</button>
    </div>
    <div class="shop-grid" id="shop-grid"></div>
    <div id="shop-form-panel" class="card hidden" style="margin-top:1rem"></div>
  `;

  paintShopGrid(items);

  document.getElementById('add-item-btn').onclick = () => showShopForm(null);

  async function paintShopGrid(items) {
    const grid = document.getElementById('shop-grid');
    grid.innerHTML = items.map((item, idx) => `
      <div class="shop-item-card">
        <div class="shop-item-icon-wrap">${flatItemIcon(item.icon || 'ðŸŽ', idx)}</div>
        <div class="shop-item-name">${escapeHtml(item.name)}</div>
        <div class="shop-item-price"><span class="inline-icon">${icon('points', 16)}</span> ${item.price}</div>
        <div class="shop-item-cat">${ITEM_CATEGORIES.find((c) => c.id === item.category)?.label || item.category}</div>
        <div class="shop-item-actions">
          <button class="btn btn-sm btn-ghost edit-item" data-id="${item.id}">Sá»­a</button>
          <button class="btn btn-sm btn-coral del-item" data-id="${item.id}">XÃ³a</button>
        </div>
      </div>
    `).join('') || emptyState('ChÆ°a cÃ³ váº­t pháº©m â€” thÃªm mÃ³n má»›i cho cá»­a hÃ ng!', 'empty');

    grid.querySelectorAll('.edit-item').forEach((b) => b.onclick = () => showShopForm(items.find((i) => i.id === b.dataset.id)));
    grid.querySelectorAll('.del-item').forEach((b) => b.onclick = async () => {
      if (confirm('XÃ³a váº­t pháº©m nÃ y?')) {
        await deleteShopItem(b.dataset.id);
        renderView('shop');
        showToast('ÄÃ£ xÃ³a', 'success');
      }
    });
  }

  function showShopForm(item) {
    const panel = document.getElementById('shop-form-panel');
    panel.classList.remove('hidden');
    panel.innerHTML = `
      <h3>${item ? 'Sá»­a' : 'ThÃªm'} váº­t pháº©m</h3>
      <form id="item-form" class="stack-form">
        <div class="input-group"><label>TÃªn</label><input name="name" required value="${item ? escapeHtml(item.name) : ''}" /></div>
        <div class="input-group"><label>GiÃ¡ (Ä‘iá»ƒm)</label><input name="price" type="number" min="1" required value="${item?.price || 30}" /></div>
        <div class="input-group"><label>Loáº¡i</label>
          <select name="category">${ITEM_CATEGORIES.map((c) => `<option value="${c.id}" ${item?.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
        </div>
        <div class="input-group"><label>Icon key</label>
          <select name="icon">
            ${['gift', 'outfit', 'dress', 'hoodie', 'hat', 'glasses', 'accessory', 'pet', 'cat', 'bunny', 'tool', 'book', 'star']
              .map((k) => `<option value="${k}" ${(!item?.icon && k === 'gift') || item?.icon === k || item?.icon?.includes?.(k) ? 'selected' : ''}>${k}</option>`).join('')}
          </select>
        </div>
        <button type="submit" class="btn btn-primary">LÆ°u</button>
        <button type="button" class="btn btn-ghost" id="cancel-item">Há»§y</button>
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
      showToast('ÄÃ£ lÆ°u váº­t pháº©m', 'success');
    };
  }
}

// â”€â”€â”€ CÃ€I Äáº¶T â”€â”€â”€
function renderSettings(root) {
  root.innerHTML = `
    <div class="card" style="max-width:480px">
      <h3 class="panel-title"><span class="inline-icon">${icon('settings', 20)}</span> Class info</h3>
      <p><strong>Name:</strong> ${escapeHtml(cls.name)}</p>
      <p><strong>Code:</strong> <code>${escapeHtml(cls.class_code)}</code></p>
      <p><strong>Students:</strong> ${students.length}</p>
      <hr style="border:none;border-top:2px dashed var(--border);margin:1rem 0" />
      <h3 class="panel-title"><span class="inline-icon">${icon('plus', 20)}</span> Add student</h3>
      <form id="add-student-form" class="stack-form">
        <div class="input-group"><label>TÃªn</label><input name="name" required /></div>
        <div class="input-group"><label>MÃ£ HS</label><input name="code" required placeholder="VD: AB01" /></div>
        <button type="submit" class="btn btn-primary">ThÃªm</button>
      </form>
    </div>
  `;

  document.getElementById('add-student-form').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await createStudent(cls.id, fd.get('name'), fd.get('code'));
    await loadStudents();
    showToast('ÄÃ£ thÃªm há»c sinh!', 'success');
    e.target.reset();
    renderSettings(root);
  };
}