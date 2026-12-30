'use client';

import { ArrowUpIcon } from '@/icons';
import Icon from '../icon';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

function ScrollToTopButton() {
  const pathname = usePathname();
  const [scrollProgress, setScrollProgress] = useState(0);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
    };

    updateScrollProgress(); // call initially
    window.addEventListener('scroll', updateScrollProgress);
    return () => window.removeEventListener('scroll', updateScrollProgress);
  }, []);

  const isVisible = scrollProgress > 5;
  const isHideScrollButton =
    pathname.startsWith('/tours/') ||
    pathname.startsWith('/accommodations/') ||
    pathname.startsWith('/profile/');
  return (
    <div
      className={`fixed right-4 z-50 h-[60px] w-[60px] rounded-full p-[4px] transition-all duration-300 ease-in-out ${
        isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
      } ${isHideScrollButton ? 'hidden lg:block' : ''} bottom-[144px] lg:bottom-[144px]`}
      style={{
        background: `conic-gradient(var(--color-brand-primary) ${scrollProgress}%, #E5E7EB ${scrollProgress}%)`,
      }}
    >
      <button
        type="button"
        onClick={scrollToTop}
        className="flex-center h-full w-full cursor-pointer rounded-full bg-white shadow-md"
      >
        <Icon name={ArrowUpIcon} className="icon-primary icon-20" />
      </button>
    </div>
  );
}

export default ScrollToTopButton;
