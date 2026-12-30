'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { ShareIcon, TelegramIcon, WhatsappIcon } from '@/icons';

/**
 * اشتراک‌گذاری مطلب.
 *
 * آیکون‌های تلگرام و واتساپ در ست آیکون‌های پروژه fill سفید دارند، پس فقط روی
 * پس‌زمینه‌ی رنگی دیده می‌شوند. به همین دلیل این دو دکمه پُررنگ‌اند و برچسب متنی
 * هم دارند — دکمه‌ی بی‌متن برای کاربر قابل حدس نیست.
 */
function BlogShare({ title }) {
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const shareText = encodeURIComponent(title);
  const shareUrl = encodeURIComponent(url);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[10px]">
      <span className="text-[13px] font-[600] text-[#6E665A]">این مطلب را بفرست برای:</span>

      <div className="flex flex-wrap items-center gap-[8px]">
        <a
          href={`https://t.me/share/url?url=${shareUrl}&text=${shareText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[40px] items-center gap-[7px] rounded-[10px] bg-[#229ED9] px-[14px] text-[13px] font-[600] text-white transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2E2A22] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Icon name={TelegramIcon} className="icon-20" />
          تلگرام
        </a>

        <a
          href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[40px] items-center gap-[7px] rounded-[10px] bg-[#25A366] px-[14px] text-[13px] font-[600] text-white transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#2E2A22] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Icon name={WhatsappIcon} className="icon-20" />
          واتساپ
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="flex h-[40px] cursor-pointer items-center gap-[7px] rounded-[10px] border border-[#D3DBE0] bg-white px-[14px] text-[13px] font-[600] text-[#5C5548] transition-colors duration-200 hover:border-[#A79D8C] focus-visible:ring-2 focus-visible:ring-[#2E2A22] focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Icon name={ShareIcon} className="icon-16" />
          {copied ? 'لینک کپی شد' : 'کپی لینک'}
        </button>
      </div>
    </div>
  );
}

export default BlogShare;
