'use client';

import { useRouter } from 'next/navigation';
import Icon from '../icon';
import { ArrowLeftIcon, CheckIcon } from '@/icons';

function AddAccommodationSteps({ steps, step, setStep, setShowContent }) {
  const activeStep = steps.find(s => s.active === step);
  const isCompleted = s => step > s.active;

  return (
    <>
      {/* desktop */}
      <section className="hidden h-[98px] w-full items-center justify-center gap-[2px] rounded-[12px] bg-white px-[11px] py-[24px] lg:flex xl:gap-[4px] xl:px-[16px]">
        {steps.map((s, index) => {
          const isActive = step === s.active;
          const isDone = step > s.active;

          return (
            <div className="flex-start relative whitespace-nowrap" key={index}>
              {index === 0 ? null : (
                <div className="border-txt-500 w-[20px] border-t border-dashed opacity-50 xl:w-[30px]" />
              )}
              <div className="flex-start gap-[2px] xl:gap-[4px]">
                <div
                  className={`masked-icon flex-center ${
                    isActive || isDone ? '' : 'opacity-30'
                  } bg-brand-secondary h-[40px] w-[40px] xl:h-[50px] xl:w-[50px]`}
                >
                  <Icon
                    name={isDone ? CheckIcon : s.icon}
                    className="icon-white icon-20 xl:icon-24"
                  />
                </div>
                <p className="text-txt-500 text-center text-[12px] font-[600] xl:text-[14px]">
                  {s.title}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* mobile */}
      <section className="border-txt-200 flex w-full items-center justify-between rounded-[8px] border bg-white px-[16px] py-[14px] sm:px-[20px] sm:py-[16px] lg:hidden">
        {activeStep && (
          <div className="flex-start relative whitespace-nowrap">
            <div className="flex-start gap-[3px] sm:gap-[4px]">
              <div className="masked-icon flex-center bg-brand-secondary h-[40px] w-[40px] sm:h-[50px] sm:w-[50px]">
                <Icon
                  name={isCompleted(activeStep) ? CheckIcon : activeStep.icon}
                  className="icon-white icon-20 sm:icon-24"
                />
              </div>
              <p className="text-txt-500 text-center text-[12px] font-[600] sm:text-[14px]">
                {activeStep.title}
              </p>
            </div>
          </div>
        )}
        <button
          className="flex-center w-auto"
          onClick={() => {
            if (step === 1) {
              setShowContent(false);
            } else {
              setStep(prevState => prevState - 1);
            }
          }}
        >
          <p className="text-txt-400 text-[12px] sm:text-[14px]">بازگشت</p>
          <Icon name={ArrowLeftIcon} className="icon-20 icon-txt-400 sm:icon-24" />
        </button>
      </section>
    </>
  );
}

export default AddAccommodationSteps;
