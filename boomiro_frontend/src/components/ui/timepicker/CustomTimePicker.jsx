'use client';

import DatePicker from 'react-multi-date-picker';
import TimePicker from 'react-multi-date-picker/plugins/time_picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import DateObject from 'react-date-object';
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import Icon from '@/components/ui/icon';
import { ArrowDownIcon, ClockIcon } from '@/icons';
import 'react-multi-date-picker/styles/layouts/mobile.css';

function CustomTimePicker({
  time,
  setTime,
  className = '',
  timepickerClassName = '',
  placeholder = 'ساعت',
  error = '',
  use12Hours = false,
  hideSeconds = true,
  format: controlledFormat,
}) {
  const [open, setOpen] = useState(false);
  const datePickerRef = useRef(null);

  const computedFormat = controlledFormat
    ? controlledFormat
    : use12Hours
      ? hideSeconds
        ? 'hh:mm A'
        : 'hh:mm:ss A'
      : hideSeconds
        ? 'HH:mm'
        : 'HH:mm:ss';

  return (
    <div className={cn('custom-datepicker-v2 datepicker-full', className)}>
      <DatePicker
        ref={datePickerRef}
        disableDayPicker
        format={computedFormat}
        plugins={[<TimePicker key="time" hideSeconds={hideSeconds} />]}
        calendar={persian}
        locale={persian_fa}
        calendarPosition="bottom"
        editable={false}
        value={time}
        onChange={setTime}
        render={(value, openCalendar) => {
          return (
            <div className="flex-start w-full cursor-pointer flex-col gap-[10px]">
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  openCalendar();
                  setOpen(prev => !prev);
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openCalendar();
                    setOpen(prev => !prev);
                  }
                }}
                id="time"
                className={cn(
                  'flex-center border-txt-200 relative h-[48px] w-full rounded-[8px] border bg-white py-[8px] transition-all duration-100 hover:shadow-sm',
                  error && 'border-error-500',
                  timepickerClassName,
                )}
              >
                <div className="flex-between w-full px-3">
                  <span className="flex-start w-full gap-[6px] text-[14px]">
                    {value ? (
                      <span className="text-txt-900 w-full truncate text-right">ساعت {value}</span>
                    ) : (
                      <span className="text-txt-900 w-full text-right">{placeholder}</span>
                    )}
                  </span>
                  <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
                    <Icon name={ArrowDownIcon} className={`icon-10-16`} />
                  </span>
                </div>
              </div>
              {error ? (
                <p className="text-error-500 w-full truncate text-right text-[12px]">{error}</p>
              ) : null}
            </div>
          );
        }}
      />
    </div>
  );
}

export default CustomTimePicker;
