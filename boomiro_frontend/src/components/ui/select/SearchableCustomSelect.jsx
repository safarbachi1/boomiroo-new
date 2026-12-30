'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const SearchableCustomSelect = ({
  className,
  variant,
  placeholder,
  title,
  value,
  items, // This will be the array of SelectItem components
  options, // This will be the array of {label, value} objects for search
  onValueChange,
  triggerIcon,
  selectClassName,
  selectContentClassName,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] = useState(options || []);
  const [selectedValue, setSelectedValue] = useState(value || '');
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Sync internal value with external value prop
  useEffect(() => {
    if (value !== undefined) {
      setSelectedValue(value);
      // Set search term to the selected option's label
      const selectedOption = options?.find(opt => opt.value === value);
      if (selectedOption && !isOpen) {
        setSearchTerm(selectedOption.label);
      }
    }
  }, [value, options, isOpen]);

  // Filter options based on search term
  useEffect(() => {
    if (!options) return;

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
        if (selectedValue && options) {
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
    : selectedValue && options
      ? options.find(opt => opt.value === selectedValue)?.label || ''
      : '';

  return (
    <div className={cn('grid w-full grid-cols-1 gap-[11px]', className)}>
      {title ? (
        <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">{title}</p>
      ) : null}

      <div className="relative" ref={dropdownRef}>
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={displayValue}
            onChange={handleInputChange}
            onClick={handleInputClick}
            placeholder={isOpen ? 'جستجو کنید...' : placeholder}
            disabled={props.disabled}
            className={cn(
              'text-txt-900 bg-back-50 placeholder:text-txt-900 flex !h-[48px] w-full items-center justify-between rounded-md border border-gray-200 px-3 text-right !text-[16px] transition-all duration-100 placeholder:text-[16px] hover:shadow-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none focus-visible:ring-0',
              selectClassName,
            )}
          />

          <div className="absolute top-1/2 left-3 flex -translate-y-1/2 transform items-center gap-2">
            {triggerIcon && <span>{triggerIcon}</span>}
            <svg
              className={cn(
                'h-4 w-4 transition-transform duration-200',
                isOpen ? 'rotate-180' : 'rotate-0',
              )}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {isOpen && (
          <div
            className={cn(
              'absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border border-gray-200 bg-white shadow-lg',
              selectContentClassName,
            )}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div
                  key={option.value || index}
                  onClick={() => handleOptionSelect(option)}
                  className={cn(
                    'cursor-pointer px-3 py-2 text-right text-sm hover:bg-gray-100',
                    selectedValue === option.value ? 'bg-blue-50 text-blue-600' : 'text-gray-900',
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
    </div>
  );
};

export default SearchableCustomSelect;
