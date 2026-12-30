'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePublicStore } from '@/app/store/publicStore';
import { getFooterLinks } from '@/lib/server/actions/general';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';
import CustomSkeleton from '@/components/ui/loading/CustomSkeleton';

const einamad = [
  { id: 1, image: '/assets/img/logo/einamad1.jpg' },
  {
    id: 2,
    isSamandehi: true,
    verifyUrl: 'https://logo.samandehi.ir/Verify.aspx?id=348522&p=xlaoaodsmcsidshwuiwkuiwk',
    image: 'https://logo.samandehi.ir/logo.aspx?id=348522&p=qftishwlaqgwujynodrfodrf',
    alt: 'logo-samandehi',
    samandehi_id: 'rgvjwlaooeukapfunbqenbqe',
  },
  {
    id: 3,
    isLink: true,
    href: 'https://trustseal.enamad.ir/?id=350675&Code=GjNxk3462rEzLfH9E8nL',
    image: 'https://trustseal.enamad.ir/logo.aspx?id=350675&Code=GjNxk3462rEzLfH9E8nL',
    alt: 'enamad trust seal',
    code: 'GjNxk3462rEzLfH9E8nL',
  },
  { id: 4, image: '/assets/img/logo/einamad4.png' },
];

const paymentMethods = [
  {
    id: 1,
    image: '/assets/img/payment/sep.png',
    alt: 'بانک سامان (سپ)',
  },
  {
    id: 2,
    image: '/assets/img/payment/behpardakht.jpeg',
    alt: 'به‌پرداخت ملت',
  },
  {
    id: 3,
    image: '/assets/img/payment/sadad.jpg',
    alt: 'سداد',
  },
];

const links = [
  {
    title: 'دسترسی سریع',
    items: [
      { title: 'درباره ما', link: '/about_us' },
      { title: 'سوالات متداول', link: '/faq' },
      { title: 'تماس با ما', link: '/contact_us' },
      { title: 'قوانین و مقررات', link: '' },
    ],
  },
  {
    title: 'ورود/ثبت نام',
    items: [
      { title: 'ورود سر شاخه', link: 'https://panel.boomiro.com/admin/login' },
      { title: 'ورود تورلیدر', link: '' },
    ],
  },
  {
    title: 'رویدادها',
    items: [
      { title: 'جاذبه های گردشگری', link: '' },
      { title: 'آداب و رسوم محلی', link: '' },
      { title: 'روستا گردی', link: '' },
      { title: 'سوغات و صنایع دستی', link: '' },
      { title: 'کسب و کارهای روستایی', link: '' },
    ],
  },
];

