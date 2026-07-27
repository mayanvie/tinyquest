import {
  SUPABASE_URL, SUPABASE_ANON_KEY, DEMO_MODE, DEFAULT_AVATAR,
  DEMO_SHOP_ITEMS, DEMO_QUESTS, DEFAULT_WEEKLY_LIMITS, getBehavior,
} from './config.js';

const DEMO_CLASS = {
  id: 'demo-class-1',
  name: 'Class 3A — Demo',
  class_code: 'LOP3A',
};

const DEMO_STUDENTS = [
  { id: 's1', class_id: DEMO_CLASS.id, name: 'Minh An', student_code: 'MA01', total_points: 120, avatar_config: { pose: 'idle', skin: 'cream', cloak: 'purple', accessory: 'star' } },
  { id: 's2', class_id: DEMO_CLASS.id, name: 'Bao Chau', student_code: 'BC02', total_points: 85, avatar_config: { pose: 'wave', skin: 'fair', cloak: 'pink', accessory: 'flower' } },
  { id: 's3', class_id: DEMO_CLASS.id, name: 'Duc Huy', student_code: 'DH03', total_points: 200, avatar_config: { pose: 'jump', skin: 'peach', cloak: 'sky', accessory: 'sword' } },
  { id: 's4', class_id: DEMO_CLASS.id, name: 'Lan Chi', student_code: 'LC04', total_points: 45, avatar_config: { pose: 'cheer', skin: 'cream', cloak: 'coral', accessory: 'bow' } },
  { id: 's5', class_id: DEMO_CLASS.id, name: 'Khoi Nguyen', student_code: 'KN05', total_points: 160, avatar_config: { pose: 'tip', skin: 'honey', cloak: 'navy', accessory: 'ball' } },
  { id: 's6', class_id: DEMO_CLASS.id, name: 'Thao My', student_code: 'TM06', total_points: 95, avatar_config: { pose: 'sit', skin: 'fair', cloak: 'mint', accessory: 'cat' } },
];

function normalizeAvatarConfig(cfg = {}) {
  const poses = new Set(['idle', 'wave', 'jump', 'sit', 'cheer', 'shy', 'tip', 'sleep', 'happy', 'empty', 'error']);
  let pose = cfg?.pose || cfg?.mood || 'idle';
  if (!poses.has(pose)) pose = 'idle';
  if (pose === 'happy') pose = 'idle';
  if (pose === 'empty' || pose === 'error') pose = 'shy';

  const skins = new Set(['cream', 'fair', 'peach', 'honey', 'tan', 'deep']);
  const cloaks = new Set(['purple', 'sky', 'mint', 'coral', 'pink', 'lavender', 'navy', 'lemon']);
  const acc = new Set(['none', 'flower', 'ball', 'star', 'cat', 'sword', 'bow', 'pan_egg', 'heart', 'book', 'candy']);
  const bgs = new Set(['none', 'room', 'library', 'park', 'playground', 'cafe']);

  let accessory = cfg.accessory || 'none';
  if (String(accessory).startsWith('wand_')) accessory = 'none';
  if (!acc.has(accessory)) accessory = 'none';

  const skin = skins.has(cfg.skin) ? cfg.skin : (DEFAULT_AVATAR.skin || 'cream');
  const cloak = cloaks.has(cfg.cloak) ? cfg.cloak : (DEFAULT_AVATAR.cloak || 'purple');
  const background = bgs.has(cfg.background) ? cfg.background : (DEFAULT_AVATAR.background || 'none');

  return { pose, skin, cloak, accessory, background };
}

