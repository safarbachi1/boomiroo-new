'use client';

import CustomSkeleton from '../../CustomSkeleton';
import { SectionBox } from '@/components/ui/box';
import { WalletIconV2 } from '@/icons';

export default function WalletSkeleton() {
  return (
    <SectionBox title="کیف پول" titleIcon={WalletIconV2} variant="profile">
      <div className="mx-auto mt-6 flex w-auto max-w-[496px] min-w-[260px] flex-col items-center sm:mt-10">
        {/* Cart */}
        <div className="relative w-full sm:w-[468px]">
          <CustomSkeleton className="h-[156px] w-full rounded-[12px]" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[13px]">
            <CustomSkeleton className="h-[20px] w-[140px]" />
            <CustomSkeleton className="h-[24px] w-[120px]" />
          </div>
        </div>

        {/* Default amounts */}
        <div className="flex-center mt-4 w-full gap-1 sm:mt-[27px] sm:gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <CustomSkeleton
              key={i}
              className="h-[40px] w-[calc(100%/3)] rounded-[8px]"
            />
          ))}
        </div>

        {/* Input */}
        <div className="relative mt-[12px] h-[48px] w-full">
          <CustomSkeleton className="h-[48px] w-full rounded-[8px]" />
        </div>

        {/* Button */}
        <CustomSkeleton className="mt-[12px] h-[48px] w-full rounded-[8px]" />
      </div>
    </SectionBox>
  );
}
