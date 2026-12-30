'use client';

import { cn } from '@/lib/utils';
import CustomSkeleton from '../../CustomSkeleton';

function AccommodationCardSkeleton({ className }) {
  return (
    <div
      className={cn(
        'flex h-auto w-full flex-col gap-[10px] rounded-[16px] bg-white p-[10px] shadow-[0_4px_18px_-8px_rgba(0,0,0,0.14)] md:bg-[#F9FBFC] md:p-[12px] md:shadow-[0px_4px_24px_-4px_rgba(0,0,0,0.16)] lg:h-[391px]',
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[14px] md:h-[164px] md:rounded-[16px]">
        <CustomSkeleton className="h-full w-full rounded-[inherit]" />
      </div>

      <div className="flex w-full flex-col items-start gap-[8px]">
        <CustomSkeleton className="h-[14px] w-[90%] rounded-sm" />

        <div className="flex w-full items-center justify-between gap-[8px]">
          <div className="flex items-center gap-[6px]">
            <CustomSkeleton className="h-[32px] w-[32px] rounded-full md:h-[35px] md:w-[35px]" />
            <CustomSkeleton className="h-[12px] w-[80px] rounded-sm" />
          </div>
          <CustomSkeleton className="h-[28px] w-[86px] rounded-full md:h-[30px] md:w-[100px]" />
        </div>

        <div className="flex w-full justify-between gap-[8px]">
          <CustomSkeleton className="h-[12px] w-[120px] rounded-sm" />
          <CustomSkeleton className="h-[12px] w-[60px] rounded-sm" />
        </div>

        <CustomSkeleton className="h-[12px] w-[90%] rounded-sm" />

        <div className="bg-back-200 mt-[4px] flex h-[40px] w-full items-center justify-between gap-[8px] rounded-[14px] p-[4px_6px] md:mt-[14px] md:rounded-[16px]">
          <div className="flex flex-1 flex-col justify-center gap-[4px] pe-[4px]">
            <CustomSkeleton className="h-[12px] w-[120px] rounded-sm" />
          </div>
          <CustomSkeleton className="size-[28px] min-h-[28px] min-w-[28px] shrink-0 rounded-full md:size-[24px] md:min-h-[24px] md:min-w-[24px]" />
        </div>
      </div>
    </div>
  );
}

export default AccommodationCardSkeleton;