function demoStorage() {
  const KEY = 'tinyquest_demo';
  const load = () => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (!data.quests) data.quests = [...DEMO_QUESTS];
      if (!data.shop_items) data.shop_items = [...DEMO_SHOP_ITEMS];
      if (!data.point_transactions) data.point_transactions = [];
      if (!data.inventory) data.inventory = [];
      if (!data.quest_progress) data.quest_progress = [];
      if (!data.class.point_settings) {
        data.class.point_settings = { weekly_limits: { ...DEFAULT_WEEKLY_LIMITS } };
      }
      // always merge missing demo shop items (backgrounds, etc.)
      if (!Array.isArray(data.shop_items)) data.shop_items = [];
      const have = new Set(data.shop_items.map((i) => i.id));
      let shopChanged = false;
      DEMO_SHOP_ITEMS.forEach((item) => {
        if (!have.has(item.id)) {
          data.shop_items.push({ ...item });
          shopChanged = true;
        }
      });

      // one-time avatar seed rename + normalize
      if (!data.avatar_style_v32) {
        const seed = Object.fromEntries(DEMO_STUDENTS.map((s) => [s.id, { avatar_config: s.avatar_config, name: s.name }]));
        data.students = data.students.map((s) => ({
          ...s,
          name: seed[s.id]?.name || s.name,
          avatar_config: seed[s.id]
            ? normalizeAvatarConfig(seed[s.id].avatar_config)
            : normalizeAvatarConfig(s.avatar_config),
        }));
        if (data.class) data.class.name = DEMO_CLASS.name;
        data.avatar_style_v32 = true;
        shopChanged = true;
      } else {
        data.students = data.students.map((s) => ({
          ...s,
          avatar_config: normalizeAvatarConfig(s.avatar_config),
        }));
      }
      if (shopChanged) localStorage.setItem(KEY, JSON.stringify(data));
      return data;
    }
    const data = {
      class: { ...DEMO_CLASS, point_settings: { weekly_limits: { ...DEFAULT_WEEKLY_LIMITS } } },
      students: DEMO_STUDENTS.map((s) => ({ ...s, equipped_items: {}, is_active: true })),
      sessions: [],
      records: [],
      quests: [...DEMO_QUESTS],
      quest_progress: [],
      shop_items: [...DEMO_SHOP_ITEMS],
      inventory: [],
      point_transactions: [],
    };
    localStorage.setItem(KEY, JSON.stringify(data));
    return data;
  };
  const save = (data) => localStorage.setItem(KEY, JSON.stringify(data));
  return { load, save };
}

let supabase = null;

export async function initDb() {
  if (DEMO_MODE) return { mode: 'demo' };
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return { mode: 'supabase', client: supabase };
}

export function isDemoMode() {
  return DEMO_MODE;
}

function applyPointsDemo(studentId, amount) {
  const store = demoStorage();
  const data = store.load();
  const s = data.students.find((x) => x.id === studentId);
  if (s) s.total_points = Math.max(0, s.total_points + amount);
  store.save(data);
}

export function getWeekStartISO(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function todayStartISO() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function countCreditedWeeklyDemo(data, studentId, behaviorId) {
  const weekStart = getWeekStartISO();
  return data.point_transactions.filter(
    (t) => t.student_id === studentId
      && t.behavior_id === behaviorId
      && t.counted_for_points !== false
      && t.created_at >= weekStart
  ).length;
}

export async function getWeeklyLimits(classId) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    const limits = load().class.point_settings?.weekly_limits || { ...DEFAULT_WEEKLY_LIMITS };
    return { ...DEFAULT_WEEKLY_LIMITS, ...limits };
  }
  const { data } = await supabase.from('classes').select('point_settings').eq('id', classId).single();
  return { ...DEFAULT_WEEKLY_LIMITS, ...(data?.point_settings?.weekly_limits || {}) };
}

export async function setWeeklyLimits(classId, limits) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    data.class.point_settings = { weekly_limits: { ...limits } };
    store.save(data);
    return limits;
  }
  const { data, error } = await supabase
    .from('classes')
    .update({ point_settings: { weekly_limits: limits } })
    .eq('id', classId)
    .select('point_settings')
    .single();
  if (error) throw error;
  return data.point_settings.weekly_limits;
}

