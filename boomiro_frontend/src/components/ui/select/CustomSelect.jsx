// components/ui/custom-select.tsx

'use client';

import React from 'react';
import { Select, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/shadcn/select';
import { cn } from '@/lib/utils';

const CustomSelect = ({
  className,
  variant,
  placeholder,
  title,
  value,
  items,
  onValueChange,
  triggerIcon,
  selectClassName,
  selectContentClassName,
  ...props
}) => {
  return (
    <div className={cn('grid w-full grid-cols-1 gap-[11px]', className)}>
      {title ? (
        <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">{title}</p>
      ) : null}

      <Select onValueChange={onValueChange} value={value} disabled={props.disabled}>
        <SelectTrigger
          className={cn(
            'flex !h-[48px] w-full items-center justify-between !text-[16px] text-[#0c0c0c] transition-all duration-100 hover:shadow-sm focus-visible:ring-0 data-[placeholder]:!text-[16px] data-[placeholder]:text-[#0c0c0c]',
            selectClassName,
          )}
        >
          <div className="flex-start gap-[4px]">
            <SelectValue placeholder={placeholder} />
            {triggerIcon && <span className="ml-2">{triggerIcon}</span>}
          </div>
        </SelectTrigger>

        <SelectContent className={selectContentClassName}>{items}</SelectContent>
      </Select>
    </div>
  );
};

export default CustomSelect;
