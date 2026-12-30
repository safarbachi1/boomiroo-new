'use client';

import { Calendar } from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '../shadcn/button';
import { cn } from '@/lib/utils';
import { ArrowDownIcon, CalendarIcon } from '@/icons';
import Icon from '../icon';
import 'react-multi-date-picker/styles/layouts/mobile.css';
import { usePublicStore } from '@/app/store/publicStore';
import { normalizeDateStr } from '@/lib/client/dateStr';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import toast from 'react-hot-toast';
import moment from 'jalali-moment';

const weekDays = [
  ['شنبه', 'ش'], //[["نام","نام کوتاه"], ... ]
  ['یکشنبه', 'ی'],
  ['دوشنبه', 'د'],
  ['سه شنبه', 'س'],
  ['چهارشنبه', 'چ'],
  ['پنجشنبه', 'پ'],
  ['جمعه', 'ج'],
];

function CustomCalendar({
  setDate,
  date,
  updateParams,
  className = '',
  datepickerClassName = '',
  withChildren,
  placeholder,
  numMonth,
}) {
  const [open, setOpen] = useState(false);
  const isMobile = useMediaQuery('only screen and (max-width: 1024px)');
  const numberOfMonths = !numMonth ? (isMobile ? 1 : 2) : numMonth;
  const [unavailableDays, setUnavailableDays] = useState([]);
  const priceData = usePublicStore(state => state.priceData);
  const priceMap = useMemo(() => {
    const map = new Map();
    priceData?.nights?.forEach(night => {
      const normalizedDate = normalizeDateStr(night.date);
      map.set(normalizedDate, night);
    });
    return map;
  }, [priceData]);

  useEffect(() => {
    if (date?.length === 2 && updateParams) {
      updateParams();
    }
  }, [date]);

  useEffect(() => {
    if (!priceData?.nights) return;

    const unavailDates = priceData.nights
      .filter(night => night.is_unavailable)
      .map(night => night.date.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]));

    setUnavailableDays(unavailDates);
  }, [priceData]);

  return (
    <div className={`custom-datepicker-v2 ${className}`}>
      <Calendar
        monthYearSeparator="|"
        onChange={value => {
          setDate(value);

          if (Array.isArray(value) && value.length === 2) {
            const start = value[0].toDate();
            const end = value[1].toDate();

            // تابع کمکی برای گرفتن تمام روزهای بازه به فرمت YYYY/MM/DD
            const getJalaliDatesInRange = (startDate, endDate) => {
              const dates = [];
              let current = moment(startDate);
              const end = moment(endDate);

              while (current.isSameOrBefore(end, 'day')) {
                // فرمت YYYY/MM/DD فارسی
                dates.push(current.format('jYYYY/jMM/jDD').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]));
                current = current.add(1, 'day');
              }

              return dates;
            };
            const selectedRange = getJalaliDatesInRange(start, end);
            // چک کردن وجود حداقل یک روز unavailable در بازه انتخابی
            const hasUnavailable = selectedRange.some(date => unavailableDays.includes(date));

            if (hasUnavailable) {
              toast.error('بازه انتخاب شده قابل رزرو نمیباشد');
              setDate({});
              setOpen(false);
              return;
            }

            setOpen(false);
          }
        }}
        value={date}
        render={(value, openCalendar) => {
          return (
            <Button
              onClick={() => {
                openCalendar();
                setOpen(prevState => !prevState);
              }}
              id="date"
              variant={'outline'}
              className={cn(
                'flex-between text-txt-500 hover:text-txt-500 flex-start relative h-[32px] w-full min-w-[50px] cursor-pointer gap-[4px] rounded-[32px] border border-[#C4D3E2] pt-2 text-right text-[14px] text-nowrap hover:bg-white md:text-[16px] lg:h-[36px]',
                !value && 'text-muted-foreground',
                datepickerClassName,
              )}
            >
              <span className="flex-between w-full gap-[5px] text-[12px] sm:text-[14px] md:text-[16px]">
                <Icon name={CalendarIcon} className="icon-10-16" />
                {value ? (
                  <span className="w-full truncate text-right">{value}</span>
                ) : (
                  <span className="w-full text-right">{placeholder}</span>
                )}
              </span>
              <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
                <Icon name={ArrowDownIcon} className="icon-10-16" />
              </span>
            </Button>
          );
        }}
        weekDays={weekDays}
        numberOfMonths={numberOfMonths}
        range
        locale={persian_fa}
        calendar={persian}
        dateSeparator="تا"
        calendarPosition="bottom"
        fixMainPosition="bottom"
        editable={false} // <--- Prevents typing into the input
        mapDays={({ date, selectedDate, currentMonth, isSameDate, today }) => {
          const rawDateStr = date.format('YYYY-MM-DD');
          const normalized = normalizeDateStr(rawDateStr);
          const night = priceMap.get(normalized);

          const isPastDate = date.toDate() < today.toDate();
          const isWeekend = date.weekDay.index === 6;
          const isHoliday = night?.is_holiday;
          const isInstant = night?.is_instant;
          const isUnavailabe = night?.is_unavailable;

          let props = {
            style: {
              borderRadius: '8px',
              border: '1px solid #ccc',
            },
          };

          // Style for past dates
          if (isPastDate) {
            Object.assign(props.style, {
              backgroundColor: '#f5f5f5',
              color: '#bbb',
              cursor: 'not-allowed',
            });
            props.disabled = true;
          }
          if (isUnavailabe) {
            Object.assign(props.style, {
              background:
                'repeating-linear-gradient(-45deg, rgb(255, 255, 255), rgb(255, 255, 255) 3px, rgba(215, 215, 215, 0.8) 0px, rgba(215, 215, 215, 0.8) 6px)',
              color: 'rgb(187, 187, 187)',
              border: '2px solid var(--color-brand-primary)',
              cursor: 'not-allowed',
            });
            props.disabled = true;
          }
          // Style for today
          if (isSameDate(date, today)) {
            Object.assign(props.style, {
              color: 'white',
              backgroundColor: 'var(--color-brand-secondary)',
              cursor: 'pointer',
            });
            props.disabled = false;
          }
          // Style for weekend or holiday
          if (isWeekend || isHoliday) {
            props.className = 'text-error-500';
          }

          // With custom children (date + price)
          if (withChildren) {
            return {
              ...props,
              children: (
                <div className={`flex-center relative w-full flex-col`}>
                  {isInstant ? (
                    <div className="text-error-500 absolute top-0 left-3 text-[20px] font-extrabold">
                      *
                    </div>
                  ) : (
                    ''
                  )}
                  <div className="flex-center text-center text-[14px] font-bold mt-[3px]">
                    {date.format('D')}
                  </div>
                  <div className="flex-center w-full text-center text-[10px]">
                    {night?.price ? Number(night.price).toLocaleString('fa-IR') : '_'}
                  </div>
                </div>
              ),
            };
          }

          return props;
        }}
      />
    </div>
  );
}

export default CustomCalendar;
