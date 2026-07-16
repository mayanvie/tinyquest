import {
  initDb, getStudent, updateStudentAvatar, getShopItems,
  getStudentInventory, purchaseItem, equipItem, getPointHistory,
} from './db.js';
import { ITEM_CATEGORIES } from './config.js';
import { requireStudent, showToast, escapeHtml, formatDateTime, clearSession } from './app.js';
import { renderAvatar, createAvatarPicker } from './avatar.js';

const ctx = requireStudent();
if (!ctx) throw new Error('no access');

const { class: cls, student: initialStudent } = ctx;
let student = initialStudent;
let currentTab = 'profile';
let shopCategory = 'all';

const TABS = [
  { id: 'profile', label: 'Hồ sơ', icon: '🏠' },
  { id: 'shop', label: 'Cửa hàng', icon: '🛍️' },
  { id: 'history', label: 'Lịch sử', icon: '📜' },
];

await initDb();
initTabbar();
renderTab('profile');

function initTabbar() {
  document.getElementById('student-header').innerHTML = `
    <div class="student-header-inner">
      <span class="student-class-name">${escapeHtml(cls.name)}</span>
      <button type="button" class="btn-logout-student" id="stu-logout">Thoát</button>
    </div>
  `;

  document.getElementById('student-tabbar').innerHTML = TABS.map((t) => `
    <button type="button" class="tabbar-btn" data-tab="${t.id}">
      <span class="tabbar-icon">${t.icon}</span>
      <span class="tabbar-label">${t.label}</span>
    </button>
  `).join('');

  document.getElementById('student-tabbar').querySelectorAll('.tabbar-btn').forEach((btn) => {
    btn.addEventListener('click', () => renderTab(btn.dataset.tab));
  });

  document.getElementById('stu-logout').addEventListener('click', () => {
    clearSession();
    window.location.href = 'index.html';
  });
}

async function refreshStudent() {
  student = await getStudent(student.id);
}

function setActiveTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.tabbar-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
}

async function renderTab(tab) {
  setActiveTab(tab);
  const view = document.getElementById('student-view');
  await refreshStudent();

  switch (tab) {
    case 'profile': renderProfile(view); break;
    case 'shop': await renderShop(view); break;
    case 'history': await renderHistory(view); break;
  }
}

function renderProfile(view) {
  const cfg = student.avatar_config;
  const equipped = [
    cfg.accessory && cfg.accessory !== 'none' ? '🎀' : null,
    cfg.pet && cfg.pet !== 'none' ? '🐾' : null,
    cfg.outfit ? '👕' : null,
  ].filter(Boolean);

  view.innerHTML = `
    <section class="student-profile">
      <div class="avatar-hero">
        <div class="equip-orbit">
          ${equipped.map((e) => `<span class="orbit-item">${e}</span>`).join('')}
        </div>
        <div class="avatar-stage-large" id="hero-avatar"></div>
      </div>

      <h1 class="student-name-large">${escapeHtml(student.name)}</h1>
      <div class="points-display">⭐ <span id="pts-big">${student.total_points}</span> điểm</div>

      <div class="student-main-btns">
        <button class="btn btn-primary btn-lg" data-go="shop">🛍️ Cửa hàng</button>
        <button class="btn btn-ghost btn-lg" data-go="history">📜 Lịch sử điểm</button>
      </div>

      <details class="customize-panel card">
        <summary>🎨 Tùy biến nhân vật</summary>
        <div id="avatar-picker" style="margin-top:1rem"></div>
        <button id="save-avatar" class="btn btn-primary btn-block" style="margin-top:0.75rem">Lưu ngoại hình</button>
      </details>
    </section>
  `;

  renderAvatar(document.getElementById('hero-avatar'), cfg, { size: 220 });

  let draft = { ...cfg };
  createAvatarPicker(document.getElementById('avatar-picker'), draft, (c) => {
    draft = c;
    renderAvatar(document.getElementById('hero-avatar'), draft, { size: 220 });
  });

  document.getElementById('save-avatar').onclick = async () => {
    student = await updateStudentAvatar(student.id, draft);
    showToast('Đã lưu avatar! ✨', 'success');
    renderTab('profile');
  };

  view.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => renderTab(btn.dataset.go));
  });
}

