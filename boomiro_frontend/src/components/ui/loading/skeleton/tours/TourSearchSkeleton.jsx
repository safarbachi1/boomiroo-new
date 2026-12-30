import CustomSkeleton from '../../CustomSkeleton';
import TourBannerSkeleton from '../banner/TourBannerSkeleton';

function TourSearchSkeleton() {
  return (
    <section className="mx-auto h-full w-full flex-col">
      <TourBannerSkeleton />
      {/* Search Form Skeleton - Matching LandingTourHero structure */}
      <div className="flex-center relative z-[2] mt-[-120px] w-full flex-col gap-[14px] px-3 md:mt-[-110px] md:p-0">
        <div className="mt-[60px] w-full space-y-2 rounded-4xl bg-white px-3 py-4 shadow md:flex md:w-fit md:items-center md:gap-4 md:space-y-0 md:px-[38px] md:py-[18px] lg:flex-row">
          {/* Only 1 skeleton visible on small screens */}
          <div className="block w-full md:hidden">
            <CustomSkeleton className="h-[32px] w-full rounded-4xl lg:h-[40px]" />
          </div>

          {/* 7 skeletons visible on md and above */}
          {Array.from({ length: 7 }).map((skelet, index) => (
            <div className="hidden w-full md:block" key={index}>
              <CustomSkeleton className="h-[32px] rounded-4xl md:w-[120px] lg:h-[40px]" />
            </div>
          ))}
        </div>
      </div>
      <section className="w-full px-4 pt-[33px] lg:px-0">
        {/* Header */}
        <section className="mb-[30px] flex w-full items-center justify-end">
          <CustomSkeleton className="h-[24px] w-[200px] rounded-md lg:h-[32px] lg:w-[300px]" />
        </section>

        {/* Tours Grid Skeleton */}
        <section className="mb-[30px] grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, index) => (
            <CustomSkeleton
              key={index}
              className="h-[300px] w-full rounded-[8px] sm:h-[350px] lg:h-[400px]"
            />
          ))}
        </section>

        {/* Pagination Skeleton */}
        <section className="mt-[20px] flex justify-center gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <CustomSkeleton
              key={index}
              className="h-[36px] w-[36px] rounded-full lg:h-[40px] lg:w-[40px]"
            />
          ))}
        </section>
      </section>
    </section>
  );
}

export default TourSearchSkeleton;
