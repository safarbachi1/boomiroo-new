'use client';

import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';

import { cn } from '@/lib/utils';

const RadioCheckbox = React.forwardRef(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      'peer data-[state=checked]:bg-brand-primary focus-visible:ring-none focus:ring-none size-4 shrink-0 cursor-pointer rounded-full border-[2px] border-[#595D62] bg-white text-white shadow-xs transition-all duration-200 outline-none focus-visible:border-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-0',
      className,
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className={cn('flex items-center justify-center text-current')}>
      <div className="size-2 rounded-full bg-current" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
RadioCheckbox.displayName = 'RadioCheckbox';

export { RadioCheckbox };
