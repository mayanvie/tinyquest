-- TinyQuest — Supabase schema
-- Chạy file này trong Supabase SQL Editor

-- Extensions
create extension if not exists "pgcrypto";

-- =====================
-- ENUMS
-- =====================
create type attendance_status as enum ('present', 'absent', 'late', 'excused');
create type point_category as enum (
  'participation', 'quest', 'bonus', 'violation', 'shop_purchase', 'manual'
);
create type quest_status as enum ('active', 'archived');
create type quest_progress_status as enum ('in_progress', 'completed', 'verified');
create type item_category as enum ('outfit', 'accessory', 'tool', 'pet');
create type item_slot as enum ('hair', 'body', 'accessory', 'pet', 'tool');
create type teacher_role as enum ('owner', 'assistant');

-- =====================
-- CLASSES (lớp học)
-- =====================
create table classes (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  class_code    text not null unique,          -- mã lớp cho học sinh truy cập
  school_year   text,
  point_settings jsonb not null default '{"weekly_limits":{"speak_up":10,"active":10}}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- =====================
-- TEACHERS (giáo viên ↔ lớp)
-- =====================
create table class_teachers (
  id              uuid primary key default gen_random_uuid(),
  class_id        uuid not null references classes(id) on delete cascade,
  teacher_user_id uuid not null references auth.users(id) on delete cascade,
  role            teacher_role not null default 'owner',
  created_at      timestamptz not null default now(),
  unique (class_id, teacher_user_id)
);

-- =====================
-- STUDENTS (học sinh)
-- =====================
create table students (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references classes(id) on delete cascade,
  name          text not null,
  student_code  text not null,                 -- mã cá nhân trong lớp
  total_points  int not null default 0 check (total_points >= 0),
  avatar_config jsonb not null default '{
    "skin": "light",
    "hair_style": "short",
    "hair_color": "brown",
    "outfit": "tshirt",
    "outfit_color": "mint",
    "accessory": "none",
    "pet": "none"
  }'::jsonb,
  equipped_items jsonb not null default '{}'::jsonb,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (class_id, student_code)
);

create index students_class_id_idx on students(class_id);

-- =====================
-- ATTENDANCE SESSIONS (buổi điểm danh)
-- =====================
create table attendance_sessions (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references classes(id) on delete cascade,
  session_date  date not null,
  session_label text,                          -- "Buổi sáng", "Tiết 3", ...
  note          text,
  created_by    uuid references auth.users(id),
  created_at    timestamptz not null default now(),
  unique (class_id, session_date, session_label)
);

create index attendance_sessions_class_date_idx
  on attendance_sessions(class_id, session_date desc);

-- =====================
-- ATTENDANCE RECORDS (chi tiết từng học sinh)
-- =====================
create table attendance_records (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references attendance_sessions(id) on delete cascade,
  student_id  uuid not null references students(id) on delete cascade,
  status      attendance_status not null default 'present',
  marked_at   timestamptz not null default now(),
  marked_by   uuid references auth.users(id),
  unique (session_id, student_id)
);

create index attendance_records_session_idx on attendance_records(session_id);

-- =====================
-- POINT TRANSACTIONS (nhật ký điểm)
-- =====================
create table point_transactions (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  class_id    uuid not null references classes(id) on delete cascade,
  amount      int not null,                    -- điểm thực tế cộng/trừ (0 nếu vượt giới hạn tuần)
  reason      text not null,
  category    point_category not null default 'manual',
  behavior_id text,                            -- ID hành vi từ catalog (speak_up, chat_private...)
  note        text,                            -- lý do bổ sung (vi phạm nặng)
  counted_for_points boolean not null default true,
  quest_id    uuid,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now()
);

create index point_transactions_behavior_idx
  on point_transactions(student_id, behavior_id, created_at desc);

create index point_transactions_student_idx
  on point_transactions(student_id, created_at desc);
create index point_transactions_class_month_idx
  on point_transactions(class_id, created_at desc);

-- =====================
-- QUESTS (nhiệm vụ) — phase 2
-- =====================
create table quests (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references classes(id) on delete cascade,
  title         text not null,
  description   text,
  reward_points int not null check (reward_points > 0),
  status        quest_status not null default 'active',
  created_by    uuid references auth.users(id),
  created_at    timestamptz not null default now()
);

alter table point_transactions
  add constraint point_transactions_quest_id_fkey
  foreign key (quest_id) references quests(id) on delete set null;

