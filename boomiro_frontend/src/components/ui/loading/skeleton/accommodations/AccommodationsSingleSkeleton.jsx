import { CustomSkeleton } from '../..';

function AccommodationsSingleSkeleton() {
  return (
    <section className="flex-center mx-auto w-full pb-[20px]">
      <div className="wrapper flex w-full flex-col justify-center px-[20px] md:mt-[10px]">
        {/* Title & Description (Desktop) */}
        <div className="hidden w-full flex-col justify-center text-nowrap md:flex">
          <CustomSkeleton className="mb-4 h-7 w-1/2 self-end" />
          <div className="flex w-full items-center justify-between">
            <div className="flex gap-[26px]">
              <div className="flex items-center gap-[4px]">
                <CustomSkeleton className="h-5 w-5 rounded-full" />
                <CustomSkeleton className="h-4 w-32" />
              </div>
              <div className="flex items-center gap-[6px]">
                <CustomSkeleton className="h-5 w-5 rounded-full" />
                <CustomSkeleton className="h-4 w-8" />
                <CustomSkeleton className="h-4 w-24" />
              </div>
            </div>
            <div className="flex items-center gap-[12px]">
              <CustomSkeleton className="h-9 w-9 rounded-full" />
              <CustomSkeleton className="h-9 w-24 rounded-md" />
            </div>
          </div>
        </div>

        {/* Gallery CustomSkeleton */}
        {/* Desktop */}
        <div className="mt-[15px] hidden h-[350px] w-full flex-row items-center justify-center gap-[5px] md:flex">
          {/* تصویر بزرگ */}
          <div className="h-full max-w-[50%] flex-1 overflow-hidden rounded-lg">
            <CustomSkeleton className="h-full w-full rounded-lg" />
          </div>

          {/* تصاویر کوچک */}
          <div className="grid grid-cols-2 gap-[5px]">
            {[...Array(4)].map((_, index) => (
              <CustomSkeleton
                key={index}
                className="relative h-[175px] w-[200px] rounded-lg lg:w-[240px] xl:w-[297px]"
              />
            ))}
          </div>
        </div>

        {/* Mobile */}
        <div className="relative mt-[20px] flex h-full w-full items-center justify-center overflow-hidden rounded-[12px] md:hidden">
          <div className="relative h-[240px] w-full">
            <CustomSkeleton className="h-full w-full rounded-[12px]" />
          </div>

          {/* دایره‌های پایین */}
          <div className="flex-center absolute right-[50%] bottom-2 left-[50%] gap-[5px]">
            {[...Array(4)].map((_, index) => (
              <CustomSkeleton key={index} className="h-2 w-2 rounded-full" />
            ))}
          </div>
        </div>

        {/* Title & Description (Mobile) */}
        <div className="mt-[24px] flex w-full flex-col justify-start text-nowrap md:hidden">
          <CustomSkeleton className="mb-4 h-7 w-1/2" />
          <div className="flex flex-col gap-[10px]">
            <div className="flex gap-[26px]">
              <div className="flex items-center gap-[4px]">
                <CustomSkeleton className="h-5 w-5 rounded-full" />
                <CustomSkeleton className="h-4 w-32" />
              </div>
              <div className="flex items-center gap-[6px]">
                <CustomSkeleton className="h-5 w-5 rounded-full" />
                <CustomSkeleton className="h-4 w-8" />
                <CustomSkeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
        </div>

        {/* Section Buttons */}
        <div className="no-scrollbar mt-6 flex gap-3 overflow-x-auto">
          {Array.from({ length: 6 }).map((_, i) => (
            <CustomSkeleton key={i} className="h-9 w-24 rounded-full" />
          ))}
        </div>

        {/* Main Content */}
        <div className="mt-[10px] flex h-full w-full items-start justify-center gap-[24px]">
          <div className="flex w-full flex-col gap-6 md:w-[65%]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <CustomSkeleton className="h-6 w-1/3" />
                <CustomSkeleton className="h-20 w-full rounded-lg" />
              </div>
            ))}
          </div>

          {/* Reservation Box CustomSkeleton */}
          <div className="hidden w-[35%] md:block">
            <div className="sticky top-18">
              <CustomSkeleton className="h-[300px] w-full rounded-xl" />
            </div>
          </div>
        </div>

        {/* More accommodations slider */}
        <div className="mt-8">
          <CustomSkeleton className="mb-3 h-6 w-32" />
          <div className="no-scrollbar flex gap-4 overflow-x-auto">
            {Array.from({ length: 4 }).map((_, i) => (
              <CustomSkeleton key={i} className="h-40 w-72 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AccommodationsSingleSkeleton;
