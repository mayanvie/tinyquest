-- Dữ liệu mẫu sau khi tạo lớp (chạy sau schema.sql)
-- Thay YOUR_CLASS_ID bằng id thực từ bảng classes

insert into classes (name, class_code, school_year)
values ('Lớp 3A', 'LOP3A', '2025-2026')
on conflict (class_code) do nothing;

-- Lấy class_id:
-- select id from classes where class_code = 'LOP3A';

insert into students (class_id, name, student_code, total_points, avatar_config) values
  ((select id from classes where class_code = 'LOP3A'), 'Minh An', 'MA01', 120, '{"skin":"light","hair_style":"ponytail","hair_color":"pink","outfit":"dress","outfit_color":"coral","accessory":"none","pet":"none"}'),
  ((select id from classes where class_code = 'LOP3A'), 'Bảo Châu', 'BC02', 85, '{"skin":"medium","hair_style":"curly","hair_color":"brown","outfit":"hoodie","outfit_color":"lavender","accessory":"none","pet":"none"}'),
  ((select id from classes where class_code = 'LOP3A'), 'Đức Huy', 'DH03', 200, '{"skin":"tan","hair_style":"short","hair_color":"black","outfit":"overalls","outfit_color":"sky","accessory":"glasses","pet":"none"}'),
  ((select id from classes where class_code = 'LOP3A'), 'Lan Chi', 'LC04', 45, '{"skin":"light","hair_style":"bob","hair_color":"blonde","outfit":"tshirt","outfit_color":"lemon","accessory":"bow","pet":"bunny"}'),
  ((select id from classes where class_code = 'LOP3A'), 'Khôi Nguyên', 'KN05', 160, '{"skin":"fair","hair_style":"long","hair_color":"blue","outfit":"tshirt","outfit_color":"mint","accessory":"none","pet":"cat"}'),
  ((select id from classes where class_code = 'LOP3A'), 'Thảo My', 'TM06', 95, '{"skin":"light","hair_style":"ponytail","hair_color":"brown","outfit":"dress","outfit_color":"lavender","accessory":"flower","pet":"none"}');