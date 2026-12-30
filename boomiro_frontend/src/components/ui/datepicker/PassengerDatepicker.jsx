'use client';

import DatePicker from 'react-multi-date-picker';
import { Calendar } from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import { useRef, useState } from 'react';
import { Button } from '../shadcn/button';
import { cn } from '@/lib/utils';
import { ArrowDownIcon } from '@/icons';
import Icon from '../icon';
import 'react-multi-date-picker/styles/layouts/mobile.css';

const weekDays = [
  ['شنبه', 'ش'],
  ['یکشنبه', 'ی'],
  ['دوشنبه', 'د'],
  ['سه شنبه', 'س'],
  ['چهارشنبه', 'چ'],
  ['پنجشنبه', 'پ'],
  ['جمعه', 'ج'],
];

function PassengerDatepicker({
  setDate,
  date,
  className = '',
  datepickerClassName = '',
  placeholder,
}) {
  const [open, setOpen] = useState(false);
  const datePickerRef = useRef(null);

  return (
    <div className={`custom-datepicker-v2 ${className}`}>
      <DatePicker
        ref={datePickerRef}
        onChange={value => {
          setDate(value);
          if (value?.length === 2) {
            datePickerRef.current?.closeCalendar();
            setOpen(false);
          }
        }}
        value={date}
        render={(value, openCalendar) => {
          return (
            <div className="flex-start w-full flex-col gap-[10px]">
              <Button
                onClick={() => {
                  openCalendar();
                  setOpen(prevState => !prevState);
                }}
                id="date"
                variant={'outline'}
                className={cn(
                  `flex-between text-txt-900 flex-start hover:text-txt-900 relative h-[32px] w-full min-w-full cursor-pointer gap-[4px] rounded-[8px] border border-[#D3DBE0] pt-2 text-right text-[14px] font-normal text-nowrap transition-all duration-100 hover:bg-white hover:shadow-sm sm:h-[48px] md:text-[16px]`,
                  !value && 'text-txt-900',
                  datepickerClassName,
                )}
              >
                <span className="flex-between w-full gap-[5px]">
                  {value ? (
                    <span className="w-full truncate text-right">{value}</span>
                  ) : (
                    <span className="w-full text-right">{placeholder}</span>
                  )}
                </span>
                <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
                  <Icon name={ArrowDownIcon} className={`icon-10-16`} />
                </span>
              </Button>
            </div>
          );
        }}
        weekDays={weekDays}
        numberOfMonths={1}
        locale={persian_fa}
        calendar={persian}
        dateSeparator="تا"
        calendarPosition="bottom"
        fixMainPosition="bottom"
        editable={false}
        mapDays={({ date, selectedDate, currentMonth, isSameDate, today }) => {
          const isWeekend = date.weekDay.index === 6;

          let props = {
            style: {
              borderRadius: '8px',
              border: '1px solid #ccc',
            },
          };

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
          if (isWeekend) {
            props.className = 'text-error-500';
          }

          return props;
        }}
      />
    </div>
  );
}

export default PassengerDatepicker;
