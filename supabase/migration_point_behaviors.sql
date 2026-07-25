-- Migration: cộng/trừ điểm nhanh + giới hạn tuần + RLS
-- Chạy nếu đã có schema cũ (SQL Editor Supabase)

alter table classes
  add column if not exists point_settings jsonb not null default '{"weekly_limits":{"speak_up":10,"active":10}}'::jsonb;

alter table point_transactions
  add column if not exists behavior_id text,
  add column if not exists note text,
  add column if not exists counted_for_points boolean not null default true;

create index if not exists point_transactions_behavior_idx
  on point_transactions(student_id, behavior_id, created_at desc);

-- Cập nhật trigger INSERT (tôn trọng counted_for_points)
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

-- Trigger reverse khi DELETE (undo)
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

drop trigger if exists trg_reverse_student_points on point_transactions;
create trigger trg_reverse_student_points
  after delete on point_transactions
  for each row execute function reverse_student_points();

-- RLS: giáo viên cập nhật lớp (point_settings)
drop policy if exists "classes_teacher_update" on classes;
create policy "classes_teacher_update"
  on classes for update
  using (is_class_teacher(id))
  with check (is_class_teacher(id));

drop policy if exists "class_teachers_self_read" on class_teachers;
create policy "class_teachers_self_read"
  on class_teachers for select
  using (teacher_user_id = auth.uid());
