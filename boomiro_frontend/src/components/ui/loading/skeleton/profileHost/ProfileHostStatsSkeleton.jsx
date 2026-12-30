import CustomSkeleton from '../../CustomSkeleton';

export default function ProfileHostStatsSkeleton() {
  return (
    <div className="w-full" dir="rtl">
      {/* Main Tabs */}
      <div className="custom-scrollbar flex w-full items-center justify-start gap-[16px] overflow-auto pb-[20px] lg:grid lg:grid-cols-5 lg:justify-center lg:pb-0">
        {Array.from({ length: 5 }).map((_, i) => (
          <CustomSkeleton key={i} className="h-[40px] w-[120px] rounded-[8px] lg:h-[32px]" />
        ))}
      </div>

      {/* Inner content box */}
      <div className="mt-[25px] flex w-full flex-col gap-[20px] rounded-[8px] bg-white px-[24px] py-[14px]">
        {/* Nested tabs */}
        <div className="flex-start w-full gap-[16px]">
          <CustomSkeleton className="h-[32px] w-[20%] rounded-[8px]" />
          <CustomSkeleton className="h-[32px] w-[20%] rounded-[8px]" />
        </div>

        {/* Parameters + Chart */}
        <div className="flex w-full flex-col-reverse items-center justify-center md:flex-row md:items-start lg:justify-between">
          <div className="mt-10 grid w-full grid-cols-1 gap-[20px] lg:w-auto lg:grid-cols-2 lg:gap-[46px]">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-[8px]">
                <CustomSkeleton className="h-[22px] w-[25px] rounded-[4px]" />
                <CustomSkeleton className="h-[16px] w-[80px]" />
              </div>
            ))}
          </div>
          <CustomSkeleton className="h-[140px] w-[140px] rounded-full" />
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-1 gap-[12px] rounded-[8px] bg-white px-[24px] py-[14px] md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-start gap-2">
            <CustomSkeleton className="h-[20px] w-[20px] rounded-[4px]" />
            <CustomSkeleton className="h-[16px] w-[140px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
