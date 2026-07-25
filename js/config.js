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
 * Default student avatar — original purple wizard.
 * avatar_config: { pose, skin, cloak, accessory }
 */
export const DEFAULT_AVATAR = {
  pose: 'idle',
  skin: 'cream',
  cloak: 'purple',
  accessory: 'none',
};

export const AVATAR_OPTIONS = {
  pose: [
    { id: 'idle', label: 'Idle' },
    { id: 'wave', label: 'Wave' },
    { id: 'jump', label: 'Jump' },
    { id: 'sit', label: 'Sit' },
    { id: 'cheer', label: 'Cheer' },
    { id: 'shy', label: 'Shy' },
    { id: 'tip', label: 'Tip' },
    { id: 'sleep', label: 'Sleep' },
  ],
  skin: [
    { id: 'cream', label: 'Cream', color: '#FFFDF8' },
    { id: 'fair', label: 'Fair', color: '#FFE4C8' },
    { id: 'peach', label: 'Peach', color: '#F2C8A0' },
    { id: 'honey', label: 'Honey', color: '#E0A878' },
    { id: 'tan', label: 'Tan', color: '#C48A5A' },
    { id: 'deep', label: 'Deep', color: '#A06B45' },
  ],
  cloak: [
    { id: 'purple', label: 'Purple', color: '#7B5CFF' },
    { id: 'sky', label: 'Sky', color: '#5BAFE8' },
    { id: 'mint', label: 'Mint', color: '#6BCB8A' },
    { id: 'coral', label: 'Coral', color: '#F08070' },
    { id: 'pink', label: 'Pink', color: '#E88AB0' },
    { id: 'lavender', label: 'Lavender', color: '#A890E0' },
    { id: 'navy', label: 'Navy', color: '#4A6AD4' },
    { id: 'lemon', label: 'Lemon', color: '#E8C84A' },
  ],
  accessory: [
    { id: 'none', label: 'None' },
    { id: 'flower', label: 'Flower' },
    { id: 'ball', label: 'Ball' },
    { id: 'star', label: 'Star' },
    { id: 'cat', label: 'Cat' },
    { id: 'sword', label: 'Sword' },
    { id: 'bow', label: 'Bow' },
    { id: 'pan_egg', label: 'Egg pan' },
    { id: 'heart', label: 'Heart' },
    { id: 'book', label: 'Book' },
    { id: 'candy', label: 'Candy' },
  ],
};

/** Behaviors shown as quick buttons on student cards */
export const CARD_QUICK_BEHAVIOR_IDS = [
  'speak_up', 'active', 'chat_private', 'no_books',
];

/**
 * Point behaviors
 * tier: positive | light | medium | heavy | quest
 */
export const POINT_BEHAVIORS = [
  { id: 'speak_up', label: 'Speak up', amount: 1, category: 'participation', tier: 'positive', repeatable: true, showDailyCount: true },
  { id: 'active', label: 'Active', amount: 1, category: 'participation', tier: 'positive', repeatable: true, showDailyCount: true },
  { id: 'help_friend', label: 'Help a friend', amount: 2, category: 'bonus', tier: 'positive', repeatable: true },
  { id: 'quest_done', label: 'Complete quest', amount: 10, category: 'quest', tier: 'quest', repeatable: true },

  { id: 'chat_private', label: 'Private chatting', amount: -1, category: 'violation', tier: 'light' },
  { id: 'no_books', label: 'No books', amount: -1, category: 'violation', tier: 'light' },
  { id: 'noisy', label: 'Noisy / disruptive', amount: -1, category: 'violation', tier: 'light' },
  { id: 'no_homework', label: 'No homework', amount: -1, category: 'violation', tier: 'light' },

  { id: 'late', label: 'Late', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'distracted', label: 'Off-task', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'dirty', label: 'Messy desk/class', amount: -2, category: 'violation', tier: 'medium' },
  { id: 'talk_back', label: 'Talking back', amount: -3, category: 'violation', tier: 'medium' },

  { id: 'fight', label: 'Fighting', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'profanity', label: 'Disrespectful language', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'vandalism', label: 'Damaging class property', amount: -10, category: 'violation', tier: 'heavy', requireReason: true },
  { id: 'cheat', label: 'Cheating on a test', amount: -15, category: 'violation', tier: 'heavy', requireReason: true },
];

export const BEHAVIOR_TIER_LABELS = {
  positive: '✨ Bonus points',
  quest: '🎯 Quest',
  light: '⚠️ Light issue',
  medium: '⚠️ Medium issue',
  heavy: '🚫 Serious issue (reason required)',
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

/** Behaviors that show a daily count under the avatar */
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
  { id: 'q1', class_id: 'demo-class-1', title: 'Speak up 3 times this week', description: 'Raise your hand and answer', reward_points: 15, status: 'active' },
  { id: 'q2', class_id: 'demo-class-1', title: 'Help clean the classroom', description: 'Keep our class tidy together', reward_points: 10, status: 'active' },
];