'use client';

import { useState } from 'react';
import { StarEmptyIcon, StarFillIcon } from '@/icons';
import { cn } from '@/lib/utils';
import Icon from '../icon';

export default function Rating({
  max = 5,
  value = 0,
  readOnly = false,
  size = 'md',
  onChange,
  className,
  withLabel = false,
}) {
  const [rating, setRating] = useState(value);
  const [hoverRating, setHoverRating] = useState(0);

  // Determine star size based on the size prop
  const starSizes = {
    sm: 'w-4 h-4 icon-sm',
    md: 'w-6 h-6 icon-md',
    lg: 'w-8 h-8 icon-lg',
  };

  const ratingLabels = {
    1: 'بد',
    2: 'ضعیف',
    3: 'متوسط',
    4: 'خوب',
    5: 'عالی',
  };

  const handleClick = index => {
    if (readOnly) return;

    // If clicking the same star twice, clear the rating
    const newRating = rating === index ? 0 : index;
    setRating(newRating);
    onChange?.(newRating);
  };

  const handleMouseEnter = index => {
    if (readOnly) return;
    setHoverRating(index);
  };

  const handleMouseLeave = () => {
    if (readOnly) return;
    setHoverRating(0);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-[10px]">
      <div
        className={cn('flex flex-row items-center', className)}
        role="radiogroup"
        aria-label="Rating"
      >
        {[...Array(max)].map((_, index) => {
          const starValue = index + 1;
          const isFilled = hoverRating ? starValue <= hoverRating : starValue <= rating;

          return (
            <button
              key={starValue}
              type="button"
              className={cn(
                'focus-visible:ring-ring h-[20px] w-[20px] focus:outline-none focus-visible:ring-2',
                readOnly ? 'cursor-default' : 'cursor-pointer transition-transform hover:scale-110',
              )}
              onClick={() => handleClick(starValue)}
              onMouseEnter={() => handleMouseEnter(starValue)}
              onMouseLeave={handleMouseLeave}
              role="radio"
              aria-checked={starValue === rating}
              aria-label={`${starValue} star${starValue === 1 ? '' : 's'}`}
              disabled={readOnly}
            >
              <Icon
                name={isFilled ? StarFillIcon : StarEmptyIcon}
                className={cn(starSizes[size], 'transition-colors')}
              />
            </button>
          );
        })}
      </div>
      {(hoverRating || rating) > 0 && withLabel && (
        <div className="text-txt-900 mt-2 w-full text-center text-[18px]">
          {ratingLabels[hoverRating || rating]}
        </div>
      )}
    </div>
  );
}
