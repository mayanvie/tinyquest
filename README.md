# TinyQuest 🌿

Website ghi điểm thưởng cho học sinh — phong cách pastel dễ thương kiểu Animal Crossing.

**Demo:** nhập mã lớp `LOP3A` (chế độ demo localStorage, không cần Supabase).

## Tính năng hiện tại (Phase 1)

- Danh sách học sinh + hồ sơ cá nhân
- Avatar SVG tùy biến (da, tóc, trang phục, phụ kiện, thú cưng)
- Điểm danh theo ngày/buổi — tối ưu mobile

## Sắp có (Phase 2+)

- Điểm thưởng/phạt + nhật ký
- Quest / nhiệm vụ
- Cửa hàng vật phẩm
- Bảng xếp hạng tháng

## Cấu trúc

```
tinyquest/
├── index.html          # Vào lớp bằng mã
├── students.html       # Danh sách học sinh
├── student.html        # Hồ sơ + avatar
├── attendance.html     # Điểm danh
├── css/style.css
├── js/
│   ├── config.js       # ← Cấu hình Supabase
│   ├── db.js
│   ├── avatar.js
│   └── app.js
└── supabase/
    ├── schema.sql      # Database schema
    └── seed.sql        # Dữ liệu mẫu
```

## Supabase setup

1. Tạo project tại [supabase.com](https://supabase.com)
2. Chạy `supabase/schema.sql` trong SQL Editor
3. (Tùy chọn) Chạy `supabase/seed.sql`
4. Lấy **Project URL** và **anon key** → điền vào `js/config.js`:

```js
export const SUPABASE_URL = 'https://xxxx.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJ...';
```

5. Liên kết giáo viên: sau khi đăng ký Auth, thêm vào `class_teachers`:

```sql
insert into class_teachers (class_id, teacher_user_id, role)
values (
  (select id from classes where class_code = 'LOP3A'),
  'UUID-GIAO-VIEN',
  'owner'
);
```

## GitHub Pages

1. Repo → **Settings** → **Pages** → Source: **Deploy from branch**
2. Branch: `main`, folder: `/ (root)`
3. Truy cập: `https://mayanvie.github.io/tinyquest/`

## Chạy local

Mở bằng Live Server hoặc:

```bash
npx serve .
```

## License

MIT