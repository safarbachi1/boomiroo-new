'use client';

import CustomSkeleton from '../../CustomSkeleton';

export default function ProfileUserResponsiveFavoriteCard() {
  return (
    <div className="group flex w-full cursor-pointer flex-col gap-[12px] rounded-[16px] bg-[#F9FBFC] p-[8px] shadow-[0px_4px_24px_-4px_rgba(0,0,0,0.16)] select-none">
      <div className="flex w-full gap-[8px]">
        {/* Image */}
        <div className="flex-center relative h-full max-h-[120px] w-[98px] min-w-[98px] overflow-hidden rounded-[16px]">
          <CustomSkeleton className="h-[120px] w-[98px] rounded-[16px]" />
        </div>

        {/* Details */}
        <div className="flex w-full flex-col items-start gap-[8px] pt-[6px]">
          <CustomSkeleton className="h-[16px] w-[120px]" />
          <CustomSkeleton className="h-[16px] w-[100px]" />

          {/* Info box */}
          <div className="bg-back-50 flex w-full flex-col gap-[8px] pt-[8px]">
            <div className="flex-between w-full gap-[4px]">
              <CustomSkeleton className="h-[14px] w-[120px]" />
              <CustomSkeleton className="h-[14px] w-[60px]" />
            </div>
            <CustomSkeleton className="h-[14px] w-[150px]" />
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex-start flex-wrap gap-[8px]">
        <CustomSkeleton className="h-[16px] w-[100px] rounded-[8px]" />
        <CustomSkeleton className="h-[16px] w-[100px] rounded-[8px]" />
      </div>
    </div>
  );
}
