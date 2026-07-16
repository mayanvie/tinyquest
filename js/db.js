import { SUPABASE_URL, SUPABASE_ANON_KEY, DEMO_MODE, DEFAULT_AVATAR, DEMO_SHOP_ITEMS, DEMO_QUESTS } from './config.js';

const DEMO_CLASS = {
  id: 'demo-class-1',
  name: 'Lớp 3A — Demo',
  class_code: 'LOP3A',
};

const DEMO_STUDENTS = [
  { id: 's1', class_id: DEMO_CLASS.id, name: 'Minh An', student_code: 'MA01', total_points: 120, avatar_config: { ...DEFAULT_AVATAR, hair_style: 'ponytail', hair_color: 'pink', outfit: 'dress', outfit_color: 'coral' } },
  { id: 's2', class_id: DEMO_CLASS.id, name: 'Bảo Châu', student_code: 'BC02', total_points: 85, avatar_config: { ...DEFAULT_AVATAR, skin: 'medium', hair_style: 'curly', outfit: 'hoodie', outfit_color: 'lavender' } },
  { id: 's3', class_id: DEMO_CLASS.id, name: 'Đức Huy', student_code: 'DH03', total_points: 200, avatar_config: { ...DEFAULT_AVATAR, skin: 'tan', hair_style: 'short', hair_color: 'black', outfit: 'overalls', outfit_color: 'sky', accessory: 'glasses' } },
  { id: 's4', class_id: DEMO_CLASS.id, name: 'Lan Chi', student_code: 'LC04', total_points: 45, avatar_config: { ...DEFAULT_AVATAR, hair_style: 'bob', hair_color: 'blonde', outfit_color: 'lemon', accessory: 'bow', pet: 'bunny' } },
  { id: 's5', class_id: DEMO_CLASS.id, name: 'Khôi Nguyên', student_code: 'KN05', total_points: 160, avatar_config: { ...DEFAULT_AVATAR, skin: 'fair', hair_style: 'long', hair_color: 'blue', outfit: 'tshirt', outfit_color: 'mint', pet: 'cat' } },
  { id: 's6', class_id: DEMO_CLASS.id, name: 'Thảo My', student_code: 'TM06', total_points: 95, avatar_config: { ...DEFAULT_AVATAR, hair_style: 'ponytail', outfit: 'dress', outfit_color: 'lavender', accessory: 'flower' } },
];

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
      return data;
    }
    const data = {
      class: DEMO_CLASS,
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
export async function addPointTransaction(studentId, classId, amount, reason, category = 'manual') {
  if (DEMO_MODE) {
    const store = demoStorage();
    const data = store.load();
    const tx = {
      id: `pt${Date.now()}`,
      student_id: studentId,
      class_id: classId,
      amount,
      reason,
      category,
      created_at: new Date().toISOString(),
    };
    data.point_transactions.unshift(tx);
    applyPointsDemo(studentId, amount);
    store.save(data);
    return tx;
  }
  const { data, error } = await supabase
    .from('point_transactions')
    .insert({ student_id: studentId, class_id: classId, amount, reason, category })
    .select()
    .single();
  if (error) throw error;
  return data;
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
    if (!student || !item) throw new Error('Không tìm thấy');
    if (student.total_points < item.price) throw new Error('Không đủ điểm');
    if (data.inventory.some((i) => i.student_id === studentId && i.item_id === itemId)) {
      throw new Error('Đã sở hữu vật phẩm này');
    }
    data.inventory.push({ id: `inv${Date.now()}`, student_id: studentId, item_id: itemId, purchased_at: new Date().toISOString() });
    const tx = {
      id: `pt${Date.now()}`,
      student_id: studentId,
      class_id: classId,
      amount: -item.price,
      reason: `Mua: ${item.name}`,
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
  if (student.total_points < item.price) throw new Error('Không đủ điểm');
  await supabase.from('student_inventory').insert({ student_id: studentId, item_id: itemId });
  await addPointTransaction(studentId, classId, -item.price, `Mua: ${item.name}`, 'shop_purchase');
  return item;
}

export async function equipItem(studentId, item) {
  const student = await getStudent(studentId);
  if (!student) throw new Error('Không tìm thấy học sinh');
  const config = { ...student.avatar_config, ...item.sprite_config };
  const equipped = { ...student.equipped_items, [item.slot]: item.id };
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