import CustomSkeleton from '../../CustomSkeleton';
import { AccommodationCardSkeleton, TourCardSkeleton } from '..';

function HomeSkeleton() {
  return (
    <div className="min-h-screen w-full bg-white">
      {/* Header / Hero Skeleton - Full viewport height */}
      <header className="fixed left-0 top-0 z-0 h-screen w-full">
        <CustomSkeleton className="h-full w-full rounded-none" />
        {/* Navbar overlay */}
        <nav className="absolute top-0 right-0 left-0 z-10 flex items-center justify-between px-[5%] py-[5px] lg:py-[40px]">
          <div className="flex items-center gap-4">
            <CustomSkeleton className="h-10 w-10 rounded-lg lg:h-12 lg:w-12" />
            <CustomSkeleton className="hidden h-5 w-20 rounded-md lg:block" />
            <CustomSkeleton className="hidden h-5 w-24 rounded-md lg:block" />
            <CustomSkeleton className="hidden h-5 w-20 rounded-md lg:block" />
          </div>
          <CustomSkeleton className="h-[49px] w-[49px] rounded-full lg:h-[64px] lg:w-[64px]" />
        </nav>
        {/* Hero content */}
        <div className="absolute inset-0 flex flex-col items-center justify-start pt-25 lg:pt-27">
          <CustomSkeleton className="h-8 w-48 rounded-md lg:h-12 lg:w-72" />
          <CustomSkeleton className="mt-5 h-4 w-32 rounded-md sm:mt-12 lg:mt-20 lg:h-6 lg:w-48" />
          <CustomSkeleton className="mt-8 h-12 w-[90%] max-w-[600px] rounded-xl lg:mt-12 lg:h-14" />
        </div>
      </header>

      {/* Main Content - Offset by hero height */}
      <main className="relative z-10 mt-[78vh] w-full rounded-t-[32px] bg-white lg:mt-[82vh]">
        <div className="wrapper mx-auto w-full max-w-[1200px] px-4 pt-[10px] lg:px-8 lg:pt-0">
          {/* Announcements Section - Horizontal bar with title block */}
          <section className="mb-[32px] mt-2 flex h-auto flex-col items-center gap-[14px] rounded-[8px] px-[10px] py-[18.5px] lg:mb-[32px] lg:mt-[5px] lg:h-[106px] lg:flex-row lg:items-center lg:justify-center lg:px-0 lg:shadow-[0_4px_50px_0_rgba(0,0,0,0.04)]">
            {/* Title block */}
            <div className="flex w-full items-center justify-between lg:w-auto lg:justify-start">
              <div className="flex items-center gap-2 lg:h-[70px] lg:w-[258px] lg:rounded-[8px] lg:bg-[#FFF8E1] lg:px-[16px] lg:py-[24px]">
                <CustomSkeleton className="hidden h-6 w-6 rounded lg:block" />
                <CustomSkeleton className="h-4 w-24 rounded-md lg:h-6 lg:w-32" />
              </div>
              <div className="flex gap-2 lg:hidden">
                <CustomSkeleton className="h-6 w-6 rounded-full" />
                <CustomSkeleton className="h-6 w-6 rounded-full" />
              </div>
            </div>
            {/* Carousel items */}
            <div className="flex w-full gap-3 overflow-hidden lg:w-auto">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-[60px] min-w-[240px] items-center gap-2 rounded-[8px] border border-[#FFF1BF] px-[20px] py-[8px] lg:h-[70px] lg:min-w-[280px]"
                >
                  <CustomSkeleton className="h-5 w-5 rounded" />
                  <CustomSkeleton className="h-4 w-40 rounded-md" />
                </div>
              ))}
            </div>
          </section>

          {/* Quick Access Section - Two column: map + search/destinations */}
          <section className="mb-[32px] lg:mb-[75px]">
            {/* Mobile title */}
            <div className="mb-4 px-[2rem] xl:hidden">
              <CustomSkeleton className="mb-2 h-5 w-32 rounded-md md:h-8 md:w-48" />
              <CustomSkeleton className="h-4 w-48 rounded-md md:h-5 md:w-64" />
            </div>
            <div className="flex w-full flex-col gap-6 xl:flex-row-reverse xl:flex-nowrap xl:items-start">
              {/* Map section - 40% */}
              <div className="w-full xl:w-[40%]">
                <CustomSkeleton className="h-[200px] w-full rounded-xl lg:h-[300px]" />
              </div>
              {/* Search + Cards section - 60% */}
              <div className="w-full lg:w-[60%]">
                {/* Desktop title */}
                <div className="mb-4 hidden xl:block">
                  <CustomSkeleton className="mb-2 h-8 w-48 rounded-md" />
                  <CustomSkeleton className="h-5 w-64 rounded-md" />
                </div>
                {/* Desktop search box */}
                <div className="mb-4 hidden h-[74px] w-full grid-cols-3 gap-2 rounded-[8px] border border-gray-200 bg-white p-[8px] lg:grid">
                  <CustomSkeleton className="h-[32px] w-full rounded-md" />
                  <CustomSkeleton className="h-[32px] w-full rounded-md" />
                  <CustomSkeleton className="h-[32px] w-full rounded-md" />
                  <CustomSkeleton className="col-span-3 h-[40px] max-w-[50px] rounded-[8px]" />
                </div>
                {/* Mobile search box */}
                <div className="mb-4 rounded-b-[12px] bg-gray-50 px-[24px] py-[16px] lg:hidden">
                  <CustomSkeleton className="mb-3 h-5 w-32 rounded-md" />
                  <div className="grid grid-cols-2 gap-3">
                    <CustomSkeleton className="h-10 w-full rounded-md" />
                    <CustomSkeleton className="h-10 w-full rounded-md" />
                    <CustomSkeleton className="col-span-2 h-10 w-full rounded-md" />
                    <CustomSkeleton className="col-span-2 h-10 max-w-[125px] rounded-[4px]" />
                  </div>
                </div>
                {/* Destination cards */}
                <div className="mb-3">
                  <CustomSkeleton className="mb-3 h-5 w-40 rounded-md" />
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex h-[70px] max-w-[392px] items-center gap-3 rounded-[8px] border border-gray-200 bg-white p-[7px]"
                      >
                        <CustomSkeleton className="h-[55px] w-[75px] rounded-[8px]" />
                        <div className="flex flex-1 flex-col gap-2">
                          <CustomSkeleton className="h-4 w-24 rounded-md" />
                          <CustomSkeleton className="h-3 w-16 rounded-md" />
                        </div>
                        <CustomSkeleton className="h-6 w-6 rounded-full" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Zones Section */}
          <section className="mb-8">
            <CustomSkeleton className="mb-4 h-6 w-28 rounded-md" />
            <div className="flex gap-3 overflow-hidden">
              {Array.from({ length: 6 }).map((_, i) => (
                <CustomSkeleton key={i} className="h-[100px] min-w-[120px] rounded-xl lg:h-[140px] lg:min-w-[160px]" />
              ))}
            </div>
          </section>

          {/* Home Banner - Teal background with info cards */}
          <section className="mb-8 mt-[43px] md:mt-[77px]">
            <div className="relative flex h-[368px] w-full items-center bg-[#117E7C] px-[16px] pb-[10px] sm:rounded-[32px] lg:h-full">
              <div className="relative grid h-full w-full grid-cols-1 place-items-center items-center justify-center">
                {/* Info cards grid */}
                <div className="grid w-full grid-cols-2 items-start justify-center gap-[7px] p-[4px_16px] lg:items-center">
                  <div className="z-3 flex flex-col gap-[7px] lg:gap-[64px]">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className={`flex h-[30px] items-center gap-[5px] rounded-[8px] border border-[#E0E6F2] bg-[rgba(16,116,114,0.70)] px-[16px] lg:h-[48px] lg:gap-[8px] lg:bg-white ${i === 1 ? '-mr-[40px] sm:-mr-[70px]' : ''}`}
                      >
                        <CustomSkeleton className="h-4 w-4 rounded bg-white/30 lg:bg-gray-200" />
                        <CustomSkeleton className="h-3 w-20 rounded bg-white/30 lg:h-4 lg:w-28 lg:bg-gray-200" />
                      </div>
                    ))}
                  </div>
                  <div className="z-3 flex flex-col gap-[7px] lg:gap-[64px]">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className={`flex h-[30px] items-center gap-[5px] rounded-[8px] border border-[#E0E6F2] bg-[rgba(16,116,114,0.70)] px-[16px] lg:h-[48px] lg:gap-[8px] lg:bg-white ${i === 1 ? '-ml-[40px] sm:-ml-[70px]' : ''}`}
                      >
                        <CustomSkeleton className="h-4 w-4 rounded bg-white/30 lg:bg-gray-200" />
                        <CustomSkeleton className="h-3 w-20 rounded bg-white/30 lg:h-4 lg:w-28 lg:bg-gray-200" />
                      </div>
                    ))}
                  </div>
                </div>
                {/* Center bag image - z-2, positioned in center */}
                <div className="absolute right-0 left-0 z-2 flex w-full flex-col items-center">
                  <div className="relative flex w-full items-center justify-center">
                    {/* Royal lines decoration - desktop only */}
                    <div className="absolute top-0 z-1 hidden w-[70%] items-center justify-center sm:w-[80%] lg:flex">
                      <CustomSkeleton className="h-8 w-8 rotate-180 rounded-full bg-white/20" />
                      <CustomSkeleton className="mx-1 h-[2px] flex-1 bg-white/30" />
                      <CustomSkeleton className="h-8 w-8 rounded-full bg-white/20" />
                    </div>
                    {/* Bag image desktop */}
                    <div className="-mt-[50px] z-2 hidden h-[310px] max-w-[203px] items-center justify-center md:h-[300px] md:max-w-[220px] lg:mt-0 lg:flex">
                      <CustomSkeleton className="h-full w-full rounded-xl" />
                    </div>
                    {/* Bag image mobile */}
                    <div className="-mt-[50px] z-2 flex h-[310px] w-full items-center justify-center lg:mt-0 lg:hidden">
                      <CustomSkeleton className="h-full w-full max-w-[273px] rounded-xl" />
                    </div>
                  </div>
                </div>
                {/* Bottom text */}
                <div className="z-2 flex h-full w-full items-end justify-center pb-2">
                  <CustomSkeleton className="h-5 w-48 rounded-md bg-white/20" />
                </div>
              </div>
            </div>
          </section>

          {/* Newest Tours Section - Horizontal carousel */}
          <section className="mb-8 px-[24px] lg:mb-0 lg:px-0">
            {/* Desktop title */}
            <div className="mb-4 hidden flex-col items-center gap-1 lg:flex">
              <CustomSkeleton className="h-8 w-48 rounded-md" />
              <CustomSkeleton className="h-[2px] w-full max-w-[200px] rounded" />
              <CustomSkeleton className="h-5 w-32 rounded-md" />
            </div>
            {/* Mobile title */}
            <div className="mb-4 grid grid-cols-2 gap-[10px] lg:hidden">
              <div>
                <CustomSkeleton className="mb-1 h-6 w-32 rounded-md" />
                <CustomSkeleton className="h-4 w-24 rounded-md" />
              </div>
              <div className="flex justify-end gap-2">
                <CustomSkeleton className="h-8 w-8 rounded-full" />
                <CustomSkeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
            {/* Tour cards carousel */}
            <div className="flex gap-6 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[289px] lg:min-w-[293px]">
                  <TourCardSkeleton />
                </div>
              ))}
            </div>
          </section>

          {/* North Accommodations Section - Horizontal carousel */}
          <section className="mb-8 mt-[32px] px-[24px] lg:px-0">
            {/* Title row */}
            <div className="mb-4 flex items-center justify-between gap-[10px]">
              <div className="flex w-[90%] items-center gap-[10px]">
                <CustomSkeleton className="h-6 w-40 rounded-md" />
                <CustomSkeleton className="hidden h-[2px] flex-1 rounded lg:block" />
              </div>
              <div className="flex gap-2">
                <CustomSkeleton className="h-8 w-8 rounded-full" />
                <CustomSkeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
            {/* Accommodation cards carousel */}
            <div className="flex gap-6 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[293px]">
                  <AccommodationCardSkeleton />
                </div>
              ))}
            </div>
          </section>

          {/* Statistics Section - Two column layout */}
          <section className="mb-8 mt-[16px] grid w-full grid-cols-1 items-center gap-[70px] px-[24px] lg:mt-12 lg:grid-cols-2 lg:px-0">
            {/* Stats cards - Left */}
            <div className="relative flex items-center justify-center">
              <div className="grid grid-cols-2 gap-[35px] pb-[10px]">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex h-[150px] w-[220px] flex-col items-center justify-center gap-2 rounded-[30px] border border-gray-200 bg-white shadow-[0_4px_20px_0_rgba(0,0,0,0.16)]"
                  >
                    <CustomSkeleton className="h-10 w-20 rounded-md" />
                    <CustomSkeleton className="h-5 w-24 rounded-md" />
                  </div>
                ))}
              </div>
              {/* Floating icon */}
              <div className="absolute left-1/2 top-1/2 h-[112px] w-[112px] -translate-x-1/2 -translate-y-1/2 rotate-[-7.214deg] rounded-full bg-gray-200 shadow-lg" />
            </div>
            {/* Image collage - Right */}
            <div className="grid h-full grid-cols-2 place-items-end gap-[10px]">
              <div className="flex flex-col gap-[10px]">
                <CustomSkeleton className="h-[134px] w-[155px] rounded-[30px]" />
                <CustomSkeleton className="h-11 w-11 rounded-full" />
              </div>
              <div className="flex flex-col gap-[10px]">
                <CustomSkeleton className="h-[83px] w-[118px] rounded-[19px]" />
                <CustomSkeleton className="h-[127px] w-[138px] rounded-[30px]" />
              </div>
            </div>
          </section>

          {/* Accommodation Offers Section - Textured background */}
          <section className="mt-[55px] flex w-full flex-col gap-[15px] rounded-[16px] bg-[#FFF8E1] px-[15px] py-8 lg:flex-row lg:items-center">
            {/* Title column - 20% */}
            <div className="flex w-full flex-col items-center gap-6 lg:w-[20%]">
              <CustomSkeleton className="h-8 w-40 rounded-md lg:max-w-[200px]" />
              <div className="hidden gap-2 lg:flex">
                <CustomSkeleton className="h-10 w-10 rounded-full" />
                <CustomSkeleton className="h-10 w-10 rounded-full" />
              </div>
            </div>
            {/* Tour cards carousel - 80% */}
            <div className="flex flex-1 gap-6 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[289px] lg:min-w-[293px]">
                  <TourCardSkeleton />
                </div>
              ))}
            </div>
          </section>

          {/* South Accommodations Section - Same as north */}
          <section className="mb-8 mt-[32px] px-[24px] lg:px-0">
            <div className="mb-4 flex items-center justify-between gap-[10px]">
              <div className="flex w-[90%] items-center gap-[10px]">
                <CustomSkeleton className="h-6 w-40 rounded-md" />
                <CustomSkeleton className="hidden h-[2px] flex-1 rounded lg:block" />
              </div>
              <div className="flex gap-2">
                <CustomSkeleton className="h-8 w-8 rounded-full" />
                <CustomSkeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
            <div className="flex gap-6 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[293px]">
                  <AccommodationCardSkeleton />
                </div>
              ))}
            </div>
          </section>

          {/* Quick Reserve Section - Textured background */}
          <section className="mt-[32px] flex w-full flex-col items-center rounded-[16px] bg-[#F5EDE8] px-[24px] py-[50px] lg:w-full">
            <CustomSkeleton className="mb-4 h-8 w-48 rounded-md" />
            <CustomSkeleton className="mb-8 h-5 w-64 rounded-md" />
            <div className="flex gap-6 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[293px]">
                  <AccommodationCardSkeleton />
                </div>
              ))}
            </div>
          </section>

          {/* Home Discounts Section - Similar to accommodation offers */}
          <section className="mt-[55px] flex w-full flex-col gap-[15px] rounded-[16px] bg-[#FFF8E1] px-[15px] py-8 lg:flex-row lg:items-center">
            <div className="flex w-full flex-col items-center gap-6 lg:w-[20%]">
              <CustomSkeleton className="h-8 w-40 rounded-md lg:max-w-[200px]" />
              <div className="hidden gap-2 lg:flex">
                <CustomSkeleton className="h-10 w-10 rounded-full" />
                <CustomSkeleton className="h-10 w-10 rounded-full" />
              </div>
            </div>
            <div className="flex flex-1 gap-6 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[293px]">
                  <AccommodationCardSkeleton />
                </div>
              ))}
            </div>
          </section>

          {/* Subscribers Comments Section */}
          <section className="mt-10 w-full px-[24px] lg:mt-5 lg:px-0">
            {/* Become a host banner */}
            <div className="mb-6 flex h-[75px] items-center justify-between rounded-[37.5px_8px_8px_8px] bg-gray-100 px-[16px] py-[14px]">
              <div className="flex items-center gap-[21px]">
                <CustomSkeleton className="h-10 w-10 rounded-full" />
                <CustomSkeleton className="h-5 w-48 rounded-md" />
              </div>
              <CustomSkeleton className="h-[48px] w-[120px] rounded-[80px_8px_8px_8px]" />
            </div>
            {/* Title with royal line */}
            <div className="mb-4 flex items-center gap-[6px]">
              <CustomSkeleton className="h-8 w-48 rounded-md" />
              <CustomSkeleton className="h-[2px] flex-1 rounded" />
            </div>
            {/* Comment cards carousel */}
            <div className="flex gap-[10px] overflow-hidden">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-[187px] min-w-[300px] flex-col gap-3 rounded-[12px] border border-gray-200 bg-white p-[20px] lg:min-w-[400px]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CustomSkeleton className="h-14 w-14 rounded-full" />
                      <CustomSkeleton className="h-5 w-24 rounded-md" />
                    </div>
                    <div className="flex items-center gap-2">
                      <CustomSkeleton className="h-4 w-20 rounded-md" />
                      <CustomSkeleton className="h-3 w-16 rounded-md" />
                    </div>
                  </div>
                  <CustomSkeleton className="h-4 w-full rounded-md" />
                  <CustomSkeleton className="h-4 w-3/4 rounded-md" />
                  <CustomSkeleton className="h-4 w-1/2 rounded-md" />
                </div>
              ))}
            </div>
            {/* Mobile nav buttons */}
            <div className="mt-4 flex justify-center gap-2 lg:hidden">
              <CustomSkeleton className="h-8 w-8 rounded-full" />
              <CustomSkeleton className="h-8 w-8 rounded-full" />
            </div>
          </section>

          {/* News Magazine Section - Blog cards carousel */}
          <section className="mb-8 mt-[32px] px-[24px] lg:px-0">
            {/* Title row */}
            <div className="mb-4 flex items-center justify-start gap-[10px]">
              <CustomSkeleton className="h-8 w-40 rounded-md" />
              <CustomSkeleton className="hidden h-[2px] flex-1 rounded lg:block" />
              <div className="hidden gap-2 lg:flex">
                <CustomSkeleton className="h-8 w-8 rounded-full" />
                <CustomSkeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>
            {/* Blog cards carousel */}
            <div className="flex gap-6 overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="min-w-[242px] lg:min-w-[293px]">
                  <div className="relative h-[295px] w-[242px] overflow-hidden rounded-[16px] lg:h-[320px] lg:w-[293px]">
                    <CustomSkeleton className="absolute inset-0 h-full w-full rounded-[16px]" />
                    <div className="absolute bottom-0 left-0 right-0 z-2 mt-[-47%] rounded-[16px] bg-white p-[10px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.16)] lg:h-[145px]">
                      <CustomSkeleton className="mb-2 h-5 w-3/4 rounded-md" />
                      <CustomSkeleton className="mb-1 h-4 w-full rounded-md" />
                      <CustomSkeleton className="mb-3 h-4 w-2/3 rounded-md" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CustomSkeleton className="h-[26px] w-[26px] rounded-full" />
                          <CustomSkeleton className="h-3 w-20 rounded-md" />
                        </div>
                        <CustomSkeleton className="h-3 w-16 rounded-md" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Footer Skeleton */}
      <footer className="relative z-0 mt-[9rem] w-full bg-gray-900 px-4 sm:px-6 lg:px-10">
        <div className="container mx-auto flex max-w-screen-xl flex-col gap-12">
          {/* Main section */}
          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
            {/* Left column - Logo and trust seals */}
            <div className="flex flex-col gap-6">
              <CustomSkeleton className="h-[111px] w-[111px] rounded-lg bg-white/20" />
              <div className="flex gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <CustomSkeleton key={i} className="h-10 w-10 rounded-md bg-white/20" />
                ))}
              </div>
              <CustomSkeleton className="h-20 w-full rounded-md bg-white/10" />
              <div className="hidden gap-4 lg:flex">
                {Array.from({ length: 4 }).map((_, i) => (
                  <CustomSkeleton key={i} className="h-16 w-16 rounded-md bg-white/20" />
                ))}
              </div>
            </div>
            {/* Right column - Link sections */}
            <div className="flex items-end">
              <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex flex-col gap-5">
                    <div className="flex items-center gap-2">
                      <CustomSkeleton className="h-5 w-5 rounded bg-white/20" />
                      <CustomSkeleton className="h-5 w-32 rounded-md bg-white/20 lg:h-6 lg:w-40" />
                    </div>
                    <div className="flex flex-col gap-3">
                      {Array.from({ length: 4 }).map((_, j) => (
                        <CustomSkeleton key={j} className="h-4 w-28 rounded-md bg-white/10 lg:w-36" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Bottom section */}
          <div className="relative h-[30px] w-full">
            <CustomSkeleton className="h-full w-full rounded bg-white/10" />
          </div>
          <div className="flex flex-col items-center gap-2 pb-6">
            <CustomSkeleton className="h-4 w-48 rounded-md bg-white/10" />
            <CustomSkeleton className="h-3 w-32 rounded-md bg-white/5" />
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomeSkeleton;
