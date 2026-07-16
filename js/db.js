import { SUPABASE_URL, SUPABASE_ANON_KEY, DEMO_MODE, DEFAULT_AVATAR } from './config.js';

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
    if (raw) return JSON.parse(raw);
    const data = {
      class: DEMO_CLASS,
      students: DEMO_STUDENTS.map((s) => ({ ...s, equipped_items: {}, is_active: true })),
      sessions: [],
      records: [],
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
    const records = load().records.filter((r) => r.session_id === sessionId);
    return records;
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

export async function getRecentSessions(classId, limit = 7) {
  if (DEMO_MODE) {
    const { load } = demoStorage();
    return load()
      .sessions.filter((s) => s.class_id === classId)
      .sort((a, b) => b.session_date.localeCompare(a.session_date))
      .slice(0, limit);
  }
  const { data, error } = await supabase
    .from('attendance_sessions')
    .select('*')
    .eq('class_id', classId)
    .order('session_date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}