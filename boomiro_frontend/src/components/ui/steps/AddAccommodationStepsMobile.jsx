'use client';

import { CheckIcon, ShieldCheckIcon } from '@/icons';
import Icon from '../icon';

function AddAccommodationStepsMobile({ steps, setShowContent, step, setStep }) {
  const activeStep = steps.find(s => s.active === step);
  const isCompleted = s => step > s.active;

  return (
    <div className="border-back-200 grid h-full w-full grid-cols-1 items-start justify-start gap-[23px] rounded-[8px] border bg-white p-[30px_20px] shadow-[0_4px_4px_0px_rgba(0,0,0,0.15)]">
      <div className="flex items-center justify-start gap-[8px]">
        <Icon name={ShieldCheckIcon} className="h-[24px] w-[24px]" />
        <p className="text-justify text-[16px] font-[600] text-[#000]">مراحل ثبت اطلاعات</p>
      </div>
      <p className="text-txt-500 text-justify text-[14px] font-[600]">
        برای ثبت اطلاعات، مراحل زیر به ترتیب نمایش داده می‌شوند. لطفاً هر بخش را تکمیل کنید.
      </p>

      <div className="grid w-full grid-cols-1 items-start justify-start gap-[8px]">
        {steps.map((s, index) => {
          const isActive = step === s.active;
          const isDone = step > s.active;

          return (
            <div className="flex-start relative whitespace-nowrap" key={index}>
              <div className="flex-start z-2 gap-[4px]">
                <div
                  className={`masked-icon flex-center ${
                    isActive || isDone ? 'bg-brand-secondary' : 'bg-[#FFD180]'
                  } h-[50px] w-[50px]`}
                >
                  <Icon name={s.icon} className="icon-white icon-24" />
                </div>
                <p className="text-txt-500 text-center text-[14px] font-[600]">{s.title}</p>
              </div>
              <div
                className={`absolute right-6 ${index > 1 ? 'bottom-7' : 'top-7'} z-1 h-full w-[1px] bg-[#000]`}
              />
            </div>
          );
        })}
      </div>
      <button
        className="flex-center bg-brand-primary h-[48px] rounded-[8px] p-[4px_16px]"
        onClick={() => setShowContent(true)}
      >
        <p className="text-center text-[16px] text-white">شروع مراحل</p>
      </button>
    </div>
  );
}

export default AddAccommodationStepsMobile;
