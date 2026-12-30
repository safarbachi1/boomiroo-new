import { SectionBox } from '@/components/ui/box';
import CustomSkeleton from '../../CustomSkeleton';
import { BookIcon, CommentsIcon, TeamIcon } from '@/icons';

function AboutUsLoadingSkeleton() {
  return (
    <section className="w-full">
      <div className="text-shade-black mb-13 w-full">
        <div className="group relative mt-13.5 h-85 w-full overflow-hidden rounded-4xl">
          {/* Background skeleton (image placeholder) */}
          <CustomSkeleton className="absolute inset-0 h-full w-full rounded-4xl" />

          {/* Overlay */}
          <div className="absolute inset-0 z-2 my-9.25 flex flex-col items-center justify-end text-white">
            <div className="flex flex-col gap-3 text-center md:gap-4 lg:gap-7.5">
              {/* Title skeleton */}
              <CustomSkeleton className="mx-auto h-8 w-52 rounded-lg md:h-10 md:w-64" />

              {/* Subtitle skeleton */}
              <CustomSkeleton className="mx-auto h-6 w-40 rounded-lg md:h-8 md:w-56" />
            </div>
          </div>
        </div>
      </div>
      <div className="mb-12 w-full">
        <SectionBox title="داستان ما" titleIcon={BookIcon} variant="about-us">
          <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {/* Text block skeleton */}
            <div className="text-txt-500 col-span-1 text-sm md:col-span-2 lg:col-span-3 lg:text-base">
              {/* Content skeleton */}
              <CustomSkeleton className="mb-3 h-5 w-3/4 rounded-md" />

              {/* List skeletons */}
              <ol className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CustomSkeleton className="h-5 w-5 rounded-full" /> {/* number placeholder */}
                    <CustomSkeleton className="h-5 w-40 rounded-md md:w-56" />{' '}
                    {/* text placeholder */}
                  </li>
                ))}
              </ol>
            </div>

            {/* Image block skeleton */}
            <div className="relative h-64 w-full md:h-auto">
              <CustomSkeleton className="h-full w-full rounded-xl shadow-md" />
            </div>
          </div>
        </SectionBox>
      </div>
      <div className="mb-12 w-full">
        <SectionBox title="اعضای تیم" titleIcon={TeamIcon} variant="about-us">
          <div className="relative md:px-16">
            {/* Embla wrapper */}
            <div className="embla" dir="rtl">
              <div className="overflow-hidden">
                <div className="embla__container -ml-4 flex">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="embla__slide min-w-0 flex-shrink-0 flex-grow-0 basis-3/7 pl-4 md:basis-1/4 lg:basis-1/6"
                    >
                      <div className="flex flex-col items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-md">
                        {/* Avatar */}
                        <CustomSkeleton className="h-24 w-24 rounded-full" />
                        {/* Name */}
                        <CustomSkeleton className="h-5 w-20 rounded-md" />
                        {/* Role */}
                        <CustomSkeleton className="h-4 w-16 rounded-md" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Desktop Nav Buttons */}
            <button
              className="absolute top-1/2 right-0 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-gray-200 bg-white p-2 shadow-md lg:flex"
              disabled
            >
              <CustomSkeleton className="h-5 w-5" />
            </button>
            <button
              className="absolute top-1/2 left-0 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-gray-200 bg-white p-2 shadow-md lg:flex"
              disabled
            >
              <CustomSkeleton className="h-5 w-5" />
            </button>

            {/* Mobile Nav Buttons */}
            <div className="mt-4 flex items-center justify-center gap-4 lg:hidden">
              <button
                className="flex-center h-10 w-10 rounded-lg border border-gray-200 bg-white p-2 shadow-md"
                disabled
              >
                <CustomSkeleton className="h-5 w-5" />
              </button>
              <button
                className="flex-center h-10 w-10 rounded-lg border border-gray-200 bg-white p-2 shadow-md"
                disabled
              >
                <CustomSkeleton className="h-5 w-5" />
              </button>
            </div>
          </div>
        </SectionBox>
      </div>
      <div className="mb-12 w-full">
        <SectionBox title="نظرات کاربران" titleIcon={CommentsIcon} variant="about-us">
          <div className="relative lg:px-16">
            {/* Embla wrapper */}
            <div className="embla" dir="rtl">
              <div className="overflow-hidden">
                <div className="embla__container -ml-4 flex">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="embla__slide min-w-0 flex-shrink-0 flex-grow-0 basis-[80%] pl-4 md:basis-1/2 lg:basis-1/2"
                    >
                      <div className="flex h-40 flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-md">
                        {/* Top (author/avatar placeholder) */}
                        <div className="flex items-center gap-3">
                          <CustomSkeleton className="h-10 w-10 rounded-full" />
                          <div className="flex flex-col gap-2">
                            <CustomSkeleton className="h-4 w-28 rounded-md" />
                            <CustomSkeleton className="h-3 w-20 rounded-md" />
                          </div>
                        </div>

                        {/* Review text */}
                        <div className="mt-3 space-y-2">
                          <CustomSkeleton className="h-3 w-full rounded-md" />
                          <CustomSkeleton className="h-3 w-3/4 rounded-md" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Desktop Nav Buttons */}
            <button
              className="absolute top-1/2 right-0 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-gray-200 bg-white p-2 shadow-md lg:flex"
              disabled
            >
              <CustomSkeleton className="h-5 w-5" />
            </button>
            <button
              className="absolute top-1/2 left-0 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-gray-200 bg-white p-2 shadow-md lg:flex"
              disabled
            >
              <CustomSkeleton className="h-5 w-5" />
            </button>

            {/* Mobile Nav Buttons */}
            <div className="mt-4 flex items-center justify-center gap-4 lg:hidden">
              <button
                className="flex-center h-10 w-10 rounded-lg border border-gray-200 bg-white p-2 shadow-md"
                disabled
              >
                <CustomSkeleton className="h-5 w-5" />
              </button>
              <button
                className="flex-center h-10 w-10 rounded-lg border border-gray-200 bg-white p-2 shadow-md"
                disabled
              >
                <CustomSkeleton className="h-5 w-5" />
              </button>
            </div>
          </div>
        </SectionBox>
      </div>
      <div className="bg-back-200 mt-[30px] flex w-full flex-col items-center gap-[8px] p-[31px_21px]">
        {/* Title skeleton */}
        <h4 className="flex w-full self-stretch text-right text-[18px] font-[600] text-[#353535]">
          <CustomSkeleton className="h-6 w-40 rounded-md" />
        </h4>

        {/* Accordion skeletons */}
        <div className="grid w-full grid-cols-1 gap-[30px] sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4"
            >
              {/* Accordion title */}
              <CustomSkeleton className="h-5 w-3/4 rounded-md" />
              {/* Accordion content lines */}
              <div className="mt-2 space-y-2">
                <CustomSkeleton className="h-3 w-full rounded-md" />
                <CustomSkeleton className="h-3 w-5/6 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AboutUsLoadingSkeleton;