async function renderShop(view) {
  const [items, owned] = await Promise.all([
    getShopItems(cls.id),
    getStudentInventory(student.id),
  ]);
  const ownedIds = new Set(owned.map((i) => i.id));

  view.innerHTML = `
    <section class="student-shop">
      <div class="shop-points-bar">
        <span>Điểm của bạn</span>
        <strong>⭐ ${student.total_points}</strong>
      </div>

      <div class="shop-tabs">
        <button class="shop-tab ${shopCategory === 'all' ? 'active' : ''}" data-cat="all">Tất cả</button>
        ${ITEM_CATEGORIES.map((c) => `
          <button class="shop-tab ${shopCategory === c.id ? 'active' : ''}" data-cat="${c.id}">${c.icon} ${c.label}</button>
        `).join('')}
      </div>

      <div class="shop-grid student-shop-grid" id="stu-shop-grid"></div>
    </section>
  `;

  function paint() {
    const filtered = shopCategory === 'all' ? items : items.filter((i) => i.category === shopCategory);
    const grid = document.getElementById('stu-shop-grid');
    grid.innerHTML = filtered.map((item) => {
      const has = ownedIds.has(item.id);
      const canBuy = student.total_points >= item.price;
      return `
        <div class="shop-item-card student-item">
          <div class="shop-item-icon">${item.icon || '🎁'}</div>
          <div class="shop-item-name">${escapeHtml(item.name)}</div>
          <div class="shop-item-price">⭐ ${item.price}</div>
          ${has
            ? `<button class="btn btn-sm btn-primary equip-btn" data-id="${item.id}">Trang bị</button>`
            : `<button class="btn btn-sm ${canBuy ? 'btn-primary' : 'btn-ghost'} buy-btn" data-id="${item.id}" ${canBuy ? '' : 'disabled'}>${canBuy ? 'Mua' : 'Chưa đủ'}</button>`
          }
        </div>
      `;
    }).join('') || '<p class="empty-msg">Không có vật phẩm.</p>';

    grid.querySelectorAll('.buy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await purchaseItem(student.id, btn.dataset.id, cls.id);
          showToast('Mua thành công! 🎉', 'success');
          await renderShop(view);
        } catch (e) { showToast(e.message); }
      });
    });

    grid.querySelectorAll('.equip-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const item = items.find((i) => i.id === btn.dataset.id);
        await equipItem(student.id, item);
        showToast('Đã trang bị! ✨', 'success');
        renderTab('profile');
      });
    });
  }

  view.querySelectorAll('.shop-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      shopCategory = tab.dataset.cat;
      view.querySelectorAll('.shop-tab').forEach((t) => t.classList.toggle('active', t.dataset.cat === shopCategory));
      paint();
    });
  });

  paint();
}

async function renderHistory(view) {
  const txs = await getPointHistory(student.id);
  view.innerHTML = `
    <section class="student-history">
      <h2 class="section-title">📜 Lịch sử điểm</h2>
      <div class="history-list">
        ${txs.length ? txs.map((t) => `
          <div class="history-item ${t.amount >= 0 ? 'plus' : 'minus'}">
            <div class="history-amount">${t.amount > 0 ? '+' : ''}${t.amount} ⭐</div>
            <div class="history-detail">
              <div>${escapeHtml(t.reason)}</div>
              <div class="history-time">${formatDateTime(t.created_at)}</div>
            </div>
          </div>
        `).join('') : '<p class="empty-msg">Chưa có lịch sử điểm.</p>'}
      </div>
    </section>
  `;
}