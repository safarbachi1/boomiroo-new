'use client';

import Icon from '@/components/ui/icon';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

function SectionButtons({ buttons, variant }) {
  const [active, setActive] = useState(buttons?.[0]?.value || '');
  const pathname = usePathname();

  // Scroll spy effect
  useEffect(() => {
    const handleIntersect = entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: '0px 0px -30% 0px',
      threshold: 1,
    });

    buttons.forEach(({ value }) => {
      const section = document.getElementById(value);
      if (section) observer.observe(section);
    });

    return () => {
      buttons?.forEach(({ value }) => {
        const section = document.getElementById(value);
        if (section) observer.unobserve(section);
      });
    };
  }, [buttons]);

  const handleChangeActive = value => {
    setActive(value);
    const scrollEl = document.getElementById(value);
    if (scrollEl) {
      scrollEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (variant === 'profile.host') {
    return (
      <section className="lg:bg-back-100 border-txt-200 flex w-full justify-around gap-[14px] overflow-x-auto rounded-none border bg-white p-[8px_34px] py-[16px] md:rounded-[8px] lg:h-[60px] lg:gap-[8px] lg:py-0">
        {buttons.map((route, index) => (
          <Link
            href={route.href}
            key={index}
            className={`flex-center scrollbar-hide group h-[40px] rounded-[8px] px-[8px] transition duration-100 lg:h-auto lg:rounded-none lg:p-0 lg:shadow-none ${
              pathname === route.href || route.href === `/profile/host/${pathname.split('/')[3]}`
                ? 'bg-brand-primary lg:bg-back-100 lg:text-brand-primary text-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)]'
                : 'bg-back-100 text-txt-900'
            } `}
          >
            <p
              className={`flex-center gap-[4px] text-right text-sm font-[500] whitespace-nowrap lg:text-[16px] ${
                pathname === route.href || route.href === `/profile/host/${pathname.split('/')[3]}`
                  ? 'lg:text-brand-primary lg:group-hover:text-brand-primary text-white'
                  : 'text-txt-900 group-hover:text-brand-primary'
              }`}
            >
              {route.title}
              {/* {index === 6 && (
                <span className={`text-error-500 text-[12px]`}>({route.value} رزرو جدید)</span>
              )} */}
            </p>
          </Link>
        ))}
      </section>
    );
  }
  return (
    <section className="bg-back-200 sticky top-0 z-10 mt-[32px] hidden h-[60px] w-full items-center justify-center self-center rounded-[8px] border border-[#E0E6F2] lg:flex xl:p-[17px_33px]">
      <div className="flex w-full items-center justify-center gap-[32px] px-[20px]">
        {buttons?.map((item, index) => (
          <button
            key={index}
            onClick={() => handleChangeActive(item.value)}
            className={`flex-center w-full cursor-pointer gap-[4px] text-center text-[12px] font-[600] text-nowrap xl:text-[16px] ${
              active === item.value ? 'text-brand-primary active-button' : 'text-[#667085]'
            }`}
          >
            <Icon
              name={item.icon}
              className={`h-[18px] w-[18px] ${active === item.value ? 'icon-primary' : 'icon-txt-500'}`}
            />
            <p>{item.title}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

export default SectionButtons;