// Cấu hình Supabase — thay bằng giá trị từ Supabase Dashboard
export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

export const DEMO_MODE = !SUPABASE_URL || !SUPABASE_ANON_KEY;

export const UNDO_WINDOW_MS = 5 * 60 * 1000;
export const DELETE_WINDOW_MS = 5 * 60 * 1000;

export const DEFAULT_WEEKLY_LIMITS = {
  speak_up: 10,
  active: 10,
};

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

/** ID hành vi hiển thị trực tiếp trên thẻ học sinh */
export const CARD_QUICK_BEHAVIOR_IDS = [
  'speak_up', 'active', 'chat_private', 'no_books',
];

/**
 * Danh mục hành vi cộng/trừ điểm
 * tier: positive | light | medium | heavy | quest
 */
export const POINT_BEHAVIORS = [
  { id: 'speak_up', label: 'Phát biểu', amount: 1, category: 'participation', tier: 'positive', repeatable: true, showDailyCount: true },
  { id: 'active', label: 'Tích cực', amount: 1, category: 'participation', tier: 'positive', repeatable: true },
  { id: 'help_friend', label: 'Giúp bạn trong lớp', amount: 2, category: 'bonus', tier: 'positive', repeatable: true },
  { id: 'quest_done', label: 'Hoàn thành quest', amount: 10, category: 'quest', tier: 'quest', repeatable: true },

  { id: 'chat_private', label: 'Nói chuyện riêng', amount: -1, category: 'violation', tier: 'light' },
  { id: 'no_books', label: 'Không mang sách vở', amount: -1, category: 'violation', tier: 'light' },
  { id: 'noisy', label: 'Làm ồn, mất trật tự', amount: -1, category: 'violation', tier: 'light' },
  { id: 'no_homework', label: 'Không làm BTVN', amount: -1, category: 'violation', tier: 'light' },

  { id: 'late', label: 'Đi học trễ', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'distracted', label: 'Không tập trung', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'dirty', label: 'Không vệ sinh lớp', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'talk_back', label: 'Nói leo, cãi lời', amount: -3, category: 'violation', tier: 'medium' },

  { id: 'fight', label: 'Gây gổ, đánh nhau', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'profanity', label: 'Nói tục, thiếu tôn trọng', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'vandalism', label: 'Phá hoại đồ dùng chung', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'cheat', label: 'Gian lận kiểm tra', amount: -15, category: 'violation', tier: 'heavy', requireReason: true },
];

export const BEHAVIOR_TIER_LABELS = {
  positive: '✨ Cộng điểm',
  quest: '🎯 Quest',
  light: '⚠️ Vi phạm nhẹ',
  medium: '⚠️ Vi phạm trung bình',
  heavy: '🚫 Vi phạm nặng (cần ghi lý do)',
};

export function getBehavior(id) {
  return POINT_BEHAVIORS.find((b) => b.id === id);
}

export function getCardQuickBehaviors() {
  return CARD_QUICK_BEHAVIOR_IDS.map((id) => getBehavior(id)).filter(Boolean);
}

export function getMoreBehaviors() {
  const quick = new Set(CARD_QUICK_BEHAVIOR_IDS);
  return POINT_BEHAVIORS.filter((b) => !quick.has(b.id));
}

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