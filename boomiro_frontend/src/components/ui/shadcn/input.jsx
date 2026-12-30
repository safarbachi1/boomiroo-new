'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import Icon from '../icon';
import { HidePassword, ShowPassword } from '@/icons';

function Input({
  className,
  iconClass,
  type = 'text',
  name,
  top,
  isRequired = false,
  placeholder = '',
  prefix = false,
  ...props
}) {
  return (
    <div className="relative w-full">
      <input
        placeholder={placeholder}
        data-slot="input"
        className={cn(
          'file:text-foreground placeholder:text-txt-500 selection:bg-primary-tint-300 selection:text-shade-black dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent py-1 pr-4 pl-3 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[14px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
          'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
          'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
          name && 'pr-10 text-[16px]',
          className,
        )}
        type={type}
        {...props}
      />
      {name && (
        <span
          className={cn(
            'text-muted-foreground absolute inset-y-0 right-3 flex items-center space-x-2',
            iconClass,
          )}
        >
          {name && <Icon name={name} className="h-4 w-4" />}
        </span>
      )}
    </div>
  );
}

export { Input };
