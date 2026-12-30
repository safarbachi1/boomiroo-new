import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostReservationsSkeleton() {
  return (
    <div className="bg-back-100 mt-4 w-full border border-[#E0E6F2] p-4 md:border-0 lg:p-[16px]">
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

      {/* Reservation list skeleton */}
      <div className="flex flex-col gap-[16px]">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-back-100 flex flex-col gap-[12px] rounded-[8px] border border-[#E0E6F2] p-[16px] md:rounded-none md:border-x-0 md:border-t-0 md:border-b md:flex-row md:items-center"
          >
            {/* Image + Name */}
            <div className="flex items-center gap-[16px]">
              <CustomSkeleton className="h-[60px] w-[60px] rounded-[8px] md:h-[80px] md:w-[80px]" />
              <div className="flex flex-col gap-2">
                <CustomSkeleton className="h-[16px] w-[120px] md:h-[20px] md:w-[160px]" />
                <CustomSkeleton className="h-[14px] w-[80px] md:h-[16px] md:w-[100px]" />
              </div>
            </div>

            {/* Price + Status + Actions */}
            <div className="flex items-center justify-between md:ml-auto md:gap-6">
              <div className="flex flex-col gap-1">
                <CustomSkeleton className="h-[14px] w-[60px]" />
                <CustomSkeleton className="h-[16px] w-[80px]" />
              </div>
              
              <div className="flex items-center gap-2">
                <CustomSkeleton className="h-[24px] w-[60px] rounded-full" />
                <CustomSkeleton className="h-[24px] w-[24px] rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProfileHostReservationsSkeleton;
