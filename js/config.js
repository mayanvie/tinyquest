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

export const QUICK_POINT_ACTIONS = [
  { id: 'participation', label: '🙋 Phát biểu', amount: 5, category: 'participation' },
  { id: 'quest', label: '⭐ Quest', amount: 10, category: 'quest' },
  { id: 'bonus', label: '✨ Thưởng thêm', amount: 3, category: 'bonus' },
  { id: 'violation', label: '⚠️ Vi phạm', amount: -5, category: 'violation' },
];

export const ITEM_CATEGORIES = [
  { id: 'outfit', label: 'Trang phục', icon: '👕' },
  { id: 'accessory', label: 'Phụ kiện', icon: '🎀' },
  { id: 'pet', label: 'Thú cưng', icon: '🐾' },
  { id: 'tool', label: 'Công cụ', icon: '🔧' },
];

export const DEMO_SHOP_ITEMS = [
  { id: 'item1', class_id: 'demo-class-1', name: 'Hoodie tím', description: 'Áo hoodie ấm áp', category: 'outfit', slot: 'body', price: 50, sprite_config: { outfit: 'hoodie', outfit_color: 'lavender' }, icon: '👕', is_active: true },
  { id: 'item2', class_id: 'demo-class-1', name: 'Váy san hô', description: 'Váy xinh xắn', category: 'outfit', slot: 'body', price: 60, sprite_config: { outfit: 'dress', outfit_color: 'coral' }, icon: '👗', is_active: true },
  { id: 'item3', class_id: 'demo-class-1', name: 'Mũ xanh trời', description: 'Mũ chống nắng', category: 'accessory', slot: 'accessory', price: 30, sprite_config: { accessory: 'hat' }, icon: '🧢', is_active: true },
  { id: 'item4', class_id: 'demo-class-1', name: 'Kính gọng', description: 'Trông thông minh hơn', category: 'accessory', slot: 'accessory', price: 25, sprite_config: { accessory: 'glasses' }, icon: '👓', is_active: true },
  { id: 'item5', class_id: 'demo-class-1', name: 'Mèo tím', description: 'Bạn đồng hành dễ thương', category: 'pet', slot: 'pet', price: 80, sprite_config: { pet: 'cat' }, icon: '🐱', is_active: true },
  { id: 'item6', class_id: 'demo-class-1', name: 'Thỏ trắng', description: 'Nhảy nhót bên cạnh', category: 'pet', slot: 'pet', price: 75, sprite_config: { pet: 'bunny' }, icon: '🐰', is_active: true },
];

export const DEMO_QUESTS = [
  { id: 'q1', class_id: 'demo-class-1', title: 'Phát biểu 3 lần trong tuần', description: 'Tích cực giơ tay trả lời', reward_points: 15, status: 'active' },
  { id: 'q2', class_id: 'demo-class-1', title: 'Giúp bạn dọn lớp', description: 'Cùng nhau giữ lớp sạch đẹp', reward_points: 10, status: 'active' },
];