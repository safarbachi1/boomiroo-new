'use client';

import {
  TourCardSkeleton,
  TourCategoriesCardSkeleton,
  TourBannerSkeleton,
  PopularToursCardSkeleton,
} from '..';
import { CustomAccordion } from '@/components/ui/accordion';
import CustomSkeleton from '../../CustomSkeleton';
import { Container } from '@/components/layout/container';

function ToursLandingSkeleton() {
  return (
    <section className="mx-auto h-full w-full flex-col">
      {/* Hero Section Skeleton - Using TourBannerSkeleton like the actual component */}
      <TourBannerSkeleton className="rounded-none" />

      {/* Search Form Skeleton - Matching LandingTourHero structure */}
      <div className="flex-center relative z-[2] mt-[-120px] w-full flex-col gap-[14px] px-3 md:mt-[-110px] md:p-0">
        <div className="w-fit rounded-4xl bg-white px-6 py-3 lg:px-4 lg:py-[10px]">
          <div className="flex h-auto w-full justify-center gap-3 border-0 bg-transparent p-0 shadow-none lg:gap-4">
            <div className="flex cursor-pointer items-center gap-1 rounded-none border-0 bg-transparent p-0 shadow-none">
              <CustomSkeleton className="h-8 w-[100px] rounded-md" />
              <CustomSkeleton className="h-6 w-6 rounded-full" />
            </div>
            <div className="flex cursor-pointer items-center gap-1 rounded-none border-0 bg-transparent p-0 shadow-none">
              <CustomSkeleton className="h-8 w-[100px] rounded-md" />
              <CustomSkeleton className="h-6 w-6 rounded-full" />
            </div>
          </div>
        </div>

        <div className="w-full space-y-2 rounded-4xl bg-white px-3 py-4 shadow md:flex md:w-fit md:items-center md:gap-4 md:space-y-0 md:px-[38px] md:py-[18px] lg:flex-row">
          <div className="w-full">
            <CustomSkeleton className="h-[32px] rounded-4xl md:w-[249px] lg:h-[40px]" />
          </div>
          <div className="w-full">
            <CustomSkeleton className="h-[32px] rounded-4xl md:w-[249px] lg:h-[40px]" />
          </div>
          <div className="flex-center w-full">
            <CustomSkeleton className="h-[32px] w-full rounded-[32px] md:w-[98px] lg:h-[40px] lg:w-[156px]" />
          </div>
        </div>
      </div>
      <Container>
        {/* Popular Tours Section Skeleton - Matching PopularTours component */}
        <section className="w-full pt-[68px]">
          <div className="flex-between pb-[22px]">
            <CustomSkeleton className="h-8 w-[200px] rounded-md" />
            <div className="embla-arrow-buttons-v1 lg:hidden">
              <div className="embla__buttons">
                <CustomSkeleton className="h-8 w-8 rounded-full" />
                <CustomSkeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
            <div className="embla-arrow-buttons-v1 hidden lg:block">
              <div className="embla__buttons">
                <CustomSkeleton className="h-8 w-8 rounded-full" />
                <CustomSkeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
          </div>

          {/* Mobile carousel */}
          <div className="popular-tours-slider lg:hidden">
            <div className="embla" dir="rtl">
              <div className="embla__viewport">
                <div className="embla__container h-[391px]">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div className="embla__slide" key={`tour-mobile-${i}`}>
                      <div className="h-[380px] w-[280px]">
                        <PopularToursCardSkeleton />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Desktop carousel with 3 columns grid layout */}
          <div className="popular-tours-slider hidden lg:block">
            <div className="embla" dir="rtl">
              <div className="embla__viewport">
                <div className="embla__container">
                  <div className="embla__slide">
                    <div
                      className="relative grid h-full grid-cols-3 grid-rows-2 gap-[15px]"
                      style={{ gridAutoRows: '220px' }}
                    >
                      <div className="col-span-1 row-span-2">
                        <PopularToursCardSkeleton />
                      </div>
                      <div className="col-span-1 row-span-2">
                        <PopularToursCardSkeleton />
                      </div>
                      <div className="col-span-1 row-span-1">
                        <PopularToursCardSkeleton />
                      </div>
                      <div className="col-span-1 row-span-1">
                        <PopularToursCardSkeleton />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Special Offers Section Skeleton - Matching SpecialOffers component */}
        <section className="w-full pt-6">
          <div className="flex-between pb-[22px]">
            <div className="flex-center gap-4">
              <CustomSkeleton className="h-6 w-6 rounded-full" />
              <CustomSkeleton className="h-8 w-[150px] rounded-md" />
            </div>
            <div className="embla-arrow-buttons-v1">
              <div className="embla__buttons">
                <CustomSkeleton className="h-8 w-8 rounded-full" />
                <CustomSkeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
          </div>

          {/* Desktop view */}
          <div className="hidden gap-6 md:flex">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex-1">
                <TourCardSkeleton />
              </div>
            ))}
          </div>

          {/* Mobile view */}
          <div className="md:hidden">
            <div className="flex gap-4 overflow-x-auto pb-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="min-w-[280px]">
                  <TourCardSkeleton />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tour Categories Section Skeleton - Matching TourCategories component */}
        <section className="w-full pt-6">
          <div className="flex-between pb-[22px]">
            <CustomSkeleton className="h-8 w-[200px] rounded-md" />
          </div>

          {/* Desktop view */}
          <div className="hidden gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <TourCategoriesCardSkeleton key={i} />
            ))}
          </div>

          {/* Mobile view */}
          <div className="md:hidden">
            <div className="flex gap-4 overflow-x-auto pb-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="min-w-[280px]">
                  <TourCategoriesCardSkeleton />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section Skeleton */}
        <section className="bg-back-200 mt-[20px] w-full px-[20px] pt-6 pb-16">
          <div className="flex-between pb-[22px]">
            <CustomSkeleton className="h-8 w-[100px] rounded-md" />
          </div>
          <div className="grid w-full grid-cols-1 gap-[30px] sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <CustomAccordion
                key={i}
                title={<CustomSkeleton className="h-6 w-[70%] rounded-md" />}
              >
                <CustomSkeleton className="mt-4 h-20 w-full rounded-md" />
              </CustomAccordion>
            ))}
          </div>
        </section>
      </Container>
    </section>
  );
}

export default ToursLandingSkeleton;
