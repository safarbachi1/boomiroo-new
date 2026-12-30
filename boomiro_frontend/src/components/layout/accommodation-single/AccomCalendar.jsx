'use client';

import { usePublicStore } from '@/app/store/publicStore';
import { SectionBox } from '@/components/ui/box';
import { CustomCalendar } from '@/components/ui/calendar';
import Icon from '@/components/ui/icon';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/shadcn/tooltip';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/shadcn/dialog';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { InfoCircleIcon, CalendarIcon, UsersIcon, CloseIcon } from '@/icons';
import { useEffect, useState, useRef } from 'react';
import { CounterPopover } from '@/components/ui/popover';
import toast from 'react-hot-toast';
import { useParams } from 'next/navigation';

function AccomCalendar() {
  const params = useParams();
  const accomDate = usePublicStore(state => state.accomDate);
  const setAccomDate = usePublicStore(state => state.setAccomDate);
  const roomId = usePublicStore(state => state.roomId);
  const roomDetails = usePublicStore(state => state.roomDetails);
  const setDateSelectedFromCalendar = usePublicStore(state => state.setDateSelectedFromCalendar);
  const setQuickReserveAdults = usePublicStore(state => state.setQuickReserveAdults);
  const setQuickReserveBabys = usePublicStore(state => state.setQuickReserveBabys);
  const setTriggerReservation = usePublicStore(state => state.setTriggerReservation);
  
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [showGuestsDialog, setShowGuestsDialog] = useState(false);
  const [tempAdultsCount, setTempAdultsCount] = useState(0);
  const [tempBabysCount, setTempBabysCount] = useState(0);
  const [selectedDateRange, setSelectedDateRange] = useState([]);
  const lastDateRef = useRef(null);
  
  const isMobile = useMediaQuery('only screen and (max-width: 768px)');
  const dateSelectedFromCalendar = usePublicStore(state => state.dateSelectedFromCalendar);

  // Handler برای تقویم که فقط در AccomCalendar استفاده می‌شود
  const handleCalendarDateChange = (newDate) => {
    setAccomDate(newDate);
    // فقط اگر بازه کامل انتخاب شد، Dialog را باز کن
    if (newDate?.length === 2 && newDate[0] && newDate[1]) {
      const dateKey = `${newDate[0].format('YYYY-MM-DD')}_${newDate[1].format('YYYY-MM-DD')}`;
      // فقط اگر تاریخ جدیدی است
      if (lastDateRef.current !== dateKey) {
        lastDateRef.current = dateKey;
        setSelectedDateRange(newDate);
        setShowGuestsDialog(true);
        setDateSelectedFromCalendar(true);
      }
    }
  };

  const handleConfirmGuests = () => {
    if (tempAdultsCount < 1) {
      toast.error('لطفا حداقل یک نفر بزرگسال را انتخاب کنید');
      return;
    }

    // محاسبه ظرفیت
    const babyGuestsMinusOne = tempBabysCount ? Number(tempBabysCount - 1) : Number(tempBabysCount);
    const totalGuests = Number(tempAdultsCount) + babyGuestsMinusOne;

    // بررسی ظرفیت
    if (roomId && roomDetails.max) {
      if (totalGuests > roomDetails.max) {
        toast.error('تعداد افراد از ظرفیت اتاق بیشتر است');
        return;
      }
    }

    // ست کردن مقادیر در store برای ReservationBox
    setQuickReserveAdults(tempAdultsCount);
    setQuickReserveBabys(tempBabysCount);
    setTriggerReservation(true);
    
    // بستن Dialog
    setShowGuestsDialog(false);

    // اسکرول به ReservationBox
    setTimeout(() => {
      const reservationBox = document.querySelector('[data-reservation-box]');
      if (reservationBox) {
        reservationBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 300);
  };

  const handleCancelDialog = () => {
    // پاک کردن تاریخ انتخاب شده
    setAccomDate([]);
    setSelectedDateRange([]);
    setTempAdultsCount(0);
    setTempBabysCount(0);
    setShowGuestsDialog(false);
    setDateSelectedFromCalendar(false);
    lastDateRef.current = null;
  };

  return (
    <>
      <SectionBox
        id="accom-calendar"
        title="تقویم / نرخ"
        contentClassName="flex-col flex-center h-full w-full gap-[10px] "
        className="mt-[25px]"
      >
        <div className="flex-center h-full w-full">
          <CustomCalendar
            withChildren={true}
            className="datepicker-days-full-v2 flex-center datepicker-days-50 datepicker-no-shadow z-0 w-full"
            datepickerClassName="h-full"
            date={accomDate}
            setDate={handleCalendarDateChange}
          />
        </div>
        <div className="flex w-full flex-col items-start justify-center gap-[10px] px-[10px]">
          {roomId ? (
            <p className="text-txt-900 self-stretch text-right text-[14px] font-[500]">
              نرخ هر نفر اضافه :{' '}
              <span className="text-brand-primary">
                {Number(roomDetails.extra_price).toLocaleString('fa-IR')}{' '}
              </span>{' '}
              تومان /{' '}
              {roomDetails.min > 0 ? (
                <>
                  بیشتر از{' '}
                  <span className="text-brand-primary">
                    {Number(roomDetails.min).toLocaleString('fa-IR', { useGrouping: false })}{' '}
                  </span>
                  نفر
                </>
              ) : (
                ''
              )}
            </p>
          ) : null}

          <Tooltip
            open={tooltipOpen}
            onOpenChange={open => setTooltipOpen(open)}
            delayDuration={5}
          >
            <TooltipTrigger>
              <div
                className="flex-start w-full gap-[6px] pb-[10px]"
                onClick={() => isMobile && setTooltipOpen(prev => !prev)}
              >
                <Icon name={InfoCircleIcon} className="icon-24 icon-txt-500" />
                <p className="text-txt-500 text-right text-[14px]">راهنمای تقویم</p>
              </div>
            </TooltipTrigger>
            <TooltipContent
              className="bg-brand-primary py-[10px]"
              arrowClassName="bg-brand-primary fill-brand-primary"
            >
              <div className="flex-start w-full flex-col gap-[5px]">
                <p className="flex-center text-right text-[12px] text-white">
                  ایام (<span className="text-error-500 font-extrabold">*</span>) یعنی رزرو فوری
                </p>
                <p className="text-right text-[12px] text-white">
                  ایام <span className="text-error-500 font-semibold">قرمز</span> یعنی پیک یا آخر
                  هفته
                </p>
              </div>
            </TooltipContent>
          </Tooltip>
        </div>
      </SectionBox>

      {/* Dialog برای انتخاب تعداد نفرات */}
      <Dialog open={showGuestsDialog} onOpenChange={setShowGuestsDialog}>
        <DialogContent className="w-[90%] max-w-[450px] rounded-[16px] p-[24px]">
          <button
            onClick={handleCancelDialog}
            className="absolute top-3 left-3 cursor-pointer"
          >
            <Icon name={CloseIcon} />
          </button>
          
          <DialogTitle className="text-txt-900 text-right text-[18px] font-[600]">
            تعداد نفرات را مشخص کنید
          </DialogTitle>
          
          <DialogDescription className="sr-only">
            لطفا تعداد مسافران خود را برای بازه زمانی انتخاب شده مشخص کنید
          </DialogDescription>

          <div className="flex flex-col gap-[20px] pt-[10px]">
            {/* نمایش بازه تاریخ انتخاب شده */}
            <div className="bg-back-50 flex items-center justify-between rounded-[8px] p-[12px]">
              <div className="flex items-center gap-[8px]">
                <Icon name={CalendarIcon} className="icon-primary" />
                <div className="flex flex-col">
                  <p className="text-txt-500 text-[12px]">بازه زمانی انتخاب شده</p>
                  {selectedDateRange.length === 2 && (
                    <p className="text-txt-900 text-[14px] font-[500]">
                      {selectedDateRange[0]?.format('DD MMMM')} تا{' '}
                      {selectedDateRange[1]?.format('DD MMMM YYYY')}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* انتخاب تعداد نفرات */}
            <div className="flex-center w-full flex-col gap-[10px]">
              <CounterPopover
                placeholder="تعداد نفرات"
                className="h-[48px] w-full"
                adultsCount={tempAdultsCount}
                setAdultsCount={setTempAdultsCount}
                babysCount={tempBabysCount}
                setBabysCount={setTempBabysCount}
                onDeleteCounts={() => {
                  setTempAdultsCount(0);
                  setTempBabysCount(0);
                }}
                onApplyCounts={() => {
                  // فقط بستن پاپاور
                }}
                fullWidth
              />
              <p className="text-txt-500 self-stretch text-right text-[12px]">
                تا 1 کودک زیر 5 سال در صورتحساب لحاظ نمی‌گردد.
              </p>
            </div>

            {/* دکمه‌های تایید و لغو */}
            <div className="flex w-full gap-[12px]">
              <button
                onClick={handleCancelDialog}
                className="hover:bg-back-100 flex-center h-[48px] w-full rounded-[8px] border border-[#E0E6F2] text-[14px] transition-colors"
              >
                انصراف
              </button>
              <button
                onClick={handleConfirmGuests}
                className="bg-brand-primary shine flex-center h-[48px] w-full rounded-[8px] text-[14px] text-white"
              >
                تایید و ادامه رزرو
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default AccomCalendar;
