'use client';

import CustomSkeleton from '../../CustomSkeleton';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { SectionBox } from '@/components/ui/box';
import { CardIconV2 } from '@/icons';

export default function TransactionsSkeleton() {
  const isLargeScreen = useMediaQuery('only screen and (min-width: 1024px)');

  return (
    <SectionBox title="تراکنش ها" titleIcon={CardIconV2} variant="profile">
      <div className="mt-[8px] lg:mt-[24px]">
        {/* Tabs Skeleton (static only) */}
        <div className="flex h-[48px] w-full items-center gap-2 rounded-[12px] sm:h-[80px] sm:gap-4 lg:justify-start lg:border lg:border-[#D3DBE0] lg:px-[15px] xl:px-[30px]">
          <div className="flex-center w-full flex-initial rounded-[8px] sm:h-[48px] lg:w-auto lg:px-[16px]">
            <CustomSkeleton className="h-[16px] w-[100px] sm:h-[20px]" />
          </div>
          <div className="flex-center w-full flex-initial rounded-[8px] sm:h-[48px] lg:w-auto lg:px-[16px]">
            <CustomSkeleton className="h-[16px] w-[100px] sm:h-[20px]" />
          </div>
        </div>

        {/* Wallet Skeleton */}
        <div className="flex flex-col gap-[24px]">
          {isLargeScreen ? (
            <div className="mt-[24px] px-[16px] xl:px-[35px]">
              {/* Table head */}
              <div className="grid grid-cols-[1fr_0.9fr_1.1fr_1fr] px-6 font-[600]">
                {Array.from({ length: 4 }).map((_, i) => (
                  <CustomSkeleton key={i} className="h-[20px] w-[80px]" />
                ))}
              </div>
              {/* Accordion rows */}
              <div className="my-[40px] flex flex-col gap-[16px]">
                {Array.from({ length: 4 }).map((_, i) => (
                  <CustomSkeleton key={i} className="h-[64px] w-full rounded-[8px]" />
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-[12px] border border-[#E0E6F2] bg-white p-[16px]">
              <div className="overflow-hidden rounded-[8px] border border-[#E0E6F2]">
                <table className="w-full">
                  <thead>
                    <tr className="bg-back-50 flex">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <th key={i} className="flex-center w-[calc(100%/4)] py-3">
                          <CustomSkeleton className="h-[16px] w-[60px]" />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i} className="flex">
                        {Array.from({ length: 4 }).map((__, j) => (
                          <td
                            key={j}
                            className="flex-center w-[calc(100%/4)] border border-[#E9EFF4] py-3"
                          >
                            <CustomSkeleton className="h-[16px] w-[50px]" />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </SectionBox>
  );
}
