import { Container } from '@/components/layout/container';
import CustomSkeleton from '../../CustomSkeleton';
import { Fragment } from 'react';

function ConfirmPageSkeleton() {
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
      <section className="border-back-200 mt-[30px] flex h-full w-full items-center gap-[8px] rounded-[32px] border bg-white py-[15px]">
        <div className="flex w-full flex-col items-center justify-center gap-[30px] p-[20px] lg:flex-row lg:justify-between">
          {/* Countdown circle placeholder */}
          <div className="flex-center w-full lg:w-[20%]">
            <CustomSkeleton className="h-[120px] w-[120px] rounded-full" />
          </div>

          {/* Right side content */}
          <div className="flex w-full flex-col items-center gap-[16px] lg:w-[80%]">
            {/* Title */}
            <CustomSkeleton className="h-[32px] w-[200px] rounded-md" />

            {/* Message */}
            <CustomSkeleton className="h-[60px] w-full rounded-md" />

            {/* Tracking code */}
            <CustomSkeleton className="h-[20px] w-[180px] rounded-md" />

            {/* Cancel button */}
            <CustomSkeleton className="h-[40px] w-[120px] rounded-md" />
          </div>
        </div>
      </section>
      <section className="border-back-200 mt-[30px] flex h-full w-full items-center gap-[8px] rounded-[32px] border bg-white py-[15px]">
        <div className="flex w-full flex-col items-center gap-[28px] p-[30px]">
          {/* Title */}
          <CustomSkeleton className="h-[32px] w-[200px] rounded-md" />

          {/* ---------------- Info Section ---------------- */}
          <div className="flex-center bg-back-100 w-full flex-col gap-[24px] rounded-[16px] p-[20px]">
            <CustomSkeleton className="h-[40px] w-full rounded-md" />
            <CustomSkeleton className="h-[20px] w-full rounded-md" />
            <CustomSkeleton className="h-[20px] w-full rounded-md" />
          </div>

          {/* ---------------- Sum Section ---------------- */}
          <div className="flex-between w-full">
            <CustomSkeleton className="h-[20px] w-[120px] rounded-md" />
            <CustomSkeleton className="h-[20px] w-[80px] rounded-md" />
          </div>

          {/* ---------------- Profit Section ---------------- */}
          <div className="flex-between w-full">
            <CustomSkeleton className="h-[20px] w-[140px] rounded-md" />
            <CustomSkeleton className="h-[20px] w-[80px] rounded-md" />
          </div>

          {/* ---------------- Final Price Section ---------------- */}
          <div className="flex-between w-full">
            <CustomSkeleton className="h-[20px] w-[160px] rounded-md" />
            <CustomSkeleton className="h-[20px] w-[100px] rounded-md" />
          </div>

          {/* ---------------- Discount Code / Installments Section ---------------- */}
          <div className="bg-back-100 w-full rounded-[4px] p-[20px]">
            <div className="flex w-full flex-col items-start justify-start gap-[20px]">
              {/* Discount / Title */}
              <CustomSkeleton className="h-[28px] w-[180px] rounded-md" />
              <CustomSkeleton className="h-[20px] w-[240px] rounded-md" />

              {/* Input + Button */}
              <div className="flex w-full flex-col items-center gap-[16px] lg:flex-row">
                <CustomSkeleton className="h-[48px] w-full rounded-md" />
                <CustomSkeleton className="h-[48px] w-[120px] rounded-md" />
              </div>

              {/* Example Installments Table CustomSkeleton */}
              <div className="mt-[20px] w-full space-y-3">
                <CustomSkeleton className="h-[28px] w-[160px] rounded-md" />
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex w-full items-center justify-between gap-2">
                      <CustomSkeleton className="h-[20px] w-[80px] rounded-md" />
                      <CustomSkeleton className="h-[20px] w-[100px] rounded-md" />
                      <CustomSkeleton className="h-[20px] w-[120px] rounded-md" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ---------------- Payment Method Section ---------------- */}
          <div className="w-full">
            <CustomSkeleton className="mb-2 h-[28px] w-[200px] rounded-md" />
            <CustomSkeleton className="mb-4 h-[20px] w-[280px] rounded-md" />
            <div className="flex flex-col gap-3">
              <CustomSkeleton className="h-[48px] w-full rounded-md" />
              <CustomSkeleton className="h-[48px] w-full rounded-md" />
              <CustomSkeleton className="h-[48px] w-full rounded-md" />
            </div>
          </div>
        </div>
      </section>
    </Container>
  );
}

export default ConfirmPageSkeleton;
