import { SectionBox } from '@/components/ui/box';
import { ReservationIcon } from '@/icons';
import CustomSkeleton from '../../CustomSkeleton';

function ProfileUserReservationsSkeleton() {
  return (
    <SectionBox title="مدیریت رزروها" titleIcon={ReservationIcon} variant="profile">
      <div className="mt-[16px] lg:mt-[24px]">
        {/* Tabs Skeleton */}
        <div className="flex h-[48px] w-full items-center justify-center gap-2 sm:h-[64px] sm:gap-3 lg:h-[72px] lg:justify-start lg:border lg:border-[#D3DBE0] lg:px-[15px] xl:h-[80px] xl:gap-4 xl:px-[30px]">
          <CustomSkeleton className="h-[36px] w-full max-w-[120px] rounded-[8px] sm:h-[44px] sm:max-w-[160px]" />
          <CustomSkeleton className="h-[36px] w-full max-w-[140px] rounded-[8px] sm:h-[44px] sm:max-w-[180px]" />
        </div>

        {/* Reservation list skeleton */}
        <section className="mt-[16px] flex flex-col gap-[16px] lg:mt-[24px]">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="flex items-center rounded-[12px] border bg-white p-4 shadow-[0px_4px_4px_0px_rgb(0,0,0,0.10)] lg:grid lg:grid-cols-[1.1fr_0.8fr_1.1fr] lg:gap-0 lg:border-none lg:shadow-none xl:grid-cols-[1.4fr_1fr_1fr]"
            >
              {/* Image + Name */}
              <div className="ml-[6px] flex items-center gap-[16px] sm:ml-[16px] lg:ml-0 xl:gap-[32px]">
                <CustomSkeleton className="h-[80px] w-[80px] rounded-[8px] sm:h-[80px] sm:w-[80px]" />
                <CustomSkeleton className="hidden h-5 w-[120px] sm:w-[200px] md:w-[180px] lg:block lg:w-[160px] xl:w-[200px]" />
              </div>

              {/* Price Section */}
              <div className="ml-auto flex flex-col items-start gap-[10px] lg:w-full lg:flex-row lg:items-center lg:justify-center">
                <CustomSkeleton className="block h-4 w-[120px] lg:hidden" />
                <div className="flex-center gap-[4px] lg:gap-[24px]">
                  <CustomSkeleton className="h-4 w-20" />
                  <CustomSkeleton className="h-4 w-12" />
                </div>
              </div>

              {/* Status + Actions */}
              <div className="flex flex-col items-end gap-[14px] lg:flex-row lg:items-center xl:gap-[24px]">
                <CustomSkeleton className="h-5 w-[80px] rounded-full sm:w-[88px] lg:h-6 xl:w-[96px]" />
                <CustomSkeleton className="hidden h-5 w-[80px] sm:block lg:h-6 lg:w-24" />
                <CustomSkeleton className="h-5 w-[60px] sm:hidden" />
              </div>
            </div>
          ))}
        </section>
      </div>
    </SectionBox>
  );
}

export default ProfileUserReservationsSkeleton;
