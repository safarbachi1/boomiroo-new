'use client';
import React from 'react';
import Icon from '@/components/ui/icon';
import { ArrowDownIcon } from '@/icons';

export default function HeaderScrollDownButton({ onClick }) {
  return (
    <div
      onClick={onClick}
      className="flex-center h-[50px] w-[50px] cursor-pointer lg:h-[79px] lg:w-[79px] pointer-events-auto"
    >
      <Icon
        name={ArrowDownIcon}
        className="icon-15-30 animate-bounce-down icon-white"
      />
    </div>
  );
}
