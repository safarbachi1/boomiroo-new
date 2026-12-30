

import Image from 'next/image';
import { CardIconV2, CheckIcon, TicketIconV3, UsersIcon } from '@/icons';
import Icon from '../icon';
import { getPathname } from '@/lib/server/getPathname';
import { Fragment } from 'react';

async function ReservationHero() {
  const pathname = await getPathname();
  const endpoint = pathname.split('/')[3];

  const steps = [
    { step: 'اطلاعات', icon: UsersIcon },
    { step: 'تایید میزبان و پرداخت', icon: CardIconV2 },
    { step: 'پیش نمایش', icon: TicketIconV3 },
  ];

  const currentStepIndex = steps.findIndex((_, i) => {
    if (endpoint === 'passengers') return i === 0;
    if (endpoint === 'confirm') return i === 1;
    if (endpoint === 'preview') return i === 2;
  });

  return (
    <section className="flex-center relative mt-[42px] w-full flex-col items-center rounded-4xl whitespace-nowrap">
      <div className="relative h-[160px] w-full overflow-hidden rounded-4xl md:h-[254px]">
        <Image
          src={"/assets/img/background/bg-loading-tour.png"}
          alt="Hero background"
          fill
          priority
          className="inset-0 z-0 h-full w-full object-cover"
        />
      </div>
      <div className="flex-center relative z-1 mt-[-50px] h-[73px] w-[98%] rounded-[32px] bg-white px-[10px] sm:w-[80%] md:w-[65%]">
        <div className="flex-center w-full gap-[8px]">
          {steps?.map((item, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <Fragment key={index}>
                <div className="flex-center gap-[8px]">
                  <span
                    className={`${isCompleted || isCurrent ? 'bg-brand-primary' : 'bg-back-300'} flex-center h-[15px] w-[15px] rounded-full p-[15px] md:h-[24px] md:w-[24px]`}
                  >
                    <Icon
                      name={isCompleted ? CheckIcon : item.icon}
                      className={`${isCompleted || isCurrent ? 'icon-white' : 'icon-back-900'} icon-15-24`}
                    />
                  </span>
                  <p
                    className={`${isCompleted || isCurrent ? 'text-txt-900 block' : 'text-txt-200 hidden sm:block'} text-[12px] font-[600] md:text-[16px]`}
                  >
                    {item.step}
                  </p>
                </div>

                {index < steps.length - 1 ? <div className="bg-txt-200 h-[1px] w-[80px]" /> : null}
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ReservationHero;
