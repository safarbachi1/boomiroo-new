export default function FaqHero() {
  return (
    <div className="quick-access-texture bg-white px-4 py-20 text-center">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-txt-900 mb-4 text-4xl font-bold md:text-5xl">
          چطور می‌توانیم کمکتان کنیم؟
        </h1>
        <p className="text-txt-500 mb-8 text-lg">پاسخ سوالات متداول خود را در اینجا پیدا کنید</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <span className="bg-brand-primary cursor-pointer rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-white transition-colors">
            نحوه ثبت نام
          </span>
          <span className="bg-brand-primary cursor-pointer rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-white transition-colors">
            مشکلات پرداخت
          </span>
          <span className="bg-brand-primary cursor-pointer rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-white transition-colors">
            پیگیری سفارش
          </span>
          <span className="bg-brand-primary cursor-pointer rounded-full border border-gray-200 px-5 py-2 text-sm font-medium text-white transition-colors">
            قوانین و مقررات
          </span>
        </div>
      </div>
    </div>
  );
}
