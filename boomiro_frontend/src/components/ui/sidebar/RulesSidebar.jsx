'use client';

import { usePublicStore } from '@/app/store/publicStore';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../shadcn/sheet';
import { X } from 'lucide-react';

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

function RulesSidebar() {
  const open = usePublicStore(state => state.openRulesSidebar);
  const setOpen = usePublicStore(state => state.setOpenRulesSidebar);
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
      کاربر:
        'شخصی است که با فناوری ارتباطی به وبسایت یا اپلیکیشن های بومیرو متصل و از خدمات نرم افزاری بومیرو بهرمند می‌شود، کاربر شامل مهمان و میزبان است.',
      مهمان:
        'شخصی است که در وبسایت یا اپلیکیشن بومیرو ثبت‌نام کرده و برای اجاره اقامتگاهی در وبسایت یا اپلیکیشن بومیرو، برای میزبان پیامی مرتبط با رزرو و یا درخواست رزرو ارسال کرده باشد.',
      میزبان:
        'شخصی است که در وبسایت و یا اپلیکیشن بومیرو، ملک یا املاک متعلق به خود و یا تحت اختیار و کنترل خود را جهت اجاره به کاربران مهمان بومیرو ثبت کرده باشد.',
      شرکت: 'ارائه دهندۀ سرویس بومیرو.',
      اقامتگاه:
        'ملک خصوصی که توسط میزبان مربوطه برای اجاره و ارائه خدمات اقامتی به مهمانان و گردشگران، مهیا شده و در سایت بومیرو ثبت شده باشد.',
      بومیرو: 'سرویسی که شرکت مالک برند بومیرو ارائه می‌دهد.',
      'حساب کاربری':
        'حساب الکترونیکی است که افراد برای استفاده از سرویس بومیرو در نرم‌افزار بومیرو ایجاد کرده‌اند.',
      اعتبار:
        'مبلغی است که کاربران در کیف پول حساب کاربری خود، جهت استفاده از سرویس بومیرو شارژ می کنند.',
      'اجاره بها':
        'نرخ اجاره اقامتگاه که می بایست در ازای اقامت مهمان در اقامتگاه و به مدت مشخص، توسط مهمان به میزبان مربوطه پرداخت گردد.',
      رزرو: 'عبارتست از یک مجوز رسمی که توسط میزبان به مهمان مربوطه اعطا می گردد تا وارد یک اقامتگاه مشخص گردیده و در مدت زمانی مشخص، با تعداد همراهان معین و با شرایطی که مطابق با مقررات ثبت شده اقامتگاه و همچنین قوانین و مقررات سایت باشد، جهت اقامت موقت خود و همراهان خود مورد استفاده قرار دهد.',
    },
    userAccountRules: [
      'برای بهره مندی کامل از وبسایت همچون رزرو یک اقامتگاه یا اجاره دادن یک اقامتگاه، کاربر می بایست ثبت‌نام کرده و با ثبت اطلاعات کاربری مشخص شده به عضویت وبسایت درآید.',
      'تنها افرادی که بیش از ۱۸ سال سن و واجد اهلیت قانونی باشند می‌توانند اقدام به ساختن حساب کاربری در بومیرو کنند، افراد زیر 18 سال، می بایست تحت نظر والدین یا قیم قانونی خود از وبسایت استفاده کنند.',
      'کاربر با ثبت‌نام در بومیرو می‌پذیرد که قوانین و مقررات بومیرو را به صورت کامل مطالعه کرده و پذیرفته است.',
      'کاربر می‌پذیرد اطلاعات هویتی خود را به صورت صحیح، کامل و به‌ روز در سرویس بومیرو ثبت کند.',
      'هر فرد تنها می‌تواند یک حساب کاربری و با یک شماره موبایل در بومیرو داشته باشد.',
      'مسئولیت همۀ فعالیت‌هایی که از طریق حساب کاربری اشخاص در بومیرو یا سایر خدمات مربوط به بومیرو انجام می‌شود به عهدۀ کاربر است.',
      'مسئولیت حفظ امنیت اطلاعات حساب کاربری از جمله نام کاربری و رمز عبور به عهدۀ کاربر است.',
      'کاربر حق ندارد حساب کاربری خود را در اختیار اشخاص حقیقی و حقوقی ثالث قرار دهد، یا حساب خود را به فرد یا شرکت دیگری منتقل کند.',
    ],
    websiteUsageRules: [
      'کاربر متعهد به رعایت همۀ قوانین اخلاقی، شرعی و عرفی جمهوری اسلامی ایران در طی استفاده از خدمات بومیرو است.',
      'کاربر می‌پذیرد که بومیرو ارائه کننده خدمات اقامت نیست، بلکه ارائه کننده خدمات نرم‌افزاری از طریق وبسایت و اپلیکیشن های بومیرو است.',
      'تمامی خدمات سیستمی بومیرو به کاربران در 7 روز هفته و 24 ساعت شبانه روز فعال است.',
      'کاربر مهمان متعهد می‌شود که تعداد مهمانان و همراهان ورودی به اقامتگاه برابر با تعداد مهمانان ثبت شده در سند رزرو باشد.',
      'کاربر مهمان، تنها می تواند اقامتگاهی را برای اقامت خود و همراهان خود رزرو نماید.',
      'کاربر میزبان، مسئول و متعهد است تا پس از قطعی شدن یک رزرو، اقامتگاه مربوطه را با مشخصات و خدمات تعهد شده در سند رزرو، در اختیار مهمان قرار دهد.',
    ],
    pricesAndFees: [
      'مطابق سیاستهای کلان کسب و کار بومیرو و در جهت بسط و گسترش فرهنگ گردشگری و اقامت ساده و ارزان، کلیه اقامتگاههای ثبت شده در بومیرو و میزبانان مربوطه، با توجه به فصل و کشش بازار و مبتنی بر اصول مشتری مداری، به اعمال نرخ منصفانه دعوت می شوند.',
      'کاربر مهمان می‌پذیرد هزینۀ سرویس ارائه شده و اجاره بها یک اقامتگاه مشابه، ممکن است بسته به شرایط از جمله فصل، پیک سفر، تعداد نفرات و مدت رزرو، و یا عوامل دیگر متغیر باشد.',
      'پرداخت هزینۀ سرویس فقط از طریق روش‌هایی که توسط بومیرو مشخص می‌شود، می تواند صورت گیرد.',
    ],
    boomiroResponsibility: [
      'بومیرو تمام تلاش خود را جهت ارائه خدمات آنلاین به کاربران خود، در 7 روز هفته و 24 ساعت شبانه روز به انجام میرساند.',
      'بومیرو از طریق سازوکار واحد پشتیبانی امور مشتریان و از طریق میانجیگری، تمامی تلاش خود را جهت جلب رضایت کاربران، رفع اختلافات ایجاد شده در زمان استفاده از خدمات اقامتی بین کاربران و ایجاد صلح و سازش فی مابین آنها مبذول خواهد داشت.',
      'تمامی اطلاعات کاربر به عنوان اطلاعات محرمانه نزد بومیرو محافظت شده و به جز مواردی که در نمایه (پروفایل) کاربری در معرض دید سایر کاربران قرار می گیرد، دسترسی به آنها توسط اشخاص ثالث ممنوع می‌باشد.',
    ],
    userResponsibility: [
      'مسئولیت همۀ اقدامات و افعال کاربران مهمان و میزبان که ناشی از عدم رعایت قوانین جمهوری اسلامی ایران از جمله قانون مجازات اسلامی (ارتکاب جرم در هنگام اقامت) و قوانین مدنی (ورود خسارت به اموال کاربران) باشد، برعهدۀ شخص متخلف بوده و بومیرو هیچ گونه مسئولیتی در قبال اعمال و افعال فوق نداشته و نخواهد داشت.',
      'کاربر متعهد می‌شود هیچ‌گاه از سرویس بومیرو به صورتی که به بومیرو یا شرکا یا کاربران آن صدمه‌ای وارد کند استفاده نکند.',
      'مسئولیت رعایت همۀ قوانین و مقررات جاری مرتبط با اجاره اقامتگاه، از جمله فراهم آوردن ملزومات ایمنی اقامتگاه، برقراری بیمه حوادث، پرداخت مالیات و عوارض قانونی و همچنین کسب مجوزهای لازم از نهادهای مربوطه مطابق قوانین کشوری و منطقه ای، بر عهده کاربر میزبان است.',
    ],
    privacyPolicy: [
      'رعایت حریم شخصی کاربران برای بومیرو بسیار حائز اهمیت است.',
      'اطلاعات محرمانه شما، در صورت نیاز برای حل اختلاف حقوقی مابین مهمان و میزبان، برای ایفای حقوق و دارایی طرفین، برای حفظ امنیت طرفین یا امنیت نفر سوم، یا در صورت عدم رعایت قوانین مربوطه، به دستور مقام صالح در اختیار مراجع قانونی قرار خواهد گرفت.',
      'بومیرو متعهد می‏‌شود در حد توان از حریم شخصی کاربر دفاع کند و در این راستا، تکنولوژی مورد نیاز برای هرچه مطمئن‏‌تر و امن‏‌تر شدن استفاده شما از سایت را، توسعه دهد.',
    ],
  };

  const handleOpenChange = isOpen => {
    setOpen(isOpen);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl">
        <SheetHeader>
          <div className="flex items-center justify-between gap-[10px]">
            <button
              onClick={() => handleOpenChange(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 hover:text-gray-800 lg:hidden"
              aria-label="بستن"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex-1 text-right">
              <SheetTitle className="text-xl font-bold">قوانین و مقررات بومیرو</SheetTitle>
              <SheetDescription className="text-right">
                لطفاً قوانین و مقررات زیر را با دقت مطالعه فرمایید
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)] pr-4">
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
                  <div
                    key={index}
                    className="rounded-lg border-r-4 border-green-500 bg-green-50 p-3"
                  >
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

            <Separator />

            {/* نرخ ها و کارمزدها */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Badge variant="default" className="bg-yellow-600">
                  ماده 4 - نرخ ها، هدایا و کارمزدها
                </Badge>
              </div>
              <div className="space-y-3">
                {rulesData.pricesAndFees.map((rule, index) => (
                  <div
                    key={index}
                    className="rounded-lg border-r-4 border-yellow-500 bg-yellow-50 p-3"
                  >
                    <p className="text-sm leading-relaxed text-gray-700">
                      <span className="font-semibold text-yellow-600">4-{index + 1}-</span> {rule}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <Separator />

            {/* مسئولیت بومیرو */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Badge variant="default" className="bg-indigo-600">
                  ماده 5 - مسئولیت بومیرو
                </Badge>
              </div>
              <div className="space-y-3">
                {rulesData.boomiroResponsibility.map((rule, index) => (
                  <div
                    key={index}
                    className="rounded-lg border-r-4 border-indigo-500 bg-indigo-50 p-3"
                  >
                    <p className="text-sm leading-relaxed text-gray-700">
                      <span className="font-semibold text-indigo-600">5-{index + 1}-</span> {rule}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <Separator />

            {/* مسئولیت کاربران */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Badge variant="default" className="bg-pink-600">
                  ماده 6 - مسئولیت کاربران
                </Badge>
              </div>
              <div className="space-y-3">
                {rulesData.userResponsibility.map((rule, index) => (
                  <div key={index} className="rounded-lg border-r-4 border-pink-500 bg-pink-50 p-3">
                    <p className="text-sm leading-relaxed text-gray-700">
                      <span className="font-semibold text-pink-600">6-{index + 1}-</span> {rule}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <Separator />

            {/* حریم خصوصی */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Badge variant="default" className="bg-red-600">
                  حریم خصوصی کاربران
                </Badge>
              </div>
              <div className="space-y-3">
                {rulesData.privacyPolicy.map((rule, index) => (
                  <div key={index} className="rounded-lg border-r-4 border-red-500 bg-red-50 p-3">
                    <p className="text-sm leading-relaxed text-gray-700">{rule}</p>
                  </div>
                ))}
              </div>
            </section>

            <Separator />

            {/* اطلاعات مهم */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Badge variant="default" className="bg-gray-600">
                  اطلاعات مهم
                </Badge>
              </div>
              <div className="space-y-4">
                {/* <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <h4 className="mb-2 font-semibold text-blue-700">مرجع قوانین:</h4>
                  <p className="mb-2 text-sm text-gray-700">
                    برای مشاهده آخرین نسخه قوانین و مقررات وبسایت بومیرو، لطفاً به آدرس زیر مراجعه
                    کنید:
                  </p>
                  <p className="font-semibold text-blue-600">www.Boomiro.com/rules</p>
                </div> */}

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <h4 className="mb-2 font-semibold text-amber-700">توجه:</h4>
                  <p className="text-sm text-gray-700">
                    بومیرو صرفاً یک پلتفرم آنلاین می‌باشد و همیشه آژانس مجری تور نیست مگر آنکه در
                    توضیحات آن قید شود. بومیرو کاملاً مطابق قوانین و مقررات مربوطه (اعم از قوانین و
                    مقررات میراث فرهنگی) عمل می‌نماید.
                  </p>
                </div>

                <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                  <h4 className="mb-2 font-semibold text-green-700">نمایندگی/شعبه:</h4>
                  <p className="text-sm text-gray-700">
                    بومیرو در هیچ نقطه‌ای از کشور شعبه یا نمایندگی فروش و یا خدمات پس از فروش ندارد
                    و کلیه سرویس‌ها، تراکنش‌های مالی و خدمات قابل ارائه، از طریق دفتر مرکزی پردازش و
                    مدیریت می‌شود.
                  </p>
                </div>
              </div>
            </section>

            {/* فاصله اضافی در انتها */}
            <div className="h-8"></div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

export default RulesSidebar;