export async function getTodayBehaviorCounts(classId, studentIds) {
  const todayStart = todayStartISO();
  if (DEMO_MODE) {
    const { load } = demoStorage();
    const txs = load().point_transactions.filter(
      (t) => t.class_id === classId && t.created_at >= todayStart && t.behavior_id
    );
    const map = {};
    studentIds.forEach((id) => { map[id] = {}; });
    txs.forEach((t) => {
      if (!map[t.student_id]) map[t.student_id] = {};
      map[t.student_id][t.behavior_id] = (map[t.student_id][t.behavior_id] || 0) + 1;
    });
    return map;
  }
  const { data, error } = await supabase
    .from('point_transactions')
    .select('student_id, behavior_id')
    .eq('class_id', classId)
    .gte('created_at', todayStart)
    .not('behavior_id', 'is', null);
  if (error) throw error;
  const map = {};
  (data || []).forEach((t) => {
    if (!map[t.student_id]) map[t.student_id] = {};
    map[t.student_id][t.behavior_id] = (map[t.student_id][t.behavior_id] || 0) + 1;
  });
  return map;
}

// --- Classes ---
export async function getClassByCode(classCode) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    const data = load();
    if (data.class.class_code.toUpperCase() === classCode.toUpperCase()) return data.class;
    return null;
  }
  const { data, error } = await supabase
    .from('classes')
    .select('*')
    .eq('class_code', classCode.toUpperCase())
    .single();
  if (error) return null;
  return data;
}

// --- Students ---
export async function getStudents(classId) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load().students.filter((s) => s.class_id === classId && s.is_active !== false);
  }
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('class_id', classId)
    .eq('is_active', true)
    .order('name');
  if (error) throw error;
  return data;
}

export async function getStudent(studentId) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load().students.find((s) => s.id === studentId) || null;
  }
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .single();
  if (error) return null;
  return data;
}

export async function updateStudentAvatar(studentId, avatarConfig) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const idx = data.students.findIndex((s) => s.id === studentId);
    if (idx === -1) throw new Error('Student not found');
    data.students[idx].avatar_config = avatarConfig;
    store.save(data);
    return data.students[idx];
  }
  const { data, error } = await supabase
    .from('students')
    .update({ avatar_config: avatarConfig, updated_at: new Date().toISOString() })
    .eq('id', studentId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function createStudent(classId, name, studentCode) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const student = {
      id: `s${Date.now()}`,
      class_id: classId,
      name,
      student_code: studentCode,
      total_points: 0,
      avatar_config: { ...DEFAULT_AVATAR },
      equipped_items: {},
      is_active: true,
    };
    data.students.push(student);
    store.save(data);
    return student;
  }
  const { data, error } = await supabase
    .from('students')
    .insert({ class_id: classId, name, student_code: studentCode, avatar_config: DEFAULT_AVATAR })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// --- Points ---
