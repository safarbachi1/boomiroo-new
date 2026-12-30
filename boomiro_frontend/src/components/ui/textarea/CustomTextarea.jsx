'use client';

import { cn } from '@/lib/utils';
import * as React from 'react';
import Icon from '../icon';
import { CloseCircleIcon } from '@/icons';
import { Textarea } from '@shadcn/textarea';

const CustomTextarea = React.forwardRef(function CustomTextarea(
  { containerClassName, inputClassName, name, isRequired = false, variant, className, ...props },
  ref,
) {
  const { value, onChange } = props;
  const hasValue = !!value;
  const handleClear = () => {
    if (onChange) {
      const event = { target: { name: props.name, value: '' } };
      onChange(event);
    }
  };

  if (variant === 'contactUs') {
    return (
      <div className={cn('group focus-within:has-[textarea:focus] relative', containerClassName)}>
        <span
          className={`text-txt-400 group-focus-within:text-brand-primary bg-back-50 absolute top-[-8px] right-[10px] h-[15px] px-1 text-xs transition-all md:top-[-10px] md:text-sm`}
        >
          {name}
          {isRequired && <span className="mr-1 text-red-500">*</span>}
        </span>
        <Textarea
          ref={ref}
          className={cn(
            'placeholder:text-txt-400 selection:bg-primary-tint-300 selection:text-shade-black border-txt-200 focus-visible:border-brand-primary aria-invalid:border-destructive text-txt-500 min-h-[230px] cursor-pointer rounded-[8px] border bg-transparent py-3 pr-4 pl-10 text-[14px] shadow-xs transition-all duration-200 hover:shadow-sm focus-visible:ring-0 md:min-h-[160px] md:text-[16px]',
            inputClassName,
            className,
          )}
          {...props}
        />
        {hasValue && (
          <button
            type="button"
            onMouseDown={e => e.preventDefault()}
            onClick={handleClear}
            className="absolute top-4 left-3 cursor-pointer p-0 focus:outline-none"
            aria-label="Clear message"
          >
            <Icon name={CloseCircleIcon} className="icon-txt-500 hover:icon-txt-900" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={cn('relative w-full', containerClassName)}>
      <Textarea
        ref={ref}
        className={cn(
          'border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[60px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          inputClassName,
          className,
        )}
        {...props}
      />
    </div>
  );
});

CustomTextarea.displayName = 'CustomTextarea';

export default CustomTextarea;
