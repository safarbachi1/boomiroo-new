'use client';

import { cn } from '@/lib/utils';
import { useEffect, useState, useRef } from 'react';
import Icon from '../icon';

export default function SearchableFloatingSelect({
  options,
  label,
  placeholder,
  className,
  triggerClassName,
  labelClassName,
  labelIcon,
  itemClassName,
  placeholderIcon,
  value,
  onValueChange,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] = useState(options);
  const [selectedValue, setSelectedValue] = useState(value || '');
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Update hasValue state when value changes
  useEffect(() => {
    setHasValue(!!selectedValue);
  }, [selectedValue]);

  // Sync internal value with external value prop
  useEffect(() => {
    if (value !== undefined) {
      setSelectedValue(value);
      // Set search term to the selected option's label
      const selectedOption = options.find(opt => opt.value === value);
      if (selectedOption && !isOpen) {
        setSearchTerm(selectedOption.label);
      }
    }
  }, [value, options, isOpen]);

  // Filter options based on search term
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredOptions(options);
    } else {
      const filtered = options.filter(option =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredOptions(filtered);
    }
  }, [searchTerm, options]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = event => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        // Reset search term to selected value when closing
        if (selectedValue) {
          const selectedOption = options.find(opt => opt.value === selectedValue);
          if (selectedOption) {
            setSearchTerm(selectedOption.label);
          }
        } else {
          setSearchTerm('');
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [selectedValue, options]);

  const handleInputClick = () => {
    setIsOpen(true);
    setSearchTerm(''); // Clear search term when opening
  };

  const handleOptionSelect = option => {
    setSelectedValue(option.value);
    setSearchTerm(option.label);
    setIsOpen(false);
    if (onValueChange) {
      onValueChange(option.value);
    }
  };

  const handleInputChange = e => {
    setSearchTerm(e.target.value);
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const displayValue = isOpen
    ? searchTerm
    : selectedValue
      ? options.find(opt => opt.value === selectedValue)?.label || ''
      : '';

  return (
    <div className={cn('dir-rtl relative', className)} dir="rtl" ref={dropdownRef}>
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

      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={displayValue}
          onChange={handleInputChange}
          onClick={handleInputClick}
          placeholder={isOpen ? 'جستجو کنید...' : label}
          className={cn(
            'foucs:ring-0 outline-input placeholder:text-txt-500 relative h-[36px] w-full rounded-md border border-gray-200 bg-white px-3 text-sm placeholder:text-[16px] focus:border-none focus-visible:border-none focus-visible:ring-0 active:border-none active:ring-0',
            triggerClassName,
          )}
          {...props}
        />

        {placeholderIcon && !isOpen && (
          <div className="absolute top-2 left-3 -translate-y-1/2 transform">
            <Icon name={placeholderIcon} className="text-right" />
          </div>
        )}

        <div className="absolute top-1/2 left-3 -translate-y-1/2 transform">
          <svg
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              isOpen ? 'rotate-180' : 'rotate-0',
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border border-gray-200 bg-white shadow-lg">
          {filteredOptions.length > 0 ? (
            filteredOptions.map(option => (
              <div
                key={option.value}
                onClick={() => handleOptionSelect(option)}
                className={cn(
                  'cursor-pointer px-3 py-2 text-right text-sm hover:bg-gray-100',
                  selectedValue === option.value ? 'bg-blue-50 text-blue-600' : 'text-gray-900',
                  itemClassName,
                )}
              >
                {option.label}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-right text-sm text-gray-500">نتیجه‌ای یافت نشد</div>
          )}
        </div>
      )}
    </div>
  );
}