function Footer({ prefetchedData = null }) {
  const setOpenRulesSidebar = usePublicStore(state => state.setOpenRulesSidebar);
  const [footerData, setFooterData] = useState(prefetchedData);
  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const fetchLinks = async () => {
    const { footerErr, footerRes } = await getFooterLinks();
    if (footerRes) {
      setFooterData(footerRes);
    } else if (footerErr) {
      console.error(footerErr);
    }
  };

  useEffect(() => {
    if (prefetchedData) {
      return;
    }

    fetchLinks();
  }, [prefetchedData]);

  // تبدیل داده‌های API به فرمت مورد نیاز فوتر
  const getDynamicLinks = () => {
    if (!footerData) return links; // اگر داده‌ها لود نشده، از لینک‌های استاتیک استفاده کن

    const dynamicLinks = [
      // دسترسی سریع
      links[0],
      // ورود/ثبت نام
      links[1],
      // رویدادها (فقط blog categories)
      {
        title: 'رویدادها',
        items:
          footerData.blog_categories?.map(category => ({
            title: category.name,
            link: category.url || `/blogs/categories/${category.slug}`,
          })) || [],
      },
      // استان‌های محبوب
      // {
      //   title: 'استان‌های محبوب',
      //   items: footerData.popular_provinces?.slice(0, 5).map(province => ({
      //     title: province.name,
      //     link: province.url || `/accommodations/province/${province.id}`
      //   })) || []
      // }
    ];

    return dynamicLinks;
  };

  return (
    <footer
      className="footer-texture relative z-0 w-full bg-white px-4 sm:px-6 lg:px-10"
      id="footer"
    >
      <div className="container mx-auto flex max-w-screen-xl flex-col gap-12">
        {/* بخش اصلی */}
        <div className="mt-[9rem] grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
          {/* لوگو + توضیحات */}
          <section className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-right">
            <div className="flex w-full items-center justify-between lg:justify-start">
              <div className="flex-center h-16 w-16 lg:h-[111px] lg:w-[111px]">
                <Image
                  src={'/assets/img/logo/logo-white.png'}
                  alt="logo white"
                  width={111}
                  height={111}
                  className="h-full w-full object-contain"
                />
              </div>
              {/* اینماد در موبایل */}
              <div className="flex flex-col items-center justify-center gap-3 lg:hidden">
                <div className="flex items-center justify-center gap-3">
                  {einamad.map(item =>
                    item.isSamandehi ? (
                      <img
                        key={item.id}
                        referrerPolicy="origin"
                        id={item.samandehi_id}
                        style={{ cursor: 'pointer' }}
                        onClick={() =>
                          window.open(
                            item.verifyUrl,
                            'Popup',
                            'toolbar=no, scrollbars=no, location=no, statusbar=no, menubar=no, resizable=0, width=450, height=630, top=30',
                          )
                        }
                        alt={item.alt}
                        src={item.image}
                        className="h-10 w-10 rounded-md border border-[#D3DEE9] bg-white object-contain p-1"
                      />
                    ) : item.isLink ? (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        referrerPolicy="origin"
                        className="flex-center h-10 w-10 cursor-pointer rounded-md border border-[#D3DEE9] bg-white p-1"
                      >
                        <img
                          src={item.image}
                          alt={item.alt}
                          style={{ cursor: 'pointer' }}
                          code={item.code}
                          className="h-full w-full object-contain"
                        />
                      </a>
                    ) : (
                      <div
                        key={item.id}
                        className="flex-center h-10 w-10 rounded-md border border-[#D3DEE9] bg-white p-1"
                      >
                        <Image
                          src={item.image}
                          alt="einamad"
                          height={28}
                          width={28}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ),
                  )}
                </div>
                
                {/* درگاه‌های پرداخت در موبایل */}
                <div className="flex items-center justify-center gap-3">
                  {paymentMethods.map(method => (
                    <div key={method.id} className="flex-center h-10 w-10 rounded-md border border-[#D3DEE9] bg-white p-1">
                      <Image
                        src={method.image}
                        alt={method.alt}
                        width={28}
                        height={28}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed font-[600] text-white sm:text-base lg:text-[16px]">
              بومیرو یک کسب و کار اجتماعی مبتنی بر فناوری اطلاعات و ارتباطات در حوزه بومگردی است؛ که
              منافع خودش رو به منافع روستاییان زحمتکش کشورمان گره زده است. حفظ و ارتقای هویت و اصالت
              روستا، ایجاد و توسعه اشتغال پایدار روستایی و گسترش گردشگری سالم و خانواده محور سرلوحه
              و از جمله ارزش های کلیدی ما در بومیرو است.
            </p>

            {/* اینماد در دسکتاپ */}
            <div className="hidden items-center justify-start gap-4 lg:flex">
              {einamad.map(item =>
                item.isSamandehi ? (
                  <img
                    key={item.id}
                    referrerPolicy="origin"
                    id={item.samandehi_id}
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      window.open(
                        item.verifyUrl,
                        'Popup',
                        'toolbar=no, scrollbars=no, location=no, statusbar=no, menubar=no, resizable=0, width=450, height=630, top=30',
                      )
                    }
                    alt={item.alt}
                    src={item.image}
                    className="h-[64px] w-[64px] rounded-md border border-[#D3DEE9] bg-white object-contain p-2"
                  />
                ) : item.isLink ? (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    referrerPolicy="origin"
                    className="flex-center h-[64px] w-[64px] cursor-pointer rounded-md border border-[#D3DEE9] bg-white p-2"
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      style={{ cursor: 'pointer' }}
                      code={item.code}
                      className="h-full w-full object-contain"
                    />
                  </a>
                ) : (
                  <div
                    key={item.id}
                    className="flex-center h-[64px] w-[64px] rounded-md border border-[#D3DEE9] bg-white p-2"
                  >
                    <Image
                      src={item.image}
                      alt="einamad"
                      height={60}
                      width={60}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ),
              )}
            </div>

            {/* درگاه‌های پرداخت */}
            <div className="hidden lg:flex items-center justify-start gap-4">
              {paymentMethods.map(method => (
                <div key={method.id} className="flex-center h-[64px] w-[64px] rounded-md border border-[#D3DEE9] bg-white p-2">
                  <Image
                    src={method.image}
                    alt={method.alt}
                    width={60}
                    height={60}
                    className="h-full w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* لینک‌ها */}
          <div className="flex h-full w-full items-end">
            <section className="grid grid-cols-1 items-center gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
              {!footerData
                ? // Skeleton Loading
                  Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex flex-col gap-5">
                      <div className="flex items-center gap-2">
                        <CustomSkeleton className="h-5 w-5 rounded" />
                        <CustomSkeleton className="h-6 w-24 rounded" />
                      </div>
                      <ul className="flex flex-col gap-3">
                        {Array.from({ length: 4 }).map((_, idx) => (
                          <li key={idx}>
                            <CustomSkeleton className="h-4 w-20 rounded" />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                : // Actual Content
                  getDynamicLinks().map((headline, index) => (
                    <div key={index} className="flex flex-col gap-5">
                      <div className="flex items-center gap-2">
                        <div className="masked-icon-with-shadow h-5 w-5" />
                        <h2 className="text-base font-[600] text-white lg:text-[24px]">
                          {headline.title}
                        </h2>
                      </div>
                      <ul className="flex flex-col gap-3">
                        {headline.items.map((item, idx) =>
                          item.title === 'قوانین و مقررات' ? (
                            <li
                              key={idx}
                              onClick={() => setOpenRulesSidebar(true)}
                              className="cursor-pointer text-sm font-[600] text-white transition-colors duration-200 hover:text-gray-300 sm:text-base lg:text-[16px]"
                            >
                              {item.title}
                            </li>
                          ) : item.title === 'ورود تورلیدر' ? (
                            <li
                              key={idx}
                              onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                setShowLogin(true);
                              }}
                              className="cursor-pointer text-sm font-[600] text-white transition-colors duration-200 hover:text-gray-300 sm:text-base lg:text-[16px]"
                            >
                              {item.title}
                            </li>
                          ) : item.link && item.link !== '' ? (
                            <Link key={idx} href={item.link}>
                              <li className="cursor-pointer text-sm font-[600] text-white transition-colors duration-200 hover:text-gray-300 sm:text-base lg:text-[16px]">
                                {item.title}
                              </li>
                            </Link>
                          ) : (
                            <li
                              key={idx}
                              className="text-sm font-[600] text-white sm:text-base lg:text-[16px]"
                            >
                              {item.title}
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  ))}
            </section>
          </div>
        </div>
        <div>
          {/* خط جداکننده */}
          <div className="flex-center relative h-[30px] w-full">
            <Image
              src={'/assets/img/footer-royal-line.png'}
              alt="footer royal line"
              fill
              sizes="100%"
              className="h-full w-full object-cover"
            />
          </div>

          {/* کپی‌رایت */}
          <div className="flex-center mt-[12px] w-full flex-col gap-[5px] pb-[10px]">
            <p className="text-center text-xs font-[400] text-white sm:text-sm lg:text-[14px]">
              تمامی حقوق این وب سایت متعلق به وب‌سایت بومیرو می باشد و هرگونه استفاده تجاری از آن
              مورد پیگرد قانونی قرار خواهد گرفت
            </p>
            <Link
              href="https://iracode.com"
              className="group inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all duration-300 hover:bg-white/5"
            >
              <div className="flex items-center gap-1 text-xs font-normal text-white/60 transition-colors duration-300 group-hover:text-white/80 sm:text-sm">
                <span> طراحی و توسعه</span>
                <div className="h-1 w-1 rounded-full bg-white/40"></div>
                <span className="font-medium text-white/80 transition-colors duration-300 group-hover:text-white">
                  ایراکد
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
