'use client';

import { Container } from '@/components/layout/container';
import { Fragment } from 'react';
import CustomSkeleton from '../../CustomSkeleton';

function PassengersPageSkeleton() {
  const steps = Array.from({ length: 3 });
  // Simulate 2 passengers while loading
  const passengers = [1, 2];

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
      <section className="border-back-200 mt-[23px] flex h-auto w-full flex-col items-start justify-center gap-[10px] rounded-[32px] border bg-white p-[25px] lg:flex-row">
        {/* Image skeleton */}
        <div className="h-[160px] w-full rounded-[16px] lg:w-[20%]">
          <CustomSkeleton className="h-full w-full rounded-[16px]" />
        </div>

        {/* Content skeleton */}
        <div className="flex w-full flex-col justify-center gap-[20px] md:w-[80%]">
          {/* Title + Rating */}
          <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
            <CustomSkeleton className="h-[28px] w-[180px] rounded-md lg:h-[36px] lg:w-[220px]" />
            <CustomSkeleton className="h-[28px] w-[100px] rounded-md" />
          </div>

          {/* Location */}
          <div className="flex items-center gap-[4px]">
            <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
            <CustomSkeleton className="h-[18px] w-[200px] rounded-md" />
          </div>

          {/* Details row */}
          <div className="flex w-full flex-col items-center justify-start gap-[16px] lg:flex-row">
            {/* Check-in/out */}
            <div className="flex w-full items-center gap-[4px] lg:w-auto">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[16px] w-[140px] rounded-md" />
            </div>

            {/* Guests */}
            <div className="flex w-full items-center gap-[4px] lg:w-auto">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[16px] w-[100px] rounded-md" />
            </div>

            {/* Nights */}
            <div className="flex w-full items-center gap-[4px] lg:w-auto">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[16px] w-[70px] rounded-md" />
            </div>

            {/* Room */}
            <div className="flex w-full items-center gap-[4px] lg:w-auto">
              <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
              <CustomSkeleton className="h-[16px] w-[110px] rounded-md" />
            </div>
          </div>
        </div>
      </section>
      <section className="border-back-200 mt-[24px] flex h-full w-full flex-col gap-[24px] rounded-[32px] border bg-white p-[32px]">
        {/* Title */}
        <CustomSkeleton className="h-[24px] w-[180px] rounded-md" />

        {passengers.map((item, index) => (
          <div key={index} className="flex flex-col gap-[16px]">
            {/* Header chip */}
            <div className="flex w-full gap-[24px]">
              <CustomSkeleton className="h-[20px] w-[120px] rounded-md" />
            </div>

            {/* Input fields row */}
            <div className="flex-start border-b-input w-full flex-col gap-[12px] border-b pb-[15px] last:border-0 lg:flex-row lg:border-b-0 lg:pb-0">
              <CustomSkeleton className="h-[48px] w-full rounded-md" />
              <CustomSkeleton className="h-[48px] w-full rounded-md" />
              <CustomSkeleton className="h-[48px] w-full rounded-md" />
              <CustomSkeleton className="h-[48px] w-full rounded-md" />
            </div>
          </div>
        ))}
      </section>

      {/* Footer ReserveActions skeleton */}
      <div className="mt-[16px] flex w-full items-center justify-between gap-[12px]">
        <CustomSkeleton className="h-[48px] w-[120px] rounded-full" />
        <CustomSkeleton className="h-[48px] w-[160px] rounded-full" />
      </div>
    </Container>
  );
}

export default PassengersPageSkeleton;
