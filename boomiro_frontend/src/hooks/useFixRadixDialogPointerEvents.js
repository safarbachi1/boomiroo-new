'use client';

import { useEffect } from 'react';

export function useFixRadixDialogPointerEvents(open) {
  useEffect(() => {
    if (!open) {
      const observer = new MutationObserver(() => {
        const hasScrollLock = document.body.hasAttribute('data-radix-scroll-lock');
        const pointerEvents = getComputedStyle(document.body).pointerEvents;

        if (!hasScrollLock && pointerEvents === 'none') {
          document.body.style.pointerEvents = 'auto';
        }
      });

      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['style', 'data-radix-scroll-lock'],
      });

      return () => observer.disconnect();
    }
  }, [open]);
}
