'use client';
import { useState, useEffect } from 'react';
import { Button } from '../shadcn/button';
import { Popover, PopoverContent, PopoverTrigger } from '../shadcn/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '../shadcn/tooltip';
import { Slider } from '../shadcn/slider';
import Icon from '../icon';
import { ArrowDownIcon } from '@/icons';

function RangePopover({ placeholder = 'قیمت', from, to, onPriceChange, triggerClassName }) {
  // استخراج قیمت از URL
  const searchParams = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : '',
  );
  const minFromUrl = Number(searchParams.get('min_price'));
  const maxFromUrl = Number(searchParams.get('max_price'));

  // استفاده از URL یا fallback به props
  const initialMin = minFromUrl || from;
  const initialMax = maxFromUrl || to;

  const [range, setRange] = useState([initialMin, initialMax]);
  const [isDragging, setIsDragging] = useState(false);
  const [open, setOpen] = useState(false);

  // const hasPriceChanged = range[0] !== initialMin || range[1] !== initialMax;
  const minChanged = minFromUrl > 0 && minFromUrl !== from;
  const maxChanged = maxFromUrl > 0 && maxFromUrl !== to;
  const hasPriceChanged = minChanged || maxChanged;

  const formatNumber = num => Number(num).toLocaleString('fa-IR');

  const getRangeSummary = () => {
    if (!hasPriceChanged) return placeholder;

    if (minChanged && !maxChanged) {
      return `از ${formatNumber(range[0])}`;
    }

    if (!minChanged && maxChanged) {
      return `تا ${formatNumber(range[1])}`;
    }

    return `از ${formatNumber(range[0])} تا ${formatNumber(range[1])}`;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={triggerClassName} asChild>
        <div>
          <Button
            className={`items-between flex h-full w-full min-w-[100px] cursor-pointer justify-center rounded-[32px] border bg-white hover:bg-white ${hasPriceChanged ? 'border-brand-primary' : 'border-[#C4D3E2]'}`}
          >
            <p
              className={`w-full text-right text-[16px] ${hasPriceChanged ? 'text-brand-primary' : 'text-txt-500'}`}
            >
              {/* {hasPriceChanged ? `از ${range[0]} تا ${range[1]}` : placeholder} */}
              {getRangeSummary()}
            </p>
            <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
              <Icon name={ArrowDownIcon} />
            </span>
          </Button>
        </div>
      </PopoverTrigger>
      <PopoverContent
        className="flex w-[calc(100%_+60px)] flex-col items-start rounded-[16px] border-[#C4D3E2] bg-white p-[16px_11px]"
        align="start"
        side="bottom"
        sideOffset={4}
        avoidCollisions={false}
      >
        <div className="flex-center relative mt-[10px] w-full flex-col gap-[7px]">
          <Tooltip open={isDragging}>
            <TooltipTrigger asChild>
              <div className="w-full">
                <Slider
                  step={20000}
                  value={range}
                  min={from}
                  max={to}
                  onValueChange={val => setRange(val)}
                  onPointerDown={() => setIsDragging(true)}
                  onPointerUp={() => {
                    setIsDragging(false);
                    onPriceChange(range[0], range[1]);
                  }}
                  className="w-full"
                />
              </div>
            </TooltipTrigger>

            <TooltipContent side="top" align="center" className="flex gap-4 px-3">
              <span>{formatNumber(range[0])}</span>
              <span>{formatNumber(range[1])}</span>
            </TooltipContent>
          </Tooltip>

          <div className="flex-between mt-4 w-full px-2">
            <p className="text-txt-900 text-right text-[12px] whitespace-nowrap">
              از {formatNumber(from)}
            </p>
            <p className="text-txt-900 text-right text-[12px] whitespace-nowrap">
              تا {formatNumber(to)}
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default RangePopover;