create table quest_progress (
  id           uuid primary key default gen_random_uuid(),
  quest_id     uuid not null references quests(id) on delete cascade,
  student_id   uuid not null references students(id) on delete cascade,
  status       quest_progress_status not null default 'in_progress',
  completed_at timestamptz,
  verified_at  timestamptz,
  verified_by  uuid references auth.users(id),
  unique (quest_id, student_id)
);

-- =====================
-- SHOP ITEMS (cửa hàng) — phase 2
-- =====================
create table shop_items (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid references classes(id) on delete cascade, -- null = catalog chung
  name          text not null,
  description   text,
  category      item_category not null,
  slot          item_slot not null,
  price         int not null check (price > 0),
  sprite_config jsonb not null default '{}'::jsonb,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

create table student_inventory (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references students(id) on delete cascade,
  item_id      uuid not null references shop_items(id) on delete cascade,
  purchased_at timestamptz not null default now(),
  unique (student_id, item_id)
);

-- =====================
-- MONTHLY RANKINGS (xếp hạng tháng) — phase 2
-- =====================
create table monthly_rankings (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references classes(id) on delete cascade,
  month_start   date not null,                 -- ngày 1 của tháng
  student_id    uuid not null references students(id) on delete cascade,
  total_points  int not null default 0,
  rank_position int,
  computed_at   timestamptz not null default now(),
  unique (class_id, month_start, student_id)
);

-- =====================
-- HELPER: cập nhật total_points khi có giao dịch
-- =====================
-- Cộng điểm khi INSERT (chỉ khi counted_for_points = true)
create or replace function update_student_points()
returns trigger as $$
begin
  if coalesce(new.counted_for_points, true) and new.amount <> 0 then
    update students
    set total_points = greatest(0, total_points + new.amount),
        updated_at = now()
    where id = new.student_id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger trg_update_student_points
  after insert on point_transactions
  for each row execute function update_student_points();

-- Trả điểm khi DELETE (undo / xóa nhầm)
create or replace function reverse_student_points()
returns trigger as $$
begin
  if coalesce(old.counted_for_points, true) and old.amount <> 0 then
    update students
    set total_points = greatest(0, total_points - old.amount),
        updated_at = now()
    where id = old.student_id;
  end if;
  return old;
end;
$$ language plpgsql security definer;

create trigger trg_reverse_student_points
  after delete on point_transactions
  for each row execute function reverse_student_points();

-- =====================
-- ROW LEVEL SECURITY (RLS)
-- =====================
alter table classes enable row level security;
alter table class_teachers enable row level security;
alter table students enable row level security;
alter table attendance_sessions enable row level security;
alter table attendance_records enable row level security;
alter table point_transactions enable row level security;
alter table quests enable row level security;
alter table quest_progress enable row level security;
alter table shop_items enable row level security;
alter table student_inventory enable row level security;
alter table monthly_rankings enable row level security;

-- Giáo viên: đọc/ghi lớp mình quản lý
create or replace function is_class_teacher(p_class_id uuid)
returns boolean as $$
  select exists (
    select 1 from class_teachers
    where class_id = p_class_id and teacher_user_id = auth.uid()
  );
$$ language sql security definer stable;

-- Học sinh đọc qua class_code (anon) — chỉ SELECT
create policy "classes_read_by_code"
  on classes for select using (true);

-- Giáo viên sở hữu lớp: cập nhật point_settings, tên lớp…
create policy "classes_teacher_update"
  on classes for update
  using (is_class_teacher(id))
  with check (is_class_teacher(id));

create policy "class_teachers_self_read"
  on class_teachers for select
  using (teacher_user_id = auth.uid());

create policy "students_teacher_all"
  on students for all
  using (is_class_teacher(class_id))
  with check (is_class_teacher(class_id));

create policy "students_anon_read"
  on students for select using (true);

create policy "attendance_sessions_teacher"
  on attendance_sessions for all
  using (is_class_teacher(class_id))
  with check (is_class_teacher(class_id));

create policy "attendance_records_teacher"
  on attendance_records for all
  using (
    exists (
      select 1 from attendance_sessions s
      where s.id = session_id and is_class_teacher(s.class_id)
    )
  )
  with check (
    exists (
      select 1 from attendance_sessions s
      where s.id = session_id and is_class_teacher(s.class_id)
    )
  );

-- Chỉ giáo viên lớp mới INSERT/UPDATE/DELETE điểm
create policy "point_transactions_teacher"
  on point_transactions for all
  using (is_class_teacher(class_id))
  with check (is_class_teacher(class_id));

-- =====================
-- SEED: dữ liệu mẫu (tùy chọn)
-- =====================
-- insert into classes (name, class_code) values ('Lớp 3A', 'LOP3A');