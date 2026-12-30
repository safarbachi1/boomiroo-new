'use client';

import { useState } from 'react';

export default function CustomToggle() {
  const [allowed, setAllowed] = useState(true);

  return (
    <div
      className="border-back-900 relative grid w-full grid-cols-2 overflow-hidden rounded-[8px] border"
      onClick={() => setAllowed(prevState => !prevState)}
    >
      <div
        className="bg-brand-primary absolute top-0 left-0 h-full w-1/2 rounded-[8px] transition-transform duration-300 ease-in-out"
        style={{
          transform: allowed ? 'translateX(100%)' : 'translateX(0%)',
        }}
      />

      <button
        type="button"
        className={`relative z-10 h-[48px] cursor-pointer text-[16px] transition-colors duration-300 ${
          allowed ? 'text-white' : 'text-[#0c0c0c]'
        }`}
      >
        مجاز
      </button>

      <button
        type="button"
        className={`relative z-10 h-[48px] cursor-pointer text-[16px] transition-colors duration-300 ${
          !allowed ? 'text-white' : 'text-[#0c0c0c]'
        }`}
      >
        ممنوع
      </button>
    </div>
  );
}
