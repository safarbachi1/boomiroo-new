import { Checkbox } from '../../shadcn/checkbox';

// Custom UI Components
const ScrollArea = ({ children, className = '' }) => (
  <div className={`overflow-x-hidden overflow-y-auto ${className}`}>{children}</div>
);

const Separator = ({ className = '' }) => <div className={`my-4 h-px bg-gray-200 ${className}`} />;

const Badge = ({ children, className = '', variant = 'default' }) => {
  const baseClasses = 'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold';
  const variantClasses = variant === 'default' ? 'text-white' : 'bg-gray-100 text-gray-800';

  return <span className={`${baseClasses} ${variantClasses} ${className}`}>{children}</span>;
};

function FinalSettingsForms({
  termsAccepted,
  setTermsAccepted,
  requiresApproval,
  setRequiresApproval,
  isPendingApproval = false,
}) {
  // Complete rules data structure with all sections
  const rulesData = {
    generalRules: [
      'کلیه اصول و رویه‌های بومیرو منطبق با قوانین جمهوری اسلامی ایران، قانون تجارت الکترونیک و قانون حمایت از حقوق مصرف کننده است و متعاقبا کاربر نیز موظف به رعایت قوانین مرتبط می‌باشد.',
      'هرگونه فعالیت در وبسایت بومیرو از جمله ورود به وبسایت، مشاهده و مقایسه اقامتگاه ها و خدمات و توضیحات ارایه شده، ثبت‌نام و استفاده از حساب کاربری، ثبت و انتشار اقامتگاه جهت اجاره، ثبت درخواست رزرو اقامتگاه و یا هرگونه استفاده از وبسایت و اپلیکیشن بومیرو، به معنای آگاه بودن کاربر از قوانین سایت بومیرو و نحوه استفاده از سرویس‌های آن و به معنی پذیرش کامل متن فعلی قوانین و مقررات سایت بومیرو است.',
      'حق هرگونه تجدید نظر و به روز آوری قوانین و مقررات سایت و همچنین عملکرد و محتوای وبسایت، اپلیکیشن های آن و کارمزد خدمات وبسایت، در هر زمان و بدون اطلاع قبلی، برای بومیرو محفوظ است.',
      'لازم به ذکر است قوانین و مقررات مندرج در این صفحه، از تاریخ نشر یا بروزآوری آن، از همان لحظه انتشار، قابل اجرا است و جایگزین کلیه توافق‏‌های قبلی محسوب می‏‌شود.',
      'اگر با تغييرات ايجاد شده در قوانین وبسایت مخالف باشيد، مي توانيد حساب کاربری خود را در هر زمان که تمایل داشتید ببنديد. بدیهی است که ادامه کار شما در وبسایت بومیرو، به معنی پذیرش تغییرات حاصل شده و مقررات و قوانین به روز شده بومیرو می‌باشد.',
    ],
    definitions: {
      بومیرو:
        'شرکتی است که با هدف تسهیل و تسریع در فرآیند اجاره اقامتگاه‌ها و ارائه خدمات مرتبط با گردشگری فعالیت می‌کند.',
      کاربر: 'هر شخص حقیقی یا حقوقی که از خدمات وبسایت و اپلیکیشن بومیرو استفاده می‌کند.',
      میزبان: 'کاربری که اقامتگاه خود را از طریق بومیرو برای اجاره ارائه می‌دهد.',
      مهمان: 'کاربری که از طریق بومیرو اقامتگاه اجاره می‌کند.',
      اقامتگاه:
        'هر نوع محل اقامت شامل خانه، آپارتمان، ویلا، هتل، مهمانسرا و سایر انواع اقامتگاه‌ها.',
      رزرو: 'فرآیند اجاره اقامتگاه از طریق بومیرو.',
      قیمت: 'مبلغی که مهمان برای اجاره اقامتگاه پرداخت می‌کند.',
      کارمزد: 'مبلغی که بومیرو بابت ارائه خدمات از میزبان دریافت می‌کند.',
    },
    userAccountRules: [
      'برای استفاده از خدمات بومیرو، کاربر باید حساب کاربری ایجاد کند.',
      'کاربر موظف است اطلاعات صحیح و کامل در حساب کاربری خود وارد کند.',
      'کاربر مسئول حفظ امنیت حساب کاربری خود است.',
      'بومیرو حق دارد در صورت نقض قوانین، حساب کاربری را مسدود یا حذف کند.',
    ],
    websiteUsageRules: [
      'کاربر حق استفاده از وبسایت برای اهداف غیرقانونی را ندارد.',
      'کاربر نباید محتوای نامناسب یا توهین‌آمیز منتشر کند.',
      'کاربر حق کپی‌برداری از محتوای وبسایت را ندارد.',
      'کاربر موظف است از قوانین کپی‌رایت پیروی کند.',
    ],
  };

  return (
    <>
      <ScrollArea className="max-h-[600px]">
        <div className="space-y-6 text-right" dir="rtl">
          {/* قوانین عمومی */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="default" className="bg-blue-600">
                قوانین عمومی
              </Badge>
            </div>
            <div className="space-y-3">
              {rulesData.generalRules.map((rule, index) => (
                <div key={index} className="rounded-lg border-r-4 border-blue-500 bg-gray-50 p-3">
                  <p className="text-sm leading-relaxed text-gray-700">
                    <span className="font-semibold text-blue-600">{index + 1}-</span> {rule}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <Separator />

          {/* تعاریف و اصطلاحات */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="default" className="bg-green-600">
                ماده 1 - تعاریف و اصطلاحات
              </Badge>
            </div>
            <div className="space-y-3">
              {Object.entries(rulesData.definitions).map(([term, definition], index) => (
                <div key={index} className="rounded-lg border-r-4 border-green-500 bg-green-50 p-3">
                  <h4 className="mb-2 font-semibold text-green-700">{term}:</h4>
                  <p className="text-sm leading-relaxed text-gray-700">{definition}</p>
                </div>
              ))}
            </div>
          </section>

          <Separator />

          {/* حساب کاربری */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="default" className="bg-purple-600">
                ماده 2 - حساب کاربری
              </Badge>
            </div>
            <div className="space-y-3">
              {rulesData.userAccountRules.map((rule, index) => (
                <div
                  key={index}
                  className="rounded-lg border-r-4 border-purple-500 bg-purple-50 p-3"
                >
                  <p className="text-sm leading-relaxed text-gray-700">
                    <span className="font-semibold text-purple-600">2-{index + 1}-</span> {rule}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <Separator />

          {/* استفاده از وبسایت */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="default" className="bg-orange-600">
                ماده 3 - استفاده از وبسایت
              </Badge>
            </div>
            <div className="space-y-3">
              {rulesData.websiteUsageRules.map((rule, index) => (
                <div
                  key={index}
                  className="rounded-lg border-r-4 border-orange-500 bg-orange-50 p-3"
                >
                  <p className="text-sm leading-relaxed text-gray-700">
                    <span className="font-semibold text-orange-600">3-{index + 1}-</span> {rule}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </ScrollArea>

      <div className="flex-start mt-6 gap-[6px]">
        <Checkbox
          checked={termsAccepted}
          onCheckedChange={setTermsAccepted}
          disabled={isPendingApproval}
          className="data-[state=checked]:bg-brand-primary disabled:opacity-50"
        />
        <p className="text-[14px] font-[600] text-[#0c0c0c]">
          قوانین وب سایت را خوانده ام و محتوای آن را میپذیرم.
        </p>
      </div>
      <div className="flex-start items-center gap-[6px]">
        <span className="ml-2 text-[14px] font-[600] text-[#0c0c0c]">
          آیا نیاز به تایید میزبان دارد؟
        </span>
        <div className="flex gap-4">
          <label className="flex cursor-pointer items-center gap-1">
            <input
              type="radio"
              name="hostApproval"
              value="yes"
              checked={requiresApproval === true}
              onChange={() => setRequiresApproval(true)}
              disabled={isPendingApproval}
              className="accent-brand-primary disabled:opacity-50"
            />
            <span className="text-[14px] text-[#0c0c0c]">بله</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1">
            <input
              type="radio"
              name="hostApproval"
              value="no"
              checked={requiresApproval === false}
              onChange={() => setRequiresApproval(false)}
              disabled={isPendingApproval}
              className="accent-brand-primary disabled:opacity-50"
            />
            <span className="text-[14px] text-[#0c0c0c]">خیر</span>
          </label>
        </div>
      </div>
    </>
  );
}

export default FinalSettingsForms;
