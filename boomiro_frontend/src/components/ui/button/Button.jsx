'use client';

import { ArrowLoginRight, ArrowSquareLeft } from '@/icons';
import Icon from '../icon';
import { cn } from '@/lib/utils';

function Button({
  variant = 'contained',
  color = 'primary',
  children,
  disabled = false,
  onClick,
  icon,
  className,
  ...props
}) {
  // Styles for different colors and variants
  const colorMap = {
    primary: {
      contained:
        'bg-[var(--color-brand-primary)] text-white border-transparent icon-white hover:bg-[var(--color-brand-primary)]/98 hover:shadow-sm transition-all duration-100',
      outlined:
        'bg-transparent text-[var(--color-brand-primary)] border border-[var(--color-brand-primary)] icon-primary hover:opacity-[0.9]',
    },
    secondary: {
      contained:
        'bg-[var(--color-brand-secondary)] border-transparent icon-black hover:opacity-[0.9]',
      outlined:
        'bg-transparent text-[var(--color-brand-secondary)] border border-[var(--color-brand-secondary)] icon-secondary hover:opacity-[0.9]',
    },
    blue: {
      contained:
        'bg-[var(--color-primary-shade-600)] text-white border-transparent icon-white hover:opacity-[0.9]',
      outlined:
        'bg-transparent text-[var(--color-primary-shade-600)] border border-[var(--color-primary-shade-600)] icon-blue hover:opacity-[0.9]',
    },
  };

  const variantStyles = colorMap[color]?.[variant] || colorMap.primary.contained;

  // Disabled styles for different variants
  const disabledStyles = {
    contained:
      'bg-[var(--text-color-200)] text-shade-black icon-black border-transparent cursor-not-allowed pointer-events-none opacity-30',
    outlined:
      'bg-transparent text-[var(--text-color-200)] border-[var(--text-color-200)] icon-disabled cursor-not-allowed pointer-events-none opacity-70',
  };

  // If disabled, use only breakpoints and disabled styles
  const buttonStyles = disabled ? ` ${disabledStyles[variant]}` : ` ${variantStyles}`;

  return (
    <button
      onClick={onClick}
      aria-disabled={disabled}
      disabled={disabled}
      className={cn(
        'btn icon h-[32px] w-[139px] text-[12px] md:h-[40px] md:w-[156px] md:text-[16px] lg:h-[48px] lg:w-[164px] xl:h-[56px] xl:w-[172px]',
        buttonStyles,
        className,
      )}
      {...props}
    >
      {icon === 'start' || icon === 'both' ? <Icon name={ArrowLoginRight} sm /> : null}

      {children}
      {icon === 'end' || icon === 'both' ? <Icon name={ArrowSquareLeft} sm /> : null}
    </button>
  );
}

export default Button;
