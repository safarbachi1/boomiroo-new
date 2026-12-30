'use client';

import { SectionBox } from '@/components/ui/box';
import { CommentsIconV2 } from '@/icons';
import CustomSkeleton from '../../CustomSkeleton';

export default function ProfileCommentsSkeleton() {
  return (
    <SectionBox title="نظرات" titleIcon={CommentsIconV2} variant="profile">
      <div className="mt-4 border border-[#E0E6F2] bg-white p-4 md:border-0 md:py-0 lg:px-[20px]">
        {/* Tabs skeleton for desktop */}
        <div className="mb-4 hidden w-full gap-2 md:flex md:gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <CustomSkeleton
              key={i}
              className="h-[36px] w-[100px] rounded-[8px] md:h-[40px] md:w-[120px]"
            />
          ))}
        </div>

        {/* Tab list for mobile */}
        <CustomSkeleton className="roouded-[8px] mb-[16px] block h-[32px] w-[40%] md:hidden" />

        {/* Comments list skeleton */}
        <div className="flex flex-col gap-[16px]">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-[12px] rounded-[8px] border border-[#E0E6F2] bg-white p-[16px] md:rounded-none md:border-x-0 md:border-t-0 md:border-b"
            >
              {/* Tour name */}
              <CustomSkeleton className="h-[16px] w-[120px] md:h-[20px]" />

              {/* Comment message for desktop */}
              <CustomSkeleton className="hidden h-[16px] w-[40%] rounded-[8px] md:block" />

              {/* Actions + status row */}
              <div className="flex-between mt-2">
                <div className="flex items-center gap-2">
                  <CustomSkeleton className="h-[16px] w-[16px] rounded-full" />
                  <CustomSkeleton className="h-[14px] w-[80px]" />
                </div>
                <CustomSkeleton className="h-[14px] w-[100px]" />
              </div>

              {/* Comment message for mobile */}
              <CustomSkeleton className="block h-[16px] w-full rounded-[8px] md:hidden" />
            </div>
          ))}
        </div>
      </div>
    </SectionBox>
  );
}
