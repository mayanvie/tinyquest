import {
  initDb, getStudent, updateStudentAvatar, getShopItems,
  getStudentInventory, purchaseItem, equipItem, getPointHistory,
} from './db.js';
import { ITEM_CATEGORIES } from './config.js';
import { requireStudent, showToast, escapeHtml, formatDateTime, clearSession } from './app.js';
import { renderAvatar, createAvatarPicker } from './avatar.js?v=33';
import { emptyState } from './mascot.js?v=33';
import { scenePreviewSvg } from './scenes.js?v=33';
import { animatePointsValue, sparkleElement, flatItemIcon } from './ui-effects.js';
import { icon } from './icons.js';

const ctx = requireStudent();
if (!ctx) throw new Error('no access');

const { class: cls, student: initialStudent } = ctx;
let student = initialStudent;
let currentTab = 'profile';
let shopCategory = 'all';

const TABS = [
  { id: 'profile', label: 'Profile', icon: 'profile' },
  { id: 'shop', label: 'Shop', icon: 'shop' },
  { id: 'history', label: 'History', icon: 'history' },
];

await initDb();
initTabbar();
renderTab('profile');

function initTabbar() {
  document.getElementById('student-header').innerHTML = `
    <div class="student-header-inner">
      <span class="student-class-name">${escapeHtml(cls.name)}</span>
      <button type="button" class="btn-logout-student" id="stu-logout">Log out</button>
    </div>
  `;

  document.getElementById('student-tabbar').innerHTML = TABS.map((t) => `
    <button type="button" class="tabbar-btn" data-tab="${t.id}">
      <span class="tabbar-icon">${icon(t.icon, 22)}</span>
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
    case 'profile': await renderProfile(view); break;
    case 'shop': await renderShop(view); break;
    case 'history': await renderHistory(view); break;
  }
}

async function renderProfile(view) {
  const cfg = student.avatar_config || { pose: 'idle' };
  const inv = await getStudentInventory(student.id);
  const ownedBackgrounds = inv
    .filter((i) => i.category === 'background' || i.slot === 'background')
    .map((i) => i.sprite_config?.background)
    .filter(Boolean);

  view.innerHTML = `
    <section class="student-profile">
      <div class="avatar-hero">
        <div class="avatar-stage-large" id="hero-avatar"></div>
      </div>

      <h1 class="student-name-large">${escapeHtml(student.name)}</h1>
      <div class="points-display"><span class="inline-icon">${icon('points', 22)}</span> <span id="pts-big" class="points-hero-val">${student.total_points}</span> pts</div>

      <div class="student-main-btns">
        <button class="btn btn-primary btn-lg" data-go="shop"><span class="inline-icon">${icon('shop', 20)}</span> Shop</button>
        <button class="btn btn-ghost btn-lg" data-go="history"><span class="inline-icon">${icon('history', 20)}</span> History</button>
      </div>

      <details class="customize-panel card" open>
        <summary>Customize avatar</summary>
        <div id="avatar-picker" style="margin-top:1rem"></div>
        <button id="save-avatar" class="btn btn-primary btn-block" style="margin-top:0.75rem">Save look</button>
      </details>
    </section>
  `;

  renderAvatar(document.getElementById('hero-avatar'), cfg, { size: 200 });

  let draft = { ...cfg };
  createAvatarPicker(document.getElementById('avatar-picker'), draft, (c) => {
    draft = c;
    renderAvatar(document.getElementById('hero-avatar'), draft, { size: 200 });
  }, { ownedBackgrounds });

  document.getElementById('save-avatar').onclick = async () => {
    student = await updateStudentAvatar(student.id, draft);
    showToast('Avatar saved!', 'success');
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
        <span>Your points</span>
        <strong><span class="inline-icon">${icon('points', 18)}</span> ${student.total_points}</strong>
      </div>

      <div class="shop-tabs">
        <button class="shop-tab ${shopCategory === 'all' ? 'active' : ''}" data-cat="all">All</button>
        ${ITEM_CATEGORIES.map((c) => `
          <button class="shop-tab ${shopCategory === c.id ? 'active' : ''}" data-cat="${c.id}"><span class="inline-icon">${icon(c.icon, 16)}</span> ${c.label}</button>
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
      const isBg = item.category === 'background' || item.slot === 'background';
      const sceneId = item.sprite_config?.background;
      const preview = isBg && sceneId
        ? `<div class="shop-scene-preview">${scenePreviewSvg(sceneId, 88)}</div>`
        : `<div class="shop-item-icon-wrap">${flatItemIcon(item.icon || 'gift', filtered.indexOf(item))}</div>`;
      const desc = item.description
        ? `<div class="shop-item-desc">${escapeHtml(item.description)}</div>`
        : '';
      return `
        <div class="shop-item-card student-item ${isBg ? 'shop-item-bg' : ''}">
          ${preview}
          <div class="shop-item-name">${escapeHtml(item.name)}</div>
          ${desc}
          <div class="shop-item-price"><span class="inline-icon">${icon('points', 14)}</span> ${item.price}</div>
          ${has
            ? `<button class="btn btn-sm btn-primary equip-btn" data-id="${item.id}">Equip</button>`
            : `<button class="btn btn-sm ${canBuy ? 'btn-primary' : 'btn-ghost'} buy-btn" data-id="${item.id}" ${canBuy ? '' : 'disabled'}>${canBuy ? 'Buy' : 'Not enough'}</button>`
          }
        </div>
      `;
    }).join('') || emptyState('Shop is empty', 'empty');

    grid.querySelectorAll('.buy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await purchaseItem(student.id, btn.dataset.id, cls.id);
          await refreshStudent();
          animatePointsValue(document.getElementById('pts-big'), false);
          if (document.getElementById('pts-big')) document.getElementById('pts-big').textContent = student.total_points;
          showToast('Purchase successful!', 'success');
          await renderShop(view);
        } catch (e) { showToast(e.message, 'error'); }
      });
    });

    grid.querySelectorAll('.equip-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const item = items.find((i) => i.id === btn.dataset.id);
        await equipItem(student.id, item);
        showToast('Equipped!', 'success');
        renderTab('profile');
        requestAnimationFrame(() => sparkleElement(document.querySelector('.avatar-stage-large')));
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
      <h2 class="section-title">Point history</h2>
      <div class="history-list">
        ${txs.length ? txs.map((t) => `
          <div class="history-item ${t.amount >= 0 ? 'plus' : 'minus'}">
            <div class="history-amount">${t.amount > 0 ? '+' : ''}${t.amount} <span class="inline-icon">${icon('points', 14)}</span></div>
            <div class="history-detail">
              <div>${escapeHtml(t.reason)}</div>
              <div class="history-time">${formatDateTime(t.created_at)}</div>
            </div>
          </div>
        `).join('') : emptyState('No point history yet', 'empty')}
      </div>
    </section>
  `;
}
