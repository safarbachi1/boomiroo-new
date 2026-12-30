'use client';

import { SectionBox } from '@/components/ui/box';
import { ReceiptIcon } from '@/icons';
import CustomSkeleton from '../../CustomSkeleton';
import { useMediaQuery } from '@/hooks/useMediaQuery';

function ProfileUserInstallmentsSkeleton() {
  const isDesktopScreen = useMediaQuery('only screen and (min-width: 1024px)');

  return (
    <SectionBox title="اقساط" titleIcon={ReceiptIcon} variant="profile">
      <div className="mt-4 px-1 lg:px-[20px]">
        {/* Tabs (Desktop) */}
        <div className="hidden w-full items-center justify-start gap-4 rounded-[12px] bg-transparent md:flex">
          {Array.from({ length: 3 }).map((_, i) => (
            <CustomSkeleton key={i} className="h-[36px] w-[120px] rounded-[8px]" />
          ))}
        </div>

        {/* Tabs (Mobile Select) */}
        <div className="mt-[12px] flex w-full justify-start md:hidden">
          <CustomSkeleton className="h-[36px] w-[50%] rounded-[8px]" />
        </div>

        {/* Header Row */}
        <div className="mt-[16px] grid grid-cols-4 justify-center rounded-[8px] border border-[#F5F8FC] py-[16px] lg:grid-cols-6 lg:rounded-none lg:border-b lg:border-[#D3DBE0]">
          {Array.from({ length: isDesktopScreen ? 6 : 4 }).map((_, i) => (
            <CustomSkeleton key={i} className="mx-auto h-[16px] w-[60px] rounded" />
          ))}
        </div>

        {/* Installments List */}
        <div className="mt-[16px] flex flex-col gap-[16px]">
          {Array.from({ length: isDesktopScreen ? 6 : 4 }).map((_, i) => (
            <div
              key={i}
              className="grid w-full grid-cols-4 items-center rounded-[8px] border border-[#D3DBE0] bg-white py-[16px]"
            >
              {/* installment number */}
              <CustomSkeleton className="mx-auto h-[16px] w-[80px] rounded" />
              {/* days left */}
              <CustomSkeleton className="mx-auto h-[16px] w-[60px] rounded" />
              {/* status pill */}
              <CustomSkeleton className="mx-auto h-[35px] w-[85px] rounded-[8px]" />
              {/* drawer trigger button */}
              <CustomSkeleton className="mx-auto h-[20px] w-[50px] rounded" />
            </div>
          ))}
        </div>
      </div>
    </SectionBox>
  );
}

export default ProfileUserInstallmentsSkeleton;
