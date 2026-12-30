'use client';

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { getHomeSearchbarData } from '@/lib/server/actions/general';
import { Input } from '../shadcn/input';
import Icon from '../icon';
import { SearchIcon, LocationIcon, BuildingsIcon, MapIcon, ArrowLeftIcon } from '@/icons';
import { useRouter } from 'next/navigation';
import { DotsLoading } from '../loading';
import { Drawer, DrawerContent, DrawerTitle } from '../shadcn/drawer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import VoiceSearchButton from './VoiceSearchButton';

/**
 * کامپوننت Searchbar — نسخه dropdown
 *
 * ویژگی‌ها:
 * - پنل نتایج به صورت dropdown زیر اینپوت باز می‌شود (به جای Modal)
 * - فقط یک اینپوت وجود دارد (اینپوت داخل Modal حذف شده)
 * - حالت پیش‌فرض: مقاصد پرطرفدار + دو ورودی «لیست شهرها» و «جستجو در نقشه»
 * - با تایپ کردن، نتایج فیلترشده جای حالت پیش‌فرض را می‌گیرد
 * - دسکتاپ: پنل با portal روی body رندر می‌شود تا از stacking context هدر (z-0) بیرون بیاید
 *   و زیر سکشن‌های بعدی صفحه پنهان نشود
 * - موبایل و تبلت: همان محتوا داخل یک drawer قابل swipe از پایین باز می‌شود و
 *   اینپوت جستجو هم داخل drawer قرار دارد
 * - نسخه قبلی در SearchbarOld.jsx حفظ شده
 */

/** حداکثر تعداد ردیفی که یک‌جا رندر می‌شود تا اسکرول لیست روان بماند */
const RESULTS_RENDER_LIMIT = 50;

