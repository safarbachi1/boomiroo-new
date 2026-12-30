'use client';

import CustomSkeleton from '@/components/ui/loading/CustomSkeleton';

export default function Loading() {
  return (
    <section className="w-full py-[24px] lg:py-[34px]">
      <div className="flex-start border-txt-200 w-full border-b px-[16px] pb-[16px] lg:px-[32px] lg:pb-[24px]">
        <CustomSkeleton className="h-[24px] w-[220px] rounded-[8px]" />
      </div>

      <div className="grid w-full grid-cols-1 items-start justify-center gap-[24px] px-[16px] pt-[24px] lg:grid-cols-3 lg:px-[32px]">
        <div className="col-span-2 grid grid-cols-1 items-start justify-start gap-[24px] lg:gap-[32px]">
          <div className="grid w-full grid-cols-1 gap-[16px]">
            <CustomSkeleton className="h-[18px] w-[200px] rounded-[8px]" />
            <CustomSkeleton className="h-[133px] w-full rounded-[8px]" />
          </div>

          <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
            <div className="grid w-full grid-cols-1 gap-[11px]">
              <CustomSkeleton className="h-[18px] w-[160px] rounded-[8px]" />
              <CustomSkeleton className="h-[48px] w-full rounded-[8px]" />
            </div>
            <div className="grid w-full grid-cols-1 gap-[11px]">
              <CustomSkeleton className="h-[18px] w-[160px] rounded-[8px]" />
              <CustomSkeleton className="h-[48px] w-full rounded-[8px]" />
            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
            <div className="grid w-full grid-cols-1 gap-[11px]">
              <CustomSkeleton className="h-[18px] w-[160px] rounded-[8px]" />
              <CustomSkeleton className="h-[48px] w-full rounded-[8px]" />
            </div>
            <div className="grid w-full grid-cols-1 gap-[11px]">
              <CustomSkeleton className="h-[18px] w-[160px] rounded-[8px]" />
              <CustomSkeleton className="h-[48px] w-full rounded-[8px]" />
            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
            <div className="grid w-full grid-cols-1 gap-[11px]">
              <CustomSkeleton className="h-[18px] w-[160px] rounded-[8px]" />
              <CustomSkeleton className="h-[48px] w-full rounded-[8px]" />
            </div>
            <div className="grid w-full grid-cols-1 gap-[11px]">
              <CustomSkeleton className="h-[18px] w-[160px] rounded-[8px]" />
              <CustomSkeleton className="h-[48px] w-full rounded-[8px]" />
            </div>
          </div>

          <div className="flex w-full items-center justify-end gap-[16px]">
            <CustomSkeleton className="h-[48px] w-[162px] rounded-[8px]" />
            <CustomSkeleton className="h-[48px] w-[162px] rounded-[8px]" />
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="flex w-full flex-col gap-[16px] rounded-[12px] bg-white p-[16px]">
            <CustomSkeleton className="h-[180px] w-[300px] rounded-[12px]" />
            <div className="flex flex-col gap-[8px]">
              <CustomSkeleton className="h-[14px] w-[280px] rounded-[8px]" />
              <CustomSkeleton className="h-[14px] w-[260px] rounded-[8px]" />
              <CustomSkeleton className="h-[14px] w-[240px] rounded-[8px]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


