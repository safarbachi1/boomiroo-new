'use client';

import { cn } from '@/lib/utils';
import { Input } from '@shadcn/input';
import { ArrowDownIcon, ArrowUpIcon, CloseCircleIcon, HidePassword, ShowPassword } from '@/icons';
import Icon from '../icon';
import { useState } from 'react';

function CustomInput({
  placeholder,
  containerClassName,
  inputClassName,
  textClassName,
  iconClassName,
  showPasswordIconClassName,
  nameClassName,
  name,
  text,
  icon,
  variant,
  type,
  hasClearButton = false,
  deleteButtonPosition = 'right',
  isRequired = false,
  ...props
}) {
  const { value, onChange } = props;
  const hasValue = !!value;
  const [showPassword, setShowPassword] = useState(false);
  const handleClear = () => {
    if (onChange) {
      const event = {
        target: {
          name: props.name,
          value: '',
        },
      };
      onChange(event);
    }
  };

  if (variant === 'with-text') {
    return (
      <div className="relative">
        <div className={cn('group focus-within:has-[input:focus] relative', containerClassName)}>
          <Input
            className={cn(
              `text-txt-500 border-txt-200 focus-visible:border-brand-primary h-10 rounded-[8px] pl-10 text-sm transition-all duration-200 hover:shadow-sm focus-visible:ring-0 md:h-12`,
              inputClassName,
            )}
            type={type}
            {...props}
          />
          {name && (
            <span
              className={`text-txt-400 group-focus-within:text-brand-primary absolute top-[-8px] right-[10px] h-[15px] ${variant === 'profile' ? 'bg-white' : 'bg-back-100'} px-1 text-xs md:top-[-10px] md:text-sm`}
            >
              {name}
            </span>
          )}
        </div>
        <span
          className={cn(
            'text-txt-400 flex-center absolute top-0 bottom-0 left-3 text-xs',
            textClassName,
          )}
        >
          {text}
        </span>
      </div>
    );
  }

  if (variant === 'profile' || variant === 'profile.host' || variant === 'contactUs') {
    return (
      <div className={cn('group focus-within:has-[input:focus] relative', containerClassName)}>
        <Input
          placeholder={placeholder}
          className={cn(
            `text-txt-500 border-txt-200 focus-visible:border-brand-primary h-10 rounded-[8px] text-sm transition-all duration-200 hover:shadow-sm focus-visible:ring-0 md:h-12`,
            inputClassName,
          )}
          type={type}
          {...props}
        />
        <span
          className={`text-txt-400 group-focus-within:text-brand-primary absolute top-[-8px] right-[10px] h-[15px] ${variant === 'profile' ? 'bg-white' : 'bg-back-100'} px-1 text-[14px] md:top-[-10px]`}
        >
          {name}
          {isRequired && <span className="mr-1 text-red-500">*</span>}
        </span>
        {hasClearButton && hasValue && (
          <button
            type="button"
            aria-label="Clear input"
            onMouseDown={e => e.preventDefault()}
            onClick={handleClear}
            className={`absolute top-1/2 -translate-y-1/2 ${deleteButtonPosition === 'right' ? 'right-3' : 'left-3'} flex h-full items-center justify-center`}
          >
            <Icon name={CloseCircleIcon} className="icon-txt-500 hover:icon-txt-900" />
          </button>
        )}
      </div>
    );
  }

  // DEFAULT
  return (
    <div
      className={cn(
        'flex-center border-txt-200 relative h-[48px] w-full rounded-[8px] border bg-white py-[8px] transition-all duration-100 hover:shadow-sm',
        containerClassName,
      )}
    >
      {icon && <Icon name={icon} className={iconClassName} />}
      <Input
        type={type == 'password' ? (showPassword ? 'text' : 'password') : type}
        placeholder={placeholder}
        className={cn(
          'placeholder:text-txt-900 w-full border-0 py-0 shadow-none focus-visible:ring-0',
          inputClassName,
        )}
        {...props}
      />
      {type === 'password' && (
        <Icon
          onClick={() => setShowPassword(prevState => !prevState)}
          name={showPassword ? ShowPassword : HidePassword}
          className={`cursor-pointer ${showPasswordIconClassName}`}
        />
      )}
    </div>
  );
}

export default CustomInput;
