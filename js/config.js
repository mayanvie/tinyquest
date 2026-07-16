// Cấu hình Supabase — thay bằng giá trị từ Supabase Dashboard
export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

// true = dùng localStorage demo khi chưa cấu hình Supabase
export const DEMO_MODE = !SUPABASE_URL || !SUPABASE_ANON_KEY;

export const DEFAULT_AVATAR = {
  skin: 'light',
  hair_style: 'short',
  hair_color: 'brown',
  outfit: 'tshirt',
  outfit_color: 'mint',
  accessory: 'none',
  pet: 'none',
};

export const AVATAR_OPTIONS = {
  skin: [
    { id: 'fair', label: 'Sáng', color: '#FFE0BD' },
    { id: 'light', label: 'Nhạt', color: '#F5C9A8' },
    { id: 'medium', label: 'Trung', color: '#D4A574' },
    { id: 'tan', label: 'Nắng', color: '#B87D4B' },
    { id: 'brown', label: 'Đậm', color: '#8B5E3C' },
  ],
  hair_style: [
    { id: 'short', label: 'Tóc ngắn' },
    { id: 'long', label: 'Tóc dài' },
    { id: 'ponytail', label: 'Đuôi ngựa' },
    { id: 'curly', label: 'Tóc xoăn' },
    { id: 'bob', label: 'Tóc bob' },
  ],
  hair_color: [
    { id: 'black', label: 'Đen', color: '#2C2416' },
    { id: 'brown', label: 'Nâu', color: '#6B4423' },
    { id: 'blonde', label: 'Vàng', color: '#E8C872' },
    { id: 'pink', label: 'Hồng', color: '#F4A7B9' },
    { id: 'blue', label: 'Xanh', color: '#7EC8E3' },
  ],
  outfit: [
    { id: 'tshirt', label: 'Áo thun' },
    { id: 'hoodie', label: 'Hoodie' },
    { id: 'dress', label: 'Váy' },
    { id: 'overalls', label: 'Yếm' },
  ],
  outfit_color: [
    { id: 'mint', label: 'Bạc hà', color: '#A8E6CF' },
    { id: 'coral', label: 'San hô', color: '#FFB7B2' },
    { id: 'lavender', label: 'Oải hương', color: '#C9B1FF' },
    { id: 'sky', label: 'Trời xanh', color: '#B5DEFF' },
    { id: 'lemon', label: 'Chanh', color: '#FFF5BA' },
  ],
  accessory: [
    { id: 'none', label: 'Không' },
    { id: 'glasses', label: 'Kính' },
    { id: 'bow', label: 'Nơ' },
    { id: 'hat', label: 'Mũ' },
    { id: 'flower', label: 'Hoa' },
  ],
  pet: [
    { id: 'none', label: 'Không' },
    { id: 'cat', label: 'Mèo' },
    { id: 'dog', label: 'Chó' },
    { id: 'bunny', label: 'Thỏ' },
  ],
};