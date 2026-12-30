'use client';

import { ShareIcon } from '@/icons';
import Icon from '../icon';

function ShareButton({ text, isGallery }) {
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'عنوان',
        text: 'بیا این صفحه رو ببین!',
        url: window.location.href,
      });
    } else {
      // بک‌آپ برای کاربرانی که Web Share ندارند
      window.open(
        `https://wa.me/?text=${encodeURIComponent(
          'بیا این صفحه رو ببین! ' + window.location.href,
        )}`,
        '_blank',
      );
    }
  };

  return (
    <button
      className={`text-brand-primary md:border-brand-primary flex-center md:hover:bg-brand-primary/2 relative size-10 cursor-pointer gap-[6px] rounded-[8px] bg-white p-[20px] text-nowrap md:h-[44px] md:w-[66px] md:border lg:h-[48px] ${isGallery ? 'bg-white/60 backdrop-blur' : ''}`}
      onClick={handleShare}
    >
      <p className="hidden">{text}</p>
      <Icon name={ShareIcon} className="icon-primary h-6 w-6" />
    </button>
  );
}

export default ShareButton;
