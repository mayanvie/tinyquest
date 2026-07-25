// Cấu hình Supabase — thay bằng giá trị từ Supabase Dashboard
export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

export const DEMO_MODE = !SUPABASE_URL || !SUPABASE_ANON_KEY;

/** Toast "Hoàn tác" hiện vài giây sau mỗi thao tác */
export const TOAST_UNDO_MS = 6 * 1000;
/** Cửa sổ xóa giao dịch nhầm trong lịch sử (vài phút) */
export const DELETE_WINDOW_MS = 5 * 60 * 1000;
/** Alias cũ — giữ tương thích nếu có import */
export const UNDO_WINDOW_MS = TOAST_UNDO_MS;

export const DEFAULT_WEEKLY_LIMITS = {
  speak_up: 10,
  active: 10,
};

/**
 * Default equipped avatar (JSON stored per student).
 * Keys: skin, hair_style, hair_color, eyes, outfit, outfit_color, accessory, pet
 */
export const DEFAULT_AVATAR = {
  skin: 'light',
  hair_style: 'bangs',
  hair_color: 'slate',
  eyes: 'round',
  outfit: 'tshirt',
  outfit_color: 'mint',
  accessory: 'none',
  pet: 'none',
};

export const AVATAR_OPTIONS = {
  skin: [
    { id: 'fair', label: 'Fair', color: '#FFE8D4' },
    { id: 'light', label: 'Peach', color: '#F5C9A8' },
    { id: 'medium', label: 'Medium', color: '#D4A074' },
    { id: 'tan', label: 'Tan', color: '#C08A58' },
    { id: 'brown', label: 'Deep', color: '#9A6B45' },
  ],
  hair_style: [
    { id: 'bangs', label: 'Bangs' },
    { id: 'short', label: 'Short + cowlick' },
    { id: 'bob', label: 'Bob' },
    { id: 'pigtails', label: 'Pigtails' },
    { id: 'ponytail', label: 'Ponytail' },
    { id: 'curly', label: 'Curly' },
    { id: 'long', label: 'Long' },
  ],
  hair_color: [
    { id: 'black', label: 'Black', color: '#2C2A32' },
    { id: 'slate', label: 'Slate', color: '#5A6A78' },
    { id: 'brown', label: 'Brown', color: '#8B5E3C' },
    { id: 'ginger', label: 'Ginger', color: '#E07840' },
    { id: 'blonde', label: 'Blonde', color: '#E8C070' },
    { id: 'coral', label: 'Coral', color: '#E05560' },
    { id: 'pink', label: 'Pink', color: '#F4A7B9' },
    { id: 'blue', label: 'Blue', color: '#4A8FD4' },
  ],
  eyes: [
    { id: 'round', label: 'Round' },
    { id: 'soft', label: 'Soft' },
    { id: 'sparkle', label: 'Sparkle' },
    { id: 'smile', label: 'Happy' },
  ],
  outfit: [
    { id: 'tshirt', label: 'Tee' },
    { id: 'dress', label: 'School dress' },
    { id: 'plaid', label: 'Blazer + shorts' },
    { id: 'overalls', label: 'Overalls' },
    { id: 'hoodie', label: 'Hoodie' },
  ],
  outfit_color: [
    { id: 'mint', label: 'Mint', color: '#A8C97A' },
    { id: 'cream', label: 'Beige', color: '#D4B896' },
    { id: 'coral', label: 'Peach', color: '#E8A898' },
    { id: 'lavender', label: 'Lavender', color: '#D4C4E8' },
    { id: 'sky', label: 'Sky', color: '#B5D4E8' },
    { id: 'lemon', label: 'Cream yellow', color: '#F0D878' },
    { id: 'plaid_tan', label: 'Tan', color: '#C4A06A' },
  ],
  accessory: [
    { id: 'none', label: 'None' },
    { id: 'hat', label: 'Sun hat' },
    { id: 'beret', label: 'Beret' },
    { id: 'beanie', label: 'Beanie' },
    { id: 'cap', label: 'Cap' },
    { id: 'glasses', label: 'Glasses' },
    { id: 'bow', label: 'Bow' },
    { id: 'flower', label: 'Flower' },
  ],
  pet: [
    { id: 'none', label: 'None' },
    { id: 'cat', label: 'Cat' },
    { id: 'dog', label: 'Dog' },
    { id: 'bunny', label: 'Bunny' },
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
  { id: 'active', label: 'Tích cực', amount: 1, category: 'participation', tier: 'positive', repeatable: true, showDailyCount: true },
  { id: 'help_friend', label: 'Giúp bạn trong lớp', amount: 2, category: 'bonus', tier: 'positive', repeatable: true },
  { id: 'quest_done', label: 'Hoàn thành quest', amount: 10, category: 'quest', tier: 'quest', repeatable: true },

  { id: 'chat_private', label: 'Nói chuyện riêng', amount: -1, category: 'violation', tier: 'light' },
  { id: 'no_books', label: 'Không mang sách vở', amount: -1, category: 'violation', tier: 'light' },
  { id: 'noisy', label: 'Làm ồn, mất trật tự', amount: -1, category: 'violation', tier: 'light' },
  { id: 'no_homework', label: 'Không làm bài tập về nhà', amount: -1, category: 'violation', tier: 'light' },

  { id: 'late', label: 'Đi học trễ', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'distracted', label: 'Không tập trung, làm việc riêng', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'dirty', label: 'Không giữ gìn vệ sinh lớp/bàn học', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'talk_back', label: 'Nói leo, cãi lời khi GV đang giảng', amount: -3, category: 'violation', tier: 'medium' },

  { id: 'fight', label: 'Gây gổ, đánh nhau với bạn', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'profanity', label: 'Nói tục, thiếu tôn trọng bạn bè/GV', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'vandalism', label: 'Phá hoại đồ dùng chung của lớp', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'cheat', label: 'Gian lận trong kiểm tra', amount: -15, category: 'violation', tier: 'heavy', requireReason: true },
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

/** Hành vi hiển thị số đếm dưới avatar */
export function getDailyCountBehaviors() {
  return POINT_BEHAVIORS.filter((b) => b.showDailyCount);
}

export const ITEM_CATEGORIES = [
  { id: 'outfit', label: 'Outfits', icon: 'outfit' },
  { id: 'accessory', label: 'Accessories', icon: 'accessory' },
  { id: 'pet', label: 'Pets', icon: 'pet' },
  { id: 'tool', label: 'Tools', icon: 'tool' },
];

export const DEMO_SHOP_ITEMS = [
  { id: 'item1', class_id: 'demo-class-1', name: 'Lavender hoodie', description: 'Cozy warm hoodie', category: 'outfit', slot: 'body', price: 50, sprite_config: { outfit: 'hoodie', outfit_color: 'lavender' }, icon: 'hoodie', is_active: true },
  { id: 'item2', class_id: 'demo-class-1', name: 'Coral dress', description: 'Cute dress', category: 'outfit', slot: 'body', price: 60, sprite_config: { outfit: 'dress', outfit_color: 'coral' }, icon: 'dress', is_active: true },
  { id: 'item3', class_id: 'demo-class-1', name: 'Sun hat', description: 'Soft wide-brim hat', category: 'accessory', slot: 'accessory', price: 30, sprite_config: { accessory: 'hat' }, icon: 'hat', is_active: true },
  { id: 'item4', class_id: 'demo-class-1', name: 'Round glasses', description: 'Look smart', category: 'accessory', slot: 'accessory', price: 25, sprite_config: { accessory: 'glasses' }, icon: 'glasses', is_active: true },
  { id: 'item5', class_id: 'demo-class-1', name: 'Orange cat', description: 'Cute companion', category: 'pet', slot: 'pet', price: 80, sprite_config: { pet: 'cat' }, icon: 'cat', is_active: true },
  { id: 'item6', class_id: 'demo-class-1', name: 'White bunny', description: 'Hops beside you', category: 'pet', slot: 'pet', price: 75, sprite_config: { pet: 'bunny' }, icon: 'bunny', is_active: true },
];

export const DEMO_QUESTS = [
  { id: 'q1', class_id: 'demo-class-1', title: 'Phát biểu 3 lần trong tuần', description: 'Tích cực giơ tay trả lời', reward_points: 15, status: 'active' },
  { id: 'q2', class_id: 'demo-class-1', title: 'Giúp bạn dọn lớp', description: 'Cùng nhau giữ lớp sạch đẹp', reward_points: 10, status: 'active' },
];