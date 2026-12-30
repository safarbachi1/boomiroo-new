'use client';

import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shadcn/select';
import { useEffect, useState } from 'react';
import Icon from '../icon';

export default function FloatingSelect({
  options,
  label,
  placeholder,
  className,
  triggerClassName,
  labelClassName,
  labelIcon,
  itemClassName,
  placeholderIcon,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const [value, setValue] = useState('');

  // Update hasValue state when value changes
  useEffect(() => {
    setHasValue(!!value);
  }, [value]);

  // Sync internal value with external value prop
  useEffect(() => {
    if (props.value !== undefined) {
      setValue(props.value);
    }
  }, [props.value]);

  return (
    <div className={cn('dir-rtl relative', className)} dir="rtl">
      <label
        className={cn(
          'text-txt-500 flex-center pointer-events-none absolute right-3 gap-[4px] transition-all duration-200',
          isOpen || hasValue
            ? 'bg-back-50 -top-2 z-[10] px-1 text-xs'
            : 'top-2.5 text-sm opacity-0',
          labelClassName,
        )}
      >
        <Icon name={labelIcon} className="icon-txt-500 icon-16" />
        {label}
      </label>
      <Select
        value={props.value}
        onValueChange={val => {
          if (props.onValueChange) props.onValueChange(val);
        }}
        onOpenChange={setIsOpen}
        {...props}
      >
        <SelectTrigger className={cn('relative h-12 w-full pt-2', triggerClassName)}>
          <div className="flex-center gap-[4px]">
            <SelectValue placeholder={label} />
            {placeholderIcon && !isOpen && <Icon name={placeholderIcon} className="text-right" />}
          </div>
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option.value} value={option.value} className={itemClassName}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
