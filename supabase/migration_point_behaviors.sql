-- Migration: cộng/trừ điểm nhanh + giới hạn tuần
-- Chạy nếu đã có schema cũ

alter table classes
  add column if not exists point_settings jsonb not null default '{"weekly_limits":{"speak_up":10,"active":10}}'::jsonb;

alter table point_transactions
  add column if not exists behavior_id text,
  add column if not exists note text,
  add column if not exists counted_for_points boolean not null default true;

create index if not exists point_transactions_behavior_idx
  on point_transactions(student_id, behavior_id, created_at desc);