'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { redirect } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import Icon from '@/components/ui/icon';
import {
  PictureIcon,
  ShieldIcon,
  SupportIcon,
  StarIcon,
  ProfileIcon,
  CardIcon,
  DocumentIcon,
  InfoIcon,
  UsersIcon,
  DollarIcon,
  CheckIcon,
} from '@/icons';
import { getUserProfile } from '@/lib/server/actions/profile';
import { getLastReservedData } from '@/lib/server/actions/accommodations';
import { getToken, getUser } from '@/lib/server/actions/cookies';
import { DotsLoading } from '@/components/ui/loading';

function HostContent() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [addAccomLoading, setAddAccomLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsVisible(true);

    // Auto-animate sections
    const timer = setInterval(() => {
      setActiveSection(prev => (prev + 1) % 3);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  const handleNavigateToCreateAccommodation = async () => {
    setAddAccomLoading(true);
    const token = await getToken();
    if (!token) {
      toast.error('لطفا به حساب کاربری خود وارد شوید');
      redirect('/');
    }

    const { getRes, getErr } = await getUserProfile(token);
    if (getRes) {
      // Check if user has completed required profile fields
      const { address, national_code, education_id } = getRes.user;

      if (!address || !national_code || education_id === null || education_id === '') {
        toast.error('ابتدا پروفایل خود را تکمیل کنید');
        router.push('/profile/user');
        setAddAccomLoading(false);
        return;
      }

      const { lastRes, lastErr } = await getLastReservedData(token);
      if (lastRes) {
        router.push(`/accommodations/add/${lastRes?.data?.id}`);
      } else if (lastErr) {
        toast.error(
          typeof lastErr.message === 'string' ? lastErr.message : JSON.stringify(lastErr.message),
        );
      }
    } else if (getErr) {
      redirect('/');
    }
    setAddAccomLoading(false);
  };
  // Data arrays for sections
  const sections = [
    {
      id: 1,
      title: 'ثبت‌نام در بومیرو',
      description: 'اولین قدم برای تبدیل شدن به بومبان، ایجاد حساب کاربری در پلتفرم بومیرو است',
      steps: [
        {
          icon: ProfileIcon,
          title: 'ایجاد حساب کاربری',
          description:
            'با وارد کردن شماره موبایل و ایمیل خود، حساب کاربری جدید در بومیرو ایجاد کنید. فرآیند ثبت‌نام بسیار ساده و سریع است.',
        },
        {
          icon: ShieldIcon,
          title: 'تأیید هویت شخصی',
          description:
            'تصویر واضح از کارت ملی یا شناسنامه خود را برای تأیید هویت آپلود کنید. این مرحله برای امنیت شما و مهمان‌ها ضروری است.',
        },
        {
          icon: CardIcon,
          title: 'اطلاعات حساب بانکی',
          description:
            'شماره حساب یا کارت بانکی معتبر برای دریافت پرداخت‌ها ثبت کنید. این اطلاعات کاملاً محرمانه و امن نگهداری می‌شود.',
        },
      ],
    },
    {
      id: 2,
      title: 'ثبت اقامتگاه',
      description: 'اقامتگاه خود را با جزئیات کامل در پلتفرم بومیرو معرفی و ثبت کنید',
      steps: [
        {
          icon: PictureIcon,
          title: 'آپلود تصاویر اقامتگاه',
          description:
            'عکس‌های با کیفیت از تمام فضاهای اقامتگاه، اتاق‌ها، آشپزخانه، حمام و محیط اطراف آپلود کنید. تصاویر جذاب، کلید موفقیت شماست.',
        },
        {
          icon: InfoIcon,
          title: 'معرفی امکانات و تجهیزات',
          description:
            'فهرست کاملی از امکانات موجود مانند وای‌فای، تلویزیون، یخچال، ماشین لباسشویی و سایر تجهیزات را وارد کنید تا مهمان‌ها بدانند چه انتظاری داشته باشند.',
        },
        {
          icon: StarIcon,
          title: 'تعیین قیمت و قوانین',
          description:
            'بر اساس موقعیت، امکانات و قیمت‌های مشابه در منطقه، قیمت مناسب تعیین کنید و قوانین اقامتگاه خود را مشخص کنید.',
        },
      ],
    },
    {
      id: 3,
      title: 'تبدیل به بومبان',
      description: 'پس از تأیید اطلاعات، رسماً به عنوان بومبان فعالیت خود را آغاز کنید',
      steps: [
        {
          icon: CheckIcon,
          title: 'تأیید نهایی اطلاعات',
          description:
            'تیم بومیرو اطلاعات و مدارک شما را بررسی می‌کند. این فرآیند معمولاً ۲۴ تا ۴۸ ساعت طول می‌کشد.',
        },
        {
          icon: SupportIcon,
          title: 'دریافت آموزش‌های لازم',
          description:
            'راهنمای کامل میزبانی، نکات مهم پذیرایی و نحوه استفاده از پنل بومبان را دریافت کنید تا آماده شروع کار باشید.',
        },
        {
          icon: UsersIcon,
          title: 'شروع پذیرایی از مهمان‌ها',
          description:
            'اقامتگاه شما منتشر می‌شود و می‌توانید اولین رزروها را دریافت کنید. به جمع بومبان‌های موفق بپیوندید!',
        },
      ],
    },
  ];

  const benefits = [
    {
      icon: DollarIcon,
      title: 'درآمد مناسب ماهانه',
      description: 'با ثبت اقامتگاه در بومیرو، درآمد مناسبی بر اساس موقعیت و امکانات اقامتگاه خود کسب کنید',
    },
    {
      icon: StarIcon,
      title: 'افزایش شهرت و اعتبار',
      description: 'با دریافت نظرات مثبت مهمان‌ها، اعتبار و شهرت اقامتگاه خود را افزایش دهید',
    },
    {
      icon: SupportIcon,
      title: 'راهنمایی در تمام مراحل',
      description: 'از ثبت‌نام تا اولین رزرو، تیم متخصص بومیرو در کنار شما خواهد بود',
    },
  ];

  return (
    <section className="w-full overflow-hidden bg-gray-50/30">
      {/* Animated Brand Header Banner */}
      <div className="from-brand-primary via-brand-primary to-brand-primary/90 relative w-full overflow-hidden bg-gradient-to-r px-[24px] py-[20px]">
        {/* Floating Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 h-[200px] w-[200px] animate-pulse rounded-full bg-white/10 blur-3xl" />
          <div className="absolute top-0 right-0 h-[150px] w-[150px] animate-bounce rounded-full bg-white/5 blur-2xl" />
          <div className="absolute bottom-0 left-1/3 h-[100px] w-[100px] animate-ping rounded-full bg-white/15 blur-xl" />
        </div>

        <div
          className={`relative z-10 mx-auto max-w-[1200px] text-center transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
        >
          <h1 className="animate-in slide-in-from-top-4 mb-[8px] text-[28px] font-[800] text-white duration-700 lg:text-[40px]">
            چگونه بومبان شوید؟
          </h1>
          <p className="animate-in slide-in-from-top-6 text-[18px] text-white/90 delay-200 duration-700 lg:text-[20px]">
            راهنمای کامل بومبان شدن در ۳ مرحله ساده
          </p>

          {/* Animated Decorative Line */}
          <div className="mt-[16px] flex justify-center">
            <div className="animate-in slide-in-from-left h-[3px] w-[80px] rounded-full bg-white/30 delay-500 duration-700" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-[24px] py-[40px] lg:py-[60px]">
        {/* Dynamic Sections */}
        {sections.map((section, sectionIndex) => (
          <div key={section.id} className="mb-[60px]">
            <div className="mb-[40px] text-center">
              <div
                className={`relative mb-[16px] inline-flex h-[70px] w-[70px] items-center justify-center rounded-full text-[32px] font-[800] text-white transition-all duration-500 ${
                  activeSection === sectionIndex
                    ? 'from-brand-primary to-brand-primary/80 scale-110 bg-gradient-to-br shadow-[0_8px_30px_rgba(21,157,155,0.4)]'
                    : 'bg-brand-primary shadow-[0_4px_20px_rgba(21,157,155,0.2)]'
                }`}
              >
                {['۱', '۲', '۳'][sectionIndex]}
                {/* Pulse Animation for Active Section */}
                {activeSection === sectionIndex && (
                  <div className="bg-brand-primary absolute inset-0 animate-ping rounded-full opacity-30" />
                )}
                {/* Floating Sparkles */}
                <div className="absolute -top-2 -right-2 h-4 w-4 animate-bounce rounded-full bg-yellow-400 opacity-80" />
                <div className="absolute -bottom-1 -left-1 h-2 w-2 animate-pulse rounded-full bg-white" />
              </div>
              <h2 className="mb-[16px] text-[24px] font-[800] text-gray-800 lg:text-[32px]">
                {section.title}
              </h2>
              <p className="mx-auto max-w-[600px] text-[16px] text-gray-600 lg:text-[18px]">
                {section.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-[32px] lg:grid-cols-3">
              {section.steps.map((step, stepIndex) => (
                <div
                  key={stepIndex}
                  className={`group animate-in slide-in-from-bottom-4 relative rounded-[20px] border border-gray-100 bg-white p-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition-all delay-${(stepIndex + 1) * 100} duration-500 hover:-translate-y-2 hover:shadow-[0_12px_40px_rgba(21,157,155,0.15)]`}
                >
                  {/* Gradient Overlay */}
                  <div className="from-brand-primary/[0.02] to-brand-primary/[0.01] absolute inset-0 rounded-[20px] bg-gradient-to-br via-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  {/* Top Accent Line */}
                  <div className="from-brand-primary via-brand-primary/60 absolute top-0 right-0 left-0 h-[3px] rounded-t-[20px] bg-gradient-to-r to-transparent" />

                  <div className="relative z-10">
                    <div className="mb-[20px] flex items-center gap-[12px]">
                      <div className="bg-brand-primary/10 flex h-[48px] w-[48px] items-center justify-center rounded-full">
                        <Icon
                          name={step.icon}
                          className="icon-24 icon-primary"
                        />
                      </div>
                      <h3 className="group-hover:text-brand-primary text-[20px] font-[700] text-gray-800 transition-colors duration-300">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-[15px] leading-[1.7] text-gray-600 transition-colors duration-300 group-hover:text-gray-700">
                      {step.description}
                    </p>
                  </div>

                  <div className="from-brand-primary/10 to-brand-primary/20 absolute -right-4 -bottom-4 h-[60px] w-[60px] rounded-full bg-gradient-to-br opacity-0 transition-all duration-500 group-hover:scale-125 group-hover:opacity-100" />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* مزایای بومبان شدن */}
        <div className="mb-[60px]">
          <div className="mb-[40px] text-center">
            <h2 className="mb-[16px] text-[24px] font-[800] text-gray-800 lg:text-[32px]">
              مزایای بومبان شدن
            </h2>
            <p className="mx-auto max-w-[600px] text-[16px] text-gray-600 lg:text-[18px]">
              چرا بومیرو بهترین انتخاب برای شروع میزبانی شماست؟
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[32px] lg:grid-cols-3">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="rounded-[16px] border border-gray-100 bg-white p-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.08)] transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
              >
                <div className="mb-[16px] flex items-center gap-[12px]">
                  <div className="bg-brand-primary/10 flex h-[40px] w-[40px] items-center justify-center rounded-full">
                    <Icon name={benefit.icon} className="icon-20 icon-primary" />
                  </div>
                  <h3 className="text-[18px] font-[700] text-gray-800">{benefit.title}</h3>
                </div>
                <p className="text-[14px] leading-[1.6] text-gray-600">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Final CTA Section */}
        <div className="animate-in slide-in-from-bottom-4 relative overflow-hidden rounded-[16px] bg-[#159d9b] p-[32px] text-center delay-300 duration-700">
          {/* Animated Background Elements */}
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 h-[120px] w-[120px] animate-pulse rounded-full bg-white/10 blur-2xl" />
            <div className="absolute bottom-0 left-0 h-[80px] w-[80px] animate-bounce rounded-full bg-white/5 blur-xl" />
          </div>

          {/* Floating Dots */}
          <div className="absolute top-4 right-6 h-2 w-2 animate-ping rounded-full bg-white/40" />
          <div className="absolute top-6 left-8 h-1 w-1 animate-pulse rounded-full bg-white/60" />
          <div className="absolute right-8 bottom-4 h-1.5 w-1.5 animate-bounce rounded-full bg-white/50" />

          <div className="relative z-10">
            <h2 className="animate-in slide-in-from-top-2 mb-[12px] text-[24px] font-[700] text-white delay-500 duration-500">
              آماده شروع میزبانی هستید؟
            </h2>

            <p className="animate-in slide-in-from-top-3 mx-auto mb-[24px] max-w-[500px] text-[16px] text-white/90 delay-600 duration-500">
              اقامتگاه خود را ثبت کنید و درآمد کسب کنید
            </p>

            <div className="animate-in slide-in-from-bottom-2 flex flex-col justify-center gap-[12px] delay-700 duration-500 sm:flex-row">
              <Button
                color="primary"
                onClick={handleNavigateToCreateAccommodation}
                disabled={addAccomLoading}
                className="group !h-[48px] !w-[180px] transform !bg-white text-[16px] font-[600] !text-[#159d9b] transition-all duration-300 hover:-translate-y-1 hover:!bg-gray-50 hover:shadow-[0_8px_20px_rgba(0,0,0,0.15)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex items-center gap-2 transition-transform duration-200 group-hover:scale-105">
                  {addAccomLoading ? (
                    <DotsLoading dotClassName="!bg-brand-primary" />
                  ) : (
                    'ثبت اقامتگاه'
                  )}
                </span>
              </Button>
              <Link href="/contact_us" prefetch>
                <Button
                  variant="outlined"
                  className="group !h-[48px] !w-[160px] transform !border-2 !border-white text-[16px] font-[600] !text-white transition-all duration-300 hover:-translate-y-1 hover:!bg-white/10"
                >
                  <span className="transition-transform duration-200 group-hover:scale-105">
                    تماس با ما
                  </span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HostContent;
