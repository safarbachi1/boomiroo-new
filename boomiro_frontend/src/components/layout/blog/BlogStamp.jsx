/**
 * برچسبِ گوشه — نقطه‌ی رنگی + متن، مثل مهرِ گذرنامه روی عکس مقصد.
 * همان زبان بصری‌ای که در سکشن اقلیم‌های promo استفاده شده، اینجا هم تکرار
 * می‌شود تا محتوای سفر در کل سایت یک هویت داشته باشد.
 */
function BlogStamp({ label, color = '#159D9B', className = '' }) {
  if (!label) return null;

  return (
    <span
      className={`inline-flex w-fit items-center gap-[6px] rounded-full bg-white px-[10px] py-[5px] text-[11px] font-[700] shadow-[0_4px_14px_-6px_rgba(16,24,40,0.35)] ${className}`}
      style={{ color }}
    >
      <span
        aria-hidden="true"
        className="h-[6px] w-[6px] shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}

export default BlogStamp;
