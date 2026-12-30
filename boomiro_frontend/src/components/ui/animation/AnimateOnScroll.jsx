'use client';

import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';

export default function AnimateOnScroll({ children, className, animationClass, once = true }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once && ref.current) {
            observer.unobserve(ref.current);
          }
        }
      },
      { threshold: 0.1 }, // Trigger when 10% of the element is visible
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [once]);

  return (
    <div
      ref={ref}
      className={cn(
        'transition-opacity duration-500',
        isVisible ? `opacity-100 ${animationClass}` : 'opacity-0',
        className,
      )}
    >
      {children}
    </div>
  );
}
