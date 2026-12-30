/**
 * پست بک‌اند province/category واقعی می‌دهد، نه اسلاگ‌های ثابتِ قدیمی — پس رنگ
 * دیگر hardcode به هر استان نیست؛ از یک پالت ثابت به‌صورت قطعی (hash) انتخاب
 * می‌شود تا هر استان/دسته همیشه همان رنگ را بگیرد، بدون نگه‌داشتن نگاشتی جدا.
 * تن‌ها همان پالت پارچه‌های رنگرزی‌شده‌ی قبلی است، فقط عمومی شده.
 */
const PALETTE = [
  { accent: '#159D9B', tint: '#E7F7F6' },
  { accent: '#C98A2E', tint: '#FBF1E1' },
  { accent: '#5C6B3F', tint: '#EEF2E4' },
  { accent: '#A6562E', tint: '#F7E9E1' },
  { accent: '#3F6B63', tint: '#E6EFEC' },
  { accent: '#B4442F', tint: '#F8E5E0' },
  { accent: '#8A6D3B', tint: '#F3ECDD' },
  { accent: '#2E6B7A', tint: '#E5F1F3' },
];

const hashKey = key => {
  const text = String(key ?? '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const themeFor = key => PALETTE[hashKey(key) % PALETTE.length];
