'use client';

import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '../shadcn/popover';
import Icon from '../icon';
import { ArrowDownIcon, SearchIcon, TrashIcon, UsersIcon } from '@/icons';
import { Button } from '../shadcn/button';
import { cn } from '@/lib/utils';

function CounterPopover({
  placeholder,
  onDeleteCounts,
  onApplyCounts,
  adultsCount,
  setAdultsCount,
  adultsTitle,
  babysCount,
  setBabysCount,
  babysTitle,
  error = '',
  fullWidth,
  className,
  isAllSelected = false,
}) {
  const [open, setOpen] = useState(false);
  const getGuestsText = () => {
    if (adultsCount >= 1 && !babysCount) return `${adultsCount} نفر`;
    if (babysCount >= 1 && !adultsCount) return `${babysCount} نفر`;
    if (adultsCount >= 1 && babysCount >= 1) return `${adultsCount + babysCount} نفر`;
    return placeholder;
  };

  const isSelected = adultsCount >= 1 || babysCount >= 1 || isAllSelected;

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger className={`${fullWidth ? 'w-full' : 'w-auto'}`} asChild>
        <div className="flex-start flex-col gap-[10px]">
          <Button
            className={cn(
              `flex h-[32px] w-auto cursor-pointer items-center justify-between rounded-[32px] border bg-white hover:bg-white sm:h-[36px] ${error ? 'border-error-500' : isSelected ? 'border-brand-primary' : 'border-[#C4D3E2]'}`,
              fullWidth ? 'w-full' : '',
              className,
            )}
          >
            <div className="flex-start gap-[5px]">
              <Icon name={UsersIcon} className="icon-txt-500 location-icon-searchbar" />
              <p
                className={`w-full text-right text-[12px] sm:text-[14px] md:text-[16px] ${isSelected ? 'text-brand-primary' : 'text-txt-500'}`}
              >
                {getGuestsText()}
              </p>
            </div>
            <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
              <Icon
                name={ArrowDownIcon}
                className={`icon-10-16 ${isSelected ? 'icon-primary' : ''}`}
              />
            </span>
          </Button>
          {error ? (
            <p className="text-error-500 w-full truncate text-right text-[12px]">{error}</p>
          ) : null}
        </div>
      </PopoverTrigger>
      <PopoverContent
        className="flex w-[calc(100%_+60px)] flex-col items-start rounded-[16px] border-[#C4D3E2] bg-white p-[16px_11px]"
        align="start"
        side="bottom" // ✅ همیشه پایین باز شود
        sideOffset={4} // ✅ کمی فاصله از تریگر
        avoidCollisions={false} // 🚨 جلوگیری از تغییر سمت در برخورد
      >
        {adultsCount >= 0 ? (
          <div className="flex w-full flex-col items-center gap-[10px]">
            <p className="w-full text-right text-[12px] text-[#717171]">
              {adultsTitle || 'تعداد بزرگسال'}
            </p>
            <div className="border-input flex w-full items-center justify-between gap-[8px] rounded-[16px] border p-[5px]">
              <button
                className="flex-center h-[24px] w-[24px] cursor-pointer rounded-full bg-[#505050]"
                onClick={() =>
                  setAdultsCount(prevState => {
                    return prevState + 1;
                  })
                }
              >
                <p className="text-center text-[20px] text-white">+</p>
              </button>
              <p className="text-center text-[16px] leading-[180%] text-[#353535]">{adultsCount}</p>

              <button
                disabled={adultsCount === 0}
                className="flex-center h-[24px] w-[24px] cursor-pointer rounded-full bg-[#505050]"
                onClick={() =>
                  setAdultsCount(prevState => {
                    if (adultsCount > 0) {
                      return prevState - 1;
                    } else return prevState;
                  })
                }
              >
                <p className="text-center text-[20px] text-white">-</p>
              </button>
            </div>
          </div>
        ) : null}
        {babysCount >= 0 ? (
          <div className="mt-[16px] flex w-full flex-col items-center gap-[10px]">
            <p className="w-full text-right text-[12px] text-[#717171]">
              {babysTitle || 'تعداد کودک (زیر ۵ سال)'}
            </p>
            <div className="border-input flex w-full items-center justify-between gap-[8px] rounded-[16px] border p-[5px]">
              <button
                className="flex-center h-[24px] w-[24px] cursor-pointer rounded-full bg-[#505050]"
                onClick={() =>
                  setBabysCount(prevState => {
                    return prevState + 1;
                  })
                }
              >
                <p className="text-center text-[20px] text-white">+</p>
              </button>
              <p className="text-center text-[16px] leading-[180%] text-[#353535]">{babysCount}</p>
              <button
                disabled={babysCount === 0}
                className={`flex-center h-[24px] w-[24px] cursor-pointer rounded-full bg-[#505050]`}
                onClick={() =>
                  setBabysCount(prevState => {
                    if (babysCount > 0) {
                      return prevState - 1;
                    } else return prevState;
                  })
                }
              >
                <p className="text-center text-[20px] text-white">-</p>
              </button>
            </div>
          </div>
        ) : null}
        <div className="flex-end mt-[10px] w-full gap-[10px]">
          <button
            onClick={() => {
              onDeleteCounts();
              setOpen(false);
            }}
            className="flex-center h-[32px] w-[85px] cursor-pointer gap-[5px] rounded-[4px] border border-dotted border-black"
            style={{
              borderWidth: '2px',
              borderStyle: 'dotted',
              borderSpacing: '10px',
            }}
          >
            <span className="flex-between w-[80%]">
              <Icon name={TrashIcon} className="location-icon-searchbar icon-txt-500" />
              <p className="text-txt-500 text-center text-[14px] text-nowrap">پاک کردن</p>
            </span>
          </button>
          <button
            className="bg-brand-primary flex-center h-[32px] w-[70px] cursor-pointer gap-[5px] rounded-[4px]"
            onClick={() => {
              onApplyCounts();
              setOpen(false);
            }}
          >
            <span className="flex-between w-[80%]">
              <p className="text-center text-[14px] text-white">اعمال</p>
              <Icon name={SearchIcon} className="icon-white location-icon-searchbar" />
            </span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default CounterPopover;