function Searchbar({ prefetchedData = null }) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isListExpanded, setIsListExpanded] = useState(false);
  const [searchData, setSearchData] = useState(prefetchedData ?? []);
  const [filteredSearchData, setFilteredSearchData] = useState(prefetchedData ?? []);
  const [isLoading, setIsLoading] = useState(!prefetchedData?.length);
  const [isMounted, setIsMounted] = useState(false);
  const [anchorRect, setAnchorRect] = useState(null);
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);

  const isMobile = useMediaQuery('only screen and (max-width: 1023px)');

  const suggestedCities = ['رامسر', 'ماسال', 'سوادکوه', 'بندرانزلی'];

  const isSearching = searchValue.trim().length > 0;

  // لیست کامل می‌تواند هزاران ردیف باشد و هر ردیف یک SVG inline دارد؛
  // رندر همه‌شان اسکرول را کند می‌کند، پس فقط این تعداد اول رندر می‌شود
  const visibleSearchData = useMemo(
    () => filteredSearchData.slice(0, RESULTS_RENDER_LIMIT),
    [filteredSearchData],
  );
  const hiddenResultsCount = filteredSearchData.length - visibleSearchData.length;

  // اندازه و موقعیت اینپوت برای قرار دادن پنل portal شده دقیقاً زیر آن
  const updateAnchorRect = useCallback(() => {
    if (!containerRef.current) return;
    const { bottom, left, width } = containerRef.current.getBoundingClientRect();
    setAnchorRect({ top: bottom, left, width });
  }, []);

  const fetchSearchbarData = async () => {
    setIsLoading(true);
    const { searchRes, searchErr } = await getHomeSearchbarData();
    if (searchRes) {
      setFilteredSearchData(searchRes.data);
      setSearchData(searchRes.data);
    } else if (searchErr) {
      console.log('Searchbar error occured :', searchErr);
    }

    setIsLoading(false);
  };

  const navigateToItem = item => {
    if (item.type === 'province') {
      router.push(`/accommodations?province_id=${item.id}`);
    } else if (item.type === 'city') {
      router.push(`/accommodations?text=${encodeURIComponent(item.label)}`);
    } else if (item.type === 'accommodation') {
      router.push(`/accommodations/${item.accommodation_id}`);
    }
  };

  const handleClickData = item => {
    setSearchValue(item.label);
    setIsOpen(false);
    navigateToItem(item);
  };

  const handleInputChange = e => {
    const value = e.target.value;

    setSearchValue(value);
    setFilteredSearchData(
      searchData.filter(item => item.label.toLowerCase().includes(value.toLowerCase())),
    );

    if (!isOpen) {
      setIsOpen(true);
    }
  };

  // overrideText برای جستجوی صوتی لازم است: نتیجه‌ی تشخیصِ گفتار مستقیم اینجا
  // پاس داده می‌شود تا منتظر به‌روزرسانیِ ناهمزمانِ state نمانیم و همان لحظه
  // با متنِ درست جستجو و مسیریابی انجام شود.
  const handleSearch = overrideText => {
    const searchText = (overrideText ?? searchValue).trim();
    const foundData = searchText ? searchData.find(dest => dest.label === searchText) : null;

    if (foundData) {
      navigateToItem(foundData);
    } else if (searchText) {
      router.push(`/accommodations?text=${encodeURIComponent(searchText)}`);
    } else {
      router.push('/accommodations');
    }
    setIsOpen(false);
  };

  const handleDestClick = city => {
    setIsOpen(false);
    router.push(`/accommodations?text=${encodeURIComponent(city)}`);
  };

  const handleMapClick = () => {
    setIsOpen(false);
    const mapSection = document.getElementById('quick-access');
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push('/accommodations');
    }
  };

  // نتیجه‌ی جستجوی صوتی: متن داخل اینپوت بنشیند (طبق خواسته) و بلافاصله
  // همان مسیرِ جستجوی متنیِ معمولی طی شود.
  const handleVoiceResult = transcript => {
    setSearchValue(transcript);
    handleSearch(transcript);
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // فقط دسکتاپ: بستن dropdown با کلیک بیرون یا Escape + به‌روزرسانی موقعیت پنل
  // در موبایل، drawer خودش overlay و swipe-to-close دارد
  useEffect(() => {
    if (!isOpen || isMobile) return;

    updateAnchorRect();

    const handleClickOutside = event => {
      const insideAnchor = containerRef.current?.contains(event.target);
      const insideDropdown = dropdownRef.current?.contains(event.target);
      if (!insideAnchor && !insideDropdown) {
        setIsOpen(false);
      }
    };
    const handleEscape = event => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', updateAnchorRect);
    window.addEventListener('scroll', updateAnchorRect, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', updateAnchorRect);
      window.removeEventListener('scroll', updateAnchorRect, true);
    };
  }, [isOpen, isMobile, updateAnchorRect]);

  useEffect(() => {
    if (prefetchedData?.length) {
      return;
    }

    fetchSearchbarData();
  }, [prefetchedData]);

  const renderResultList = () => {
    if (isLoading) {
      return (
        <div className="flex-center py-[30px]">
          <DotsLoading />
        </div>
      );
    }

    if (!filteredSearchData.length) {
      return <div className="text-txt-500 py-[16px] text-center text-[13px]">موردی یافت نشد</div>;
    }

    return (
      <div className="custom-scrollbar max-h-[180px] overflow-y-auto overscroll-contain" dir="ltr">
        <div className="flex flex-col gap-[4px] pl-[4px]" dir="rtl">
          {visibleSearchData.map((item, index) => (
            <button
              key={`${item.type}-${index}`}
              onClick={() => handleClickData(item)}
              className="group hover:bg-brand-50 focus-visible:bg-brand-50 focus-visible:ring-brand-primary flex cursor-pointer items-center gap-[10px] rounded-[10px] px-[8px] py-[6px] text-right transition-colors duration-150 [contain-intrinsic-size:auto_44px] [content-visibility:auto] focus-visible:ring-2 focus-visible:outline-none"
            >
              <div className="flex-center bg-brand-50 group-hover:bg-brand-primary group-focus-visible:bg-brand-primary h-[32px] w-[32px] shrink-0 rounded-[8px] transition-colors duration-150">
                <Icon name={LocationIcon} className="icon-primary icon-group-hover-white icon-20" />
              </div>
              <p className="text-txt-900 group-hover:text-brand-primary group-focus-visible:text-brand-primary text-[13px] font-medium transition-colors duration-150 lg:text-[14px]">
                {item.label}
              </p>
            </button>
          ))}
        </div>

        {hiddenResultsCount > 0 && (
          <p className="text-txt-500 px-[8px] py-[10px] text-center text-[11px]" dir="rtl">
            {hiddenResultsCount} مورد دیگر — برای پیدا کردنشان اسم شهر یا اقامتگاه را بنویسید
          </p>
        )}
      </div>
    );
  };

  const renderSearchField = ({ autoFocus = false, onFocus } = {}) => (
    <div className="relative flex items-center overflow-hidden rounded-[16px] bg-white shadow-lg">
      <Input
        type="text"
        value={searchValue}
        onChange={handleInputChange}
        onFocus={onFocus}
        autoFocus={autoFocus}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleSearch();
          }
        }}
        placeholder="میخوای کجا بری؟"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="placeholder:text-txt-500 h-[42px] flex-1 border-0 pr-[16px] pl-[52px] text-[13px] shadow-none focus-visible:ring-0 lg:h-[48px] lg:text-[14px]"
      />
      <button
        type="button"
        onClick={() => handleSearch()}
        aria-label="جستجو"
        className="bg-brand-primary hover:bg-brand-600 focus-visible:ring-brand-primary absolute left-[6px] flex h-[30px] cursor-pointer items-center justify-center gap-[6px] rounded-[10px] px-[12px] text-white transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none lg:h-[36px] lg:px-[16px]"
      >
        <Icon name={SearchIcon} className="icon-white icon-20" />
      </button>
    </div>
  );

  const renderPanelBody = () => {
    if (isSearching) {
      return renderResultList();
    }

    return (
      <>
        {/* مقاصد پرطرفدار */}
        <div className="mb-[14px]">
          <p className="text-txt-600 mb-[10px] text-right text-[13px] lg:text-[14px]">
            مقاصد پرطرفدار :
          </p>
          <div className="flex flex-wrap justify-end gap-[8px]">
            {suggestedCities.map(city => (
              <button
                key={city}
                onClick={() => handleDestClick(city)}
                className="bg-brand-primary hover:bg-brand-600 cursor-pointer rounded-[10px] px-[16px] py-[7px] text-[12px] font-medium text-white transition-colors duration-200 lg:text-[13px]"
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* لیست شهرها */}
        <div className="border-t border-gray-200 pt-[12px]">
          <button
            onClick={() => setIsListExpanded(prev => !prev)}
            aria-expanded={isListExpanded}
            className="hover:bg-brand-50 flex w-full cursor-pointer items-center gap-[12px] rounded-[12px] p-[8px] transition-colors duration-200"
          >
            <Icon
              name={ArrowLeftIcon}
              className={`icon-txt-500 icon-20 shrink-0 transition-transform duration-200 ${
                isListExpanded ? '-rotate-90' : ''
              }`}
            />
            <div className="flex-1 text-right">
              <p className="text-txt-900 text-[14px] font-[600] lg:text-[15px]">لیست شهرها</p>
              <p className="text-txt-500 mt-[2px] text-[11px] lg:text-[12px]">
                لیست تمامی شهرها و استان‌ها
              </p>
            </div>
            <div className="flex-center bg-brand-50 h-[40px] w-[40px] shrink-0 rounded-[10px]">
              <Icon name={BuildingsIcon} className="icon-primary icon-24" />
            </div>
          </button>

          {isListExpanded && <div className="mt-[8px]">{renderResultList()}</div>}
        </div>

        {/* جستجو در نقشه */}
        <div className="mt-[6px] border-t border-gray-200 pt-[12px]">
          <button
            onClick={handleMapClick}
            className="hover:bg-brand-50 flex w-full cursor-pointer items-center gap-[12px] rounded-[12px] p-[8px] transition-colors duration-200"
          >
            <Icon name={ArrowLeftIcon} className="icon-txt-500 icon-20 shrink-0" />
            <div className="flex-1 text-right">
              <p className="text-txt-900 text-[14px] font-[600] lg:text-[15px]">جستجو در نقشه</p>
              <p className="text-txt-500 mt-[2px] text-[11px] lg:text-[12px]">
                در نقشه اقامتگاه مورد نظرت رو پیدا کن
              </p>
            </div>
            <div className="flex-center bg-brand-50 h-[40px] w-[40px] shrink-0 rounded-[10px]">
              <Icon name={MapIcon} className="icon-primary icon-24" />
            </div>
          </button>
        </div>

        {/* جستجوی صوتی — فقط وقتی مرورگر Web Speech API را پشتیبانی کند رندر می‌شود */}
        <VoiceSearchButton onResult={handleVoiceResult} />
      </>
    );
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-auto relative z-[30] mt-[22px] w-[85%] max-w-[450px]"
    >
      {/* اینپوت هیرو — در موبایل فقط drawer را باز می‌کند تا دو کیبورد همزمان باز نشود */}
      {renderSearchField({
        onFocus: e => {
          if (isMobile) {
            e.target.blur();
          }
          setIsOpen(true);
        },
      })}

      {/* موبایل: drawer قابل swipe از بالا، شامل اینپوت جستجو */}
      {isMobile ? (
        <Drawer
          open={isOpen}
          onOpenChange={setIsOpen}
          direction="top"
          shouldScaleBackground={false}
        >
          <DrawerContent
            direction="top"
            hasDrawerPicker={false}
            dir="rtl"
            className="flex h-auto max-h-[88dvh] flex-col rounded-b-[20px] bg-white pt-[env(safe-area-inset-top)]"
          >
            <DrawerTitle className="sr-only">جستجوی مقصد</DrawerTitle>

            <div className="shrink-0 px-[16px] pt-[16px] pb-[12px]">
              {renderSearchField({ autoFocus: true })}
            </div>

            {/* اسکرول‌بار پنل مخفی است؛ فقط لیست شهرها اسکرول‌بار دیدنی دارد */}
            <div className="scrollbar-hide overflow-y-auto px-[16px]">{renderPanelBody()}</div>

            {/* دستگیره swipe — پایین پنل، چون drawer به سمت بالا بسته می‌شود */}
            <div className="mx-auto mt-[12px] mb-[10px] h-[5px] w-[44px] shrink-0 rounded-full bg-gray-300" />
          </DrawerContent>
        </Drawer>
      ) : (
        /* دسکتاپ: dropdown روی body پورتال می‌شود تا از stacking context هدر بیرون بیاید */
        isMounted &&
        isOpen &&
        anchorRect &&
        createPortal(
          <div
            ref={dropdownRef}
            dir="rtl"
            className="animate-in fade-in slide-in-from-top-2 scrollbar-hide pointer-events-auto fixed z-[9999] overflow-y-auto rounded-[16px] bg-white p-[16px] shadow-2xl duration-200 lg:p-[20px]"
            style={{
              top: anchorRect.top + 10,
              left: anchorRect.left,
              width: anchorRect.width,
              maxHeight: `calc(100vh - ${anchorRect.top + 26}px)`,
            }}
          >
            {renderPanelBody()}
          </div>,
          document.body,
        )
      )}
    </div>
  );
}

export default Searchbar;
