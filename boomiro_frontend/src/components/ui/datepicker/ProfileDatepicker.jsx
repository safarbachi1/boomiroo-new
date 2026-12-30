import DatePicker from 'react-multi-date-picker';
import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';
import Icon from '../icon';
import { ArrowDownIcon } from '@/icons';

function ProfileDatepicker({
  day,
  setDay,
  month,
  setMonth,
  year,
  setYear,
  parentTitle,
  parentClassname,
  isRequired = false,
}) {
  const today = new DateObject({ calendar: persian });

  return (
    <div
      className={`border-txt-200 flex-center h-10 gap-[17px] rounded-[8px] border sm:gap-3 md:h-12 md:gap-6 lg:gap-4 xl:gap-[38px] ${parentTitle ? 'relative' : ''} ${parentClassname}`}
    >
      {parentTitle && (
        <span className="text-txt-400 group-focus-within:text-brand-primary absolute top-[-8px] right-[10px] h-[15px] bg-white px-1 text-xs md:top-[-10px] md:text-sm">
          {parentTitle}
          {isRequired && <span className="mr-1 text-red-500">*</span>}
        </span>
      )}
      <DatePicker
        value={
          day
            ? new DateObject({
                calendar: persian,
                locale: persian_fa,
                year: year ?? today.year, // Pass to prevent bugs
                month: month ?? 1, // Pass to prevent bugs
                day: day,
              })
            : null
        }
        onChange={d => setDay(d?.day)}
        calendar={persian}
        locale={persian_fa}
        className="profile-date-picker profile-datepicker-hide-header"
        // calendarPosition="bottom"
        render={(value, openCalendar) => (
          <div onClick={openCalendar} className="flex-center cursor-pointer gap-1 xl:gap-4">
            <input
              readOnly
              value={day ? String(day).padStart(2, '0') : ''}
              placeholder="روز"
              className="profile-date-picker-input text-txt-500 w-5 cursor-pointer text-sm md:text-base lg:w-6"
            />
            <Icon name={ArrowDownIcon} className="icon-txt-500 h-5 w-5" />
          </div>
        )}
      />
      <span className="bg-txt-400 block h-6 w-px"></span>
      <DatePicker
        onlyMonthPicker
        value={
          month
            ? new DateObject({
                calendar: persian,
                locale: persian_fa,
                year: year ?? today.year, // Pass to prevent bugs
                month: month,
                day: 1, // Pass to prevent bugs (Value isn't important)
              })
            : null
        }
        onChange={m => setMonth(m?.month?.number)}
        className="profile-date-picker profile-datepicker-hide-header"
        calendarPosition="bottom"
        calendar={persian}
        locale={persian_fa}
        render={(value, openCalendar) => (
          <div onClick={openCalendar} className="flex-center cursor-pointer gap-1 xl:gap-4">
            <input
              readOnly
              value={month ? String(month).padStart(2, '0') : ''}
              placeholder="ماه"
              className="profile-date-picker-input text-txt-500 w-5 cursor-pointer text-sm md:text-base lg:w-6"
            />
            <Icon name={ArrowDownIcon} className="icon-txt-500 h-5 w-5" />
          </div>
        )}
      />
      <span className="bg-txt-400 block h-6 w-px"></span>
      <DatePicker
        onlyYearPicker
        maxDate={today}
        value={
          year
            ? new DateObject({
                calendar: persian,
                locale: persian_fa,
                year: year,
                month: 1, // Pass to prevent bugs (Value isn't important)
                day: 1, //Pass to prevent bugs (Value isn't important)
              })
            : null
        }
        onChange={d => setYear(d?.year)}
        calendar={persian}
        locale={persian_fa}
        className="profile-date-picker"
        // calendarPosition="bottom"
        render={(value, openCalendar) => (
          <div onClick={openCalendar} className="flex-center cursor-pointer gap-1 xl:gap-4">
            <input
              readOnly
              value={year ?? ''}
              placeholder="سال"
              className="profile-date-picker-input text-txt-500 w-9 cursor-pointer text-sm md:text-base"
            />
            <Icon name={ArrowDownIcon} className="icon-txt-500 h-5 w-5" />
          </div>
        )}
      />
    </div>
  );
}

export default ProfileDatepicker;
