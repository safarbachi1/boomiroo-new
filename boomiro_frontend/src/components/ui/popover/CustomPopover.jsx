'use client';
import { useState } from 'react';

import { Button } from '../shadcn/button';
import { Popover, PopoverContent, PopoverTrigger } from '../shadcn/popover';
import Icon from '../icon';
import { ArrowDownIcon } from '@/icons';
import { cn } from '@/lib/utils';

function CustomPopover({
  placeholder,
  children,
  className,
  triggerClassName,
  whenActiveClassName,
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={triggerClassName} asChild>
        <div>
          <Button
            className={`text-txt-500 h-full w-full min-w-[100px] cursor-pointer items-center justify-between rounded-[32px] border border-[#C4D3E2] bg-white hover:bg-white ${whenActiveClassName} `}
          >
            <p className="w-full text-right text-[16px]">{placeholder}</p>
            <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
              <Icon name={ArrowDownIcon} className={`${whenActiveClassName}`} />
            </span>
          </Button>
        </div>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'flex w-[calc(100%_+60px)] flex-col items-start rounded-[16px] border-[#C4D3E2] bg-white p-[16px_11px]',
          className,
        )}
        align="start"
        side="bottom" // ✅ همیشه پایین باز شود
        sideOffset={4} // ✅ کمی فاصله از تریگر
        avoidCollisions={false} // 🚨 جلوگیری از تغییر سمت در برخورد
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

export default CustomPopover;
