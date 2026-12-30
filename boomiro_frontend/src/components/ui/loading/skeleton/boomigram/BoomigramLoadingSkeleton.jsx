import Icon from "@/components/ui/icon";
import { InstagramIcon, ManThinking, VideoSendWhere } from "@/icons";
import CustomSkeleton from "../../CustomSkeleton";

function BoomigramLoadingSkeleton() {
  return (
    <section className="flex-center w-full">
      <div className="text-shade-black w-full">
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
        {/* what's this about */}
        <div className="flex-center">
          <div className="flex-center h-auto max-w-176.5 flex-col gap-4 pt-17 md:gap-9.25">
            {/* <ManThinking className="h-76.5 w-65.5" /> */}
            <div className="h-76.5 w-65.5">
              <Icon name={ManThinking} />
            </div>
            <h3 className="text-[26px] font-semibold md:text-[32px]">قضیه از چه قراره ؟</h3>
            <p className="text-center text-xl font-semibold md:text-2xl">
              ما اینجا به ویدئو های باحال جایزه میدیم .از حس و حال سفرت با بومیرو فیلم بگیر و سفر
              بعدیت رو مهمون ما باش.
            </p>
          </div>
        </div>
        <div className="relative mx-auto mt-28.25 w-full text-xl font-semibold md:text-2xl">
          {/* Desktop Skeleton */}
          <div className="relative mx-auto hidden h-full w-full grid-cols-4 xl:grid xl:h-101.5 xl:w-264">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="z-1 flex h-full flex-col items-center justify-between">
                {/* Icon placeholder */}
                <div className={`group relative h-50 w-65 ${index % 2 !== 0 ? 'mt-10.5' : ''}`}>
                  <CustomSkeleton className="h-full w-full rounded-lg" />
                </div>

                {/* Title & description */}
                <div className="flex w-70.5 flex-col items-start gap-6.5">
                  <CustomSkeleton className="h-6 w-32 rounded-md" /> {/* Title */}
                  <CustomSkeleton className="h-0.5 w-29.25 rounded-full" /> {/* line */}
                  <CustomSkeleton className="h-4 w-60 rounded-md" /> {/* Description */}
                </div>

                {/* Second icon for even steps */}
                {index % 2 === 0 && (
                  <div className="group relative h-50 w-65">
                    <CustomSkeleton className="h-full w-full rounded-lg" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Mobile CustomSkeleton */}
          <div className="grid grid-cols-1 justify-between gap-10 md:grid-cols-2 xl:hidden">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex h-full flex-col items-center">
                <div className="relative h-50 w-65">
                  <CustomSkeleton className="h-full w-full rounded-lg" /> {/* Icon */}
                </div>
                <div className="-mt-10 flex w-70.5 flex-col items-center gap-2.5 md:gap-3.5">
                  <CustomSkeleton className="h-6 w-32 rounded-md" /> {/* Title */}
                  <CustomSkeleton className="h-0.5 w-29.25 rounded-full" /> {/* Line */}
                  <CustomSkeleton className="h-4 w-60 rounded-md" /> {/* Description */}
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* what's a cool video show us */}
        <section className="relative mt-60 flex h-75.5 flex-col justify-end lg:mt-15">
          <div className="flex h-auto max-w-full flex-col-reverse items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)] lg:h-54 lg:flex-row lg:gap-0">
            <div className="flex max-w-full flex-wrap items-center justify-center gap-2.25 sm:flex-nowrap lg:w-[71%]">
              {/* Icon placeholder */}
              <CustomSkeleton className="h-[80px] w-[80px] rounded-full sm:w-auto" />

              <div className="flex flex-1 flex-col gap-5">
                {/* Title skeleton */}
                <CustomSkeleton className="h-8 w-64 rounded-md text-[24px] sm:text-[26px] md:text-[32px]" />

                <div className="flex items-center gap-9">
                  {/* Text carousel skeleton */}
                  <div className="relative h-8 overflow-hidden md:h-10">
                    <div className="flex flex-col transition-transform duration-800 ease-in-out">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <CustomSkeleton key={i} className="my-1 h-8 w-48 rounded-md md:h-10" />
                      ))}
                    </div>
                  </div>

                  {/* Arrow icon placeholder */}
                  <div className="hidden xl:block xl:max-w-[60%]">
                    <CustomSkeleton className="h-6 w-6" />
                  </div>
                </div>
              </div>
            </div>

            {/* Image carousel skeleton */}
            <div className="relative -mt-28 h-[190px] w-[190px] overflow-hidden rounded-lg md:h-[264px] md:w-[264px]">
              <div className="flex flex-col transition-transform duration-800 ease-in-out">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="relative p-2" style={{ height: `${100 / 4}%` }}>
                    <CustomSkeleton className="relative mx-auto h-[190px] w-auto rounded-lg md:h-[264px]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <div className="text-txt-900 relative mt-10 min-h-147.25">
          {/* Header skeleton */}
          <div className="h-auto rounded-2xl bg-[#8ED5D4] px-5.75 py-4.5 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)] xl:h-21.75">
            <div className="flex h-full flex-col justify-between gap-4.25 xl:flex-row xl:items-center xl:gap-1">
              <div className="flex flex-wrap items-center gap-1 sm:flex-nowrap">
                <CustomSkeleton className="h-8 w-48 rounded-md md:h-10 md:w-64" /> {/* title */}
                <CustomSkeleton className="mt-2 h-4 w-80 rounded-md md:h-6 md:w-96" />{' '}
                {/* description */}
              </div>
              <div className="flex w-full items-center justify-end gap-4.25 xl:w-auto xl:gap-2">
                <CustomSkeleton className="h-12 w-40.5 rounded-[8px]" /> {/* button 1 */}
                <CustomSkeleton className="h-12 w-40.5 rounded-[8px]" /> {/* button 2 */}
              </div>
            </div>
          </div>

          {/* Reward list skeleton */}
          <div className="relative -mt-1.5 h-auto w-full rounded-b-4xl p-4 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)]">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <CustomSkeleton className="h-5 w-32 rounded-md" /> {/* level label */}
                <CustomSkeleton className="h-5 w-20 rounded-md" /> {/* prize amount */}
              </div>
            ))}
          </div>

          {/* Info section skeleton */}
          <div className="mt-6 flex w-full items-center gap-2.25">
            <CustomSkeleton className="h-6 w-6 rounded-full" /> {/* icon */}
            <CustomSkeleton className="h-4 w-full rounded-md md:h-5" /> {/* info text */}
          </div>
        </div>
        <section className="mt-8.25">
          {/* Title section skeleton */}
          <div className="mb-3 flex w-full flex-1 flex-wrap items-center justify-center gap-1.5 md:mb-0 md:gap-3.25">
            <CustomSkeleton className="h-8 w-8 rounded-full" /> {/* Icon */}
            <CustomSkeleton className="h-8 w-64 rounded-md sm:h-9 md:h-10" /> {/* Heading */}
          </div>

          {/* Condition cards skeleton */}
          <div className="flex-center w-full flex-wrap gap-[10px]">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="flex h-17.5 w-auto min-w-[20%] flex-col items-center justify-center gap-2 rounded-2xl bg-white px-4.25 py-4 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)]"
              >
                <CustomSkeleton className="h-10 w-10 rounded-full" /> {/* Icon */}
                <CustomSkeleton className="h-4 w-24 rounded-md" /> {/* Text */}
              </div>
            ))}
          </div>
        </section>
        {/* where to send */}
        <div className="mt-8.25 flex justify-center">
          <div className="flex w-237.5 flex-col items-center gap-6.25">
            <div className="flex items-end justify-center">
              <Icon name={VideoSendWhere} />
              <h4 className="text-[26px] font-semibold md:text-[32px]">کجا بفرستی؟؟</h4>
            </div>
            <div>
              <p>
                ویدئو رو به صورت فایل به تلگرام بومیرو بفرست تا بررسی بشه.ویدئوها توسط یک تیم حرفه
                ای 900k دنبال کننده منتشر بشه.
              </p>
            </div>
            <div className="flex flex-col items-center justify-center gap-5.25">
              <a
                href="https://t.me/boomigram"
                target="_blank"
                className="bg-brand-primary flex h-12 w-40.5 cursor-pointer items-center justify-center rounded-[8px] px-1 py-4 text-[16px] font-normal text-white"
              >
                ارسال ویدئو
              </a>
              <p className="text-sm font-semibold">قبل از ارسال vpn خود را روشن کنید.</p>
            </div>
          </div>
        </div>
        {/* Winning videos carousel */}
        <div className="mt-12.5">
          <div className="bg-brand-secondary relative h-65 rounded-2xl p-4 lg:h-75 xl:h-83">
            {/* Title section skeleton */}
            <div className="flex items-center justify-center gap-3.25 pt-11">
              <CustomSkeleton className="h-8 w-8 rounded-full" /> {/* Icon */}
              <CustomSkeleton className="h-8 w-64 rounded-md md:h-10 md:w-80" /> {/* Heading */}
            </div>

            {/* Carousel skeleton */}
            <section className="winning-videos-slider flex-center relative mx-auto mt-6.25 w-[95%] flex-col gap-4 xl:w-full">
              <div className="flex-center gap-5 lg:gap-10">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="relative h-51 w-49 overflow-hidden rounded-4xl md:h-61 md:w-59 lg:h-68 lg:w-67"
                  >
                    <CustomSkeleton className="absolute inset-0 z-0 rounded-4xl" />{' '}
                    {/* Slide background */}
                    <CustomSkeleton className="absolute top-1/2 left-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full" />{' '}
                    {/* Play button */}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
        <div className="mt-37 flex w-full flex-col gap-4.5">
          {/* Title skeleton */}
          <CustomSkeleton className="mx-auto h-8 w-60 rounded-md md:h-10 md:w-80" />

          {/* Accordion skeletons */}
          <div className="grid w-full grid-cols-1 gap-4.5 md:grid-cols-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="rounded-md p-4 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)]">
                <CustomSkeleton className="h-6 w-full rounded-md" /> {/* Accordion title */}
                <div className="mt-2">
                  <CustomSkeleton className="mb-1 h-4 w-full rounded-md" />
                  <CustomSkeleton className="h-4 w-5/6 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* instagram page */}
        <div className="mt-9 mb-14 flex flex-col items-center gap-5.25 lg:mb-0">
          <h4 className="text-2xl font-bold">همسفر پیج اینستاگرام بومیرو شو</h4>
          <a
            href="https://www.instagram.com/boomigram"
            target="_blank"
            rel="noopener noreferrer"
            className="group"
          >
            <div className="flex h-15 w-fit flex-row items-end justify-end rounded-2xl bg-gradient-to-r from-[#9D3393] via-[#D42750] to-[#FC6731] px-3.25 py-2.25 transition-all duration-500 group-hover:w-auto">
              <span
                className="flex w-full items-center justify-center overflow-hidden text-2xl whitespace-nowrap text-white opacity-100 transition-all duration-500 group-hover:max-w-xs group-hover:opacity-100 xl:max-w-0 xl:opacity-0"
                dir="ltr"
              >
                @boomigram
              </span>
              <div className="my-auto flex-shrink-0">
                <Icon name={InstagramIcon} />
              </div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}

export default BoomigramLoadingSkeleton;
