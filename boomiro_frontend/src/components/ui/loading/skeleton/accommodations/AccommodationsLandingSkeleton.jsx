import { Skeleton } from '@/components/ui/shadcn/skeleton';
import CustomSkeleton from '../../CustomSkeleton';
import { Button } from '@/components/ui/shadcn/button';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/shadcn/pagination';
import { AccommodationCardSkeleton } from '..';
import Navbar from '@/components/ui/navbar';

function AccommodationsLandingContentSkeleton() {
  const items = Array.from({ length: 18 }).map((_, i) => ({
    id: i,
    title: `اقامتگاه بوم گردی ${i + 1}`,
    location: 'اصفهان - آران و بیدگل',
    host: 'روح الله صباحی',
    capacity: 20,
    image: 'https://via.placeholder.com/400x250', // replace with real image
  }));
  return (
    <>
      <header className="fixed top-0 z-[10] flex w-full flex-col items-center bg-white">
        {/* Navbar skeleton */}
        <Navbar />
        {/* Filters skeleton */}
        <div className="flex w-full flex-col items-start justify-start bg-gray-100">
          <section className="flex-start w-full px-[5px] sm:px-[20px]">
            <div className="flex w-[98%] items-center justify-start gap-[8px] overflow-auto py-[10px]">
              {/* Datepicker */}
              <CustomSkeleton className="h-[36px] w-[120px] rounded-md" />

              {/* Counter (guests) */}
              <CustomSkeleton className="h-[36px] w-[100px] rounded-md" />

              {/* Price Range */}
              <CustomSkeleton className="hidden h-[36px] w-[100px] rounded-md sm:block" />

              {/* Drawer trigger for mobile */}
              <CustomSkeleton className="h-[36px] w-[80px] rounded-md sm:hidden" />

              {/* Other Popovers (space type, rooms, type, zone) */}
              {Array.from({ length: 4 }).map((_, i) => (
                <CustomSkeleton key={i} className="hidden h-[36px] w-[90px] rounded-md sm:block" />
              ))}

              {/* Clear / Apply buttons (mobile drawer footer replacement) */}
              <div className="mt-2 flex gap-2 sm:hidden">
                <CustomSkeleton className="h-[32px] w-[85px] rounded-md" />
                <CustomSkeleton className="h-[32px] w-[70px] rounded-md" />
              </div>
            </div>
          </section>
        </div>
      </header>

      {/* Main content */}
      <section className="mt-[150px] grid w-full gap-4 px-[20px] pb-[10px] lg:grid-cols-2">
        {/* Map Skeleton */}

        {/* Items CustomSkeleton */}
        <div className="flex flex-col">
          {/* Top Controls CustomSkeleton */}
          <div className="mb-4 flex items-center justify-between">
            <CustomSkeleton className="h-6 w-32" />
            <div className="flex items-center gap-2">
              <CustomSkeleton className="h-8 w-20 rounded-md" />
              <CustomSkeleton className="h-4 w-20" />
            </div>
          </div>

          {/* Grid of CustomSkeleton Cards */}
          <div className="grid grid-cols-1 place-items-center gap-4 sm:grid-cols-1 sm:place-items-baseline md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <AccommodationCardSkeleton key={i} className="3xl:max-w-[280px] max-w-[293px]" />
            ))}
          </div>
          <Pagination className="mt-4 flex justify-center">
            <PaginationContent>
              {/* Previous button */}
              <PaginationItem>
                <PaginationPrevious className="flex-center h-[32px] w-[32px] rounded-[8px] border border-gray-300 bg-white">
                  <CustomSkeleton className="h-4 w-4" />
                </PaginationPrevious>
              </PaginationItem>

              {/* Page numbers */}
              {Array.from({ length: 6 }).map((_, index) => (
                <PaginationItem key={index}>
                  <PaginationLink className="flex-center h-[32px] w-[32px] rounded-[8px] border border-gray-300 bg-white">
                    {index + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}

              {/* Ellipsis */}
              <PaginationItem>
                <PaginationEllipsis className="h-[32px] w-[32px] rounded-[8px] border border-gray-300 bg-white" />
              </PaginationItem>

              {/* Next button */}
              <PaginationItem>
                <PaginationNext className="flex-center h-[32px] w-[32px] rounded-[8px] border border-gray-300 bg-white">
                  <CustomSkeleton className="h-4 w-4" />
                </PaginationNext>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
          <div className="flex-center w-full flex-col gap-[25px]">
            <div className="mt-[32px] grid w-[90%] grid-cols-1 justify-items-center gap-[10px] sm:grid-cols-3">
              {Array.from({ length: 3 }).map((item, index) => (
                <div
                  className="flex-center h-[70px] w-full max-w-[250px] animate-pulse gap-[10px] rounded-[8px] bg-[#F5F8FC] lg:h-[90px]"
                  key={index}
                >
                  {/* Icon */}
                  <div className="flex items-center">
                    <CustomSkeleton className="bg-brand-primary h-[45px] w-[45px] rounded-full" />
                  </div>

                  {/* Text content */}
                  <div className="flex w-full flex-col items-start justify-center gap-[4px]">
                    <CustomSkeleton className="h-4 w-3/4 rounded-md" /> {/* Title */}
                    <CustomSkeleton className="h-3 w-2/3 rounded-md" /> {/* Description */}
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full animate-pulse">
              {/* Title skeleton */}
              <CustomSkeleton className="mb-4 h-6 w-1/3 rounded-md" />

              {/* FAQ items */}
              <div className="grid gap-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className={'rounded-md p-2 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)]'}
                  >
                    {/* Accordion header */}
                    <CustomSkeleton className="mb-2 h-5 w-full rounded-md" />

                    {/* Accordion content */}
                    <CustomSkeleton className="h-4 w-full rounded-md" />
                    <CustomSkeleton className="mt-1 h-4 w-5/6 rounded-md" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="h-auto w-full rounded-2xl bg-gray-100 lg:h-auto">
          <CustomSkeleton className="h-full w-full rounded-2xl" />
        </div>
      </section>
    </>
  );
}

export default AccommodationsLandingContentSkeleton;