export async function addPointTransaction(studentId, classId, amount, reason, category = 'manual', extra = {}) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const tx = {
      id: `pt${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      student_id: studentId,
      class_id: classId,
      amount,
      reason,
      category,
      behavior_id: extra.behavior_id || null,
      note: extra.note || null,
      counted_for_points: extra.counted_for_points !== false,
      created_at: new Date().toISOString(),
    };
    data.point_transactions.unshift(tx);
    if (tx.counted_for_points && amount !== 0) applyPointsDemo(studentId, amount);
    store.save(data);
    return tx;
  }
  const { data, error } = await supabase
    .from('point_transactions')
    .insert({
      student_id: studentId,
      class_id: classId,
      amount,
      reason,
      category,
      behavior_id: extra.behavior_id || null,
      note: extra.note || null,
      counted_for_points: extra.counted_for_points !== false,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * Ghi nhận hành vi cộng/trừ điểm — kiểm tra giới hạn tuần cho hành vi lặp
 */
export async function applyBehavior(studentId, classId, behaviorId, note = '') {
  const behavior = getBehavior(behaviorId);
  if (!behavior) throw new Error('Hành vi không hợp lệ');
  if (behavior.requireReason && !note.trim()) {
    throw new Error('Vi phạm nặng cần ghi lý do cụ thể');
  }

  let amount = behavior.amount;
  let countedForPoints = true;

  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    if (behavior.repeatable && behavior.amount > 0) {
      const limits = data.class.point_settings?.weekly_limits || DEFAULT_WEEKLY_LIMITS;
      const max = limits[behaviorId];
      if (max != null) {
        const used = countCreditedWeeklyDemo(data, studentId, behaviorId);
        if (used >= max) {
          amount = 0;
          countedForPoints = false;
        }
      }
    }
  } else {
    const limits = await getWeeklyLimits(classId);
    if (behavior.repeatable && behavior.amount > 0 && limits[behaviorId] != null) {
      const weekStart = getWeekStartISO();
      const { count, error: countErr } = await supabase
        .from('point_transactions')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .eq('behavior_id', behaviorId)
        .eq('counted_for_points', true)
        .gte('created_at', weekStart);
      if (countErr) throw countErr;
      if ((count ?? 0) >= limits[behaviorId]) {
        amount = 0;
        countedForPoints = false;
      }
    }
  }

  const reason = note.trim()
    ? `${behavior.label}: ${note.trim()}`
    : behavior.label;

  const tx = await addPointTransaction(studentId, classId, amount, reason, behavior.category, {
    behavior_id: behaviorId,
    note: note.trim() || null,
    counted_for_points: countedForPoints,
  });

  return { tx, behavior, amount, countedForPoints };
}

export async function undoPointTransaction(txId) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const idx = data.point_transactions.findIndex((t) => t.id === txId);
    if (idx === -1) throw new Error('Không tìm thấy giao dịch');
    const tx = data.point_transactions[idx];
    if (tx.counted_for_points !== false && tx.amount !== 0) {
      applyPointsDemo(tx.student_id, -tx.amount);
    }
    data.point_transactions.splice(idx, 1);
    store.save(data);
    return tx;
  }
  // Supabase: trigger reverse_student_points hoàn điểm khi DELETE
  const { data: tx, error: fetchErr } = await supabase
    .from('point_transactions')
    .select('*')
    .eq('id', txId)
    .single();
  if (fetchErr || !tx) throw new Error('Không tìm thấy giao dịch');

  const { error } = await supabase.from('point_transactions').delete().eq('id', txId);
  if (error) throw error;
  return tx;
}

/**
 * Xóa giao dịch trong cửa sổ vài phút (sửa bấm nhầm).
 * Giao dịch cũ hơn bị từ chối để giữ minh bạch lịch sử.
 */
export async function deletePointTransaction(txId, maxAgeMs = 5 * 60 * 1000) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    const tx = load().point_transactions.find((t) => t.id === txId);
    if (!tx) throw new Error('Không tìm thấy giao dịch');
    const age = Date.now() - new Date(tx.created_at).getTime();
    if (age > maxAgeMs) {
      throw new Error('Chỉ xóa được giao dịch trong vài phút gần nhất');
    }
    return undoPointTransaction(txId);
  }

  const { data: tx, error: fetchErr } = await supabase
    .from('point_transactions')
    .select('*')
    .eq('id', txId)
    .single();
  if (fetchErr || !tx) throw new Error('Không tìm thấy giao dịch');

  const age = Date.now() - new Date(tx.created_at).getTime();
  if (age > maxAgeMs) {
    throw new Error('Chỉ xóa được giao dịch trong vài phút gần nhất');
  }
  return undoPointTransaction(txId);
}

export async function getPointHistory(studentId, limit = 30) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load()
      .point_transactions.filter((t) => t.student_id === studentId)
      .slice(0, limit);
  }
  const { data, error } = await supabase
    .from('point_transactions')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function getClassPointHistory(classId, limit = 50) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load().point_transactions
      .filter((t) => t.class_id === classId)
      .slice(0, limit);
  }
  const { data, error } = await supabase
    .from('point_transactions')
    .select('*, students(name)')
    .eq('class_id', classId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data || []).map((t) => ({ ...t, student_name: t.students?.name }));
}

// --- Attendance ---
export async function getOrCreateSession(classId, sessionDate, sessionLabel = '') {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    let session = data.sessions.find(
      (s) => s.class_id === classId && s.session_date === sessionDate && (s.session_label || '') === sessionLabel
    );
    if (!session) {
      session = {
        id: `sess${Date.now()}`,
        class_id: classId,
        session_date: sessionDate,
        session_label: sessionLabel,
        created_at: new Date().toISOString(),
      };
      data.sessions.push(session);
      store.save(data);
    }
    return session;
  }
  const { data: existing } = await supabase
    .from('attendance_sessions')
    .select('*')
    .eq('class_id', classId)
    .eq('session_date', sessionDate)
    .eq('session_label', sessionLabel || null)
    .maybeSingle();
  if (existing) return existing;
  const { data, error } = await supabase
    .from('attendance_sessions')
    .insert({ class_id: classId, session_date: sessionDate, session_label: sessionLabel || null })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getAttendanceForSession(sessionId) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load().records.filter((r) => r.session_id === sessionId);
  }
  const { data, error } = await supabase
    .from('attendance_records')
    .select('*')
    .eq('session_id', sessionId);
  if (error) throw error;
  return data || [];
}

export async function setAttendance(sessionId, studentId, status) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const idx = data.records.findIndex(
      (r) => r.session_id === sessionId && r.student_id === studentId
    );
    const record = {
      id: idx >= 0 ? data.records[idx].id : `rec${Date.now()}`,
      session_id: sessionId,
      student_id: studentId,
      status,
      marked_at: new Date().toISOString(),
    };
    if (idx >= 0) data.records[idx] = record;
    else data.records.push(record);
    store.save(data);
    return record;
  }
  const { data, error } = await supabase
    .from('attendance_records')
    .upsert(
      { session_id: sessionId, student_id: studentId, status, marked_at: new Date().toISOString() },
      { onConflict: 'session_id,student_id' }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

// --- Quests ---
export async function getQuests(classId) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load().quests.filter((q) => q.class_id === classId && q.status === 'active');
  }
  const { data, error } = await supabase
    .from('quests')
    .select('*')
    .eq('class_id', classId)
    .eq('status', 'active')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createQuest(classId, title, description, rewardPoints) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const quest = {
      id: `q${Date.now()}`,
      class_id: classId,
      title,
      description,
      reward_points: rewardPoints,
      status: 'active',
      created_at: new Date().toISOString(),
    };
    data.quests.unshift(quest);
    store.save(data);
    return quest;
  }
  const { data, error } = await supabase
    .from('quests')
    .insert({ class_id: classId, title, description, reward_points: rewardPoints })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function completeQuestForStudent(questId, studentId, classId) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const quest = data.quests.find((q) => q.id === questId);
    if (!quest) throw new Error('Quest not found');
    const tx = {
      id: `pt${Date.now()}`,
      student_id: studentId,
      class_id: classId,
      amount: quest.reward_points,
      reason: `Hoàn thành: ${quest.title}`,
      category: 'quest',
      quest_id: questId,
      created_at: new Date().toISOString(),
    };
    data.point_transactions.unshift(tx);
    applyPointsDemo(studentId, quest.reward_points);
    data.quest_progress.push({
      id: `qp${Date.now()}`,
      quest_id: questId,
      student_id: studentId,
      status: 'verified',
      verified_at: new Date().toISOString(),
    });
    store.save(data);
    return tx;
  }
  const { data: quest } = await supabase.from('quests').select('*').eq('id', questId).single();
  return addPointTransaction(studentId, classId, quest.reward_points, `Hoàn thành: ${quest.title}`, 'quest');
}

// --- Shop ---
export async function getShopItems(classId) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load().shop_items.filter((i) => i.class_id === classId && i.is_active !== false);
  }
  const { data, error } = await supabase
    .from('shop_items')
    .select('*')
    .eq('class_id', classId)
    .eq('is_active', true)
    .order('price');
  if (error) throw error;
  return data || [];
}

export async function saveShopItem(classId, item) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    if (item.id) {
      const idx = data.shop_items.findIndex((i) => i.id === item.id);
      if (idx >= 0) data.shop_items[idx] = { ...data.shop_items[idx], ...item };
    } else {
      data.shop_items.push({
        ...item,
        id: `item${Date.now()}`,
        class_id: classId,
        is_active: true,
        sprite_config: item.sprite_config || {},
        icon: item.icon || '🎁',
      });
    }
    store.save(data);
    return item.id ? data.shop_items.find((i) => i.id === item.id) : data.shop_items.at(-1);
  }
  if (item.id) {
    const { data, error } = await supabase.from('shop_items').update(item).eq('id', item.id).select().single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase.from('shop_items').insert({ ...item, class_id: classId }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteShopItem(itemId) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const idx = data.shop_items.findIndex((i) => i.id === itemId);
    if (idx >= 0) data.shop_items[idx].is_active = false;
    store.save(data);
    return;
  }
  await supabase.from('shop_items').update({ is_active: false }).eq('id', itemId);
}

export async function getStudentInventory(studentId) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    const data = load();
    const ids = data.inventory.filter((i) => i.student_id === studentId).map((i) => i.item_id);
    return data.shop_items.filter((si) => ids.includes(si.id));
  }
  const { data, error } = await supabase
    .from('student_inventory')
    .select('item_id, shop_items(*)')
    .eq('student_id', studentId);
  if (error) throw error;
  return (data || []).map((r) => r.shop_items);
}

export async function purchaseItem(studentId, itemId, classId) {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const student = data.students.find((s) => s.id === studentId);
    const item = data.shop_items.find((i) => i.id === itemId);
    if (!student || !item) throw new Error('Item not found');
    if (student.total_points < item.price) throw new Error('Not enough points');
    if (data.inventory.some((i) => i.student_id === studentId && i.item_id === itemId)) {
      throw new Error('You already own this item');
    }
    data.inventory.push({ id: `inv${Date.now()}`, student_id: studentId, item_id: itemId, purchased_at: new Date().toISOString() });
    const tx = {
      id: `pt${Date.now()}`,
      student_id: studentId,
      class_id: classId,
      amount: -item.price,
      reason: `Bought: ${item.name}`,
      category: 'shop_purchase',
      created_at: new Date().toISOString(),
    };
    data.point_transactions.unshift(tx);
    student.total_points -= item.price;
    store.save(data);
    return item;
  }
  const { data: item } = await supabase.from('shop_items').select('*').eq('id', itemId).single();
  const { data: student } = await supabase.from('students').select('total_points').eq('id', studentId).single();
  if (student.total_points < item.price) throw new Error('Not enough points');
  await supabase.from('student_inventory').insert({ student_id: studentId, item_id: itemId });
  await addPointTransaction(studentId, classId, -item.price, `Bought: ${item.name}`, 'shop_purchase');
  return item;
}

export async function equipItem(studentId, item) {
  const student = await getStudent(studentId);
  if (!student) throw new Error('Student not found');
  // merge sprite_config (e.g. background / accessory) into avatar_config
  const config = normalizeAvatarConfig({ ...student.avatar_config, ...item.sprite_config });
  const equipped = { ...student.equipped_items, [item.slot || 'background']: item.id };
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const idx = data.students.findIndex((s) => s.id === studentId);
    data.students[idx].avatar_config = config;
    data.students[idx].equipped_items = equipped;
    store.save(data);
    return data.students[idx];
  }
  const { data, error } = await supabase
    .from('students')
    .update({ avatar_config: config, equipped_items: equipped })
    .eq('id', studentId)
    .select()
    .single();
  if (error) throw error;
  return data;
}