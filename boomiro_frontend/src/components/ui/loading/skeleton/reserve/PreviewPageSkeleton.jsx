import { Container } from '@/components/layout/container';
import CustomSkeleton from '../../CustomSkeleton';
import { Fragment } from 'react';

function PreviewPageSkeleton() {
  const steps = Array.from({ length: 3 });

  return (
    <Container>
      <section className="flex-center relative mt-[42px] w-full flex-col items-center rounded-4xl whitespace-nowrap">
        {/* Hero background placeholder */}
        <div className="relative h-[160px] w-full overflow-hidden rounded-4xl md:h-[254px]">
          <CustomSkeleton className="absolute inset-0 h-full w-full rounded-4xl" />
        </div>

        {/* Stepper container */}
        <div className="flex-center relative z-1 mt-[-50px] h-[73px] w-[98%] rounded-[32px] bg-white px-[10px] sm:w-[80%] md:w-[65%]">
          <div className="flex-center w-full gap-[8px]">
            {steps.map((_, index) => (
              <Fragment key={index}>
                <div className="flex-center gap-[8px]">
                  {/* Icon circle */}
                  <CustomSkeleton className="h-[24px] w-[24px] rounded-full md:h-[24px] md:w-[24px]" />
                  {/* Step label */}
                  <CustomSkeleton className="hidden h-[10px] w-[70px] rounded-md sm:block md:h-[14px] md:w-[90px]" />
                </div>

                {/* Divider line between steps */}
                {index < steps.length - 1 ? (
                  <CustomSkeleton className="h-[1px] w-[80px] rounded-none" />
                ) : null}
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <div className="border-back-200 mt-[24px] flex h-full w-full flex-col items-center rounded-[32px] border bg-white p-[20px]">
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

        <div className="bg-back-100 h-[220px] w-full mt-[-20px] lg:mt-0 rounded-[16px]" />

        {/* --------- Info Section --------- */}
        <div className="mt-[14px] flex w-full flex-col items-start justify-start gap-[18px]">
          {/* Title */}
          <CustomSkeleton className="h-[36px] w-[280px] rounded-md" />

          {/* Address */}
          <div className="flex items-start justify-start gap-[6px]">
            <CustomSkeleton className="h-[24px] w-[24px] rounded-full" />
            <CustomSkeleton className="h-[20px] w-[200px] rounded-md" />
          </div>

          {/* Details Row */}
          <div className="flex-start flex-wrap gap-[16px]">
            {/* Calendar */}
            <div className="flex-start gap-[4px]">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[20px] w-[120px] rounded-md" />
            </div>

            {/* Guests */}
            <div className="flex-start gap-[4px]">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[20px] w-[80px] rounded-md" />
            </div>

            {/* Nights */}
            <div className="flex-start gap-[4px]">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[20px] w-[60px] rounded-md" />
            </div>

            {/* Room (optional) */}
            <div className="flex-start gap-[4px]">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[20px] w-[100px] rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}

export default PreviewPageSkeleton;
