import {
  BookGreenIcon,
  CardsGreenIcon,
  CarGreenIcon,
  LocationGreenIcon,
  PhoneGreenIcon,
  RoyalArrowRight,
  RoyalIconsUp,
  RoyalLines,
  RoyalSeperator,
  UserGreenIcon,
} from '@/icons';
import Icon from '../icon';

import Image from 'next/image';
import { InfoCard } from '../card';
import { RoyalLineDivider } from '../divider';
const items = [
  {
    id: 4,
    text: 'رزرو آسان',
    icon: BookGreenIcon,
  },
  {
    id: 6,
    text: 'سفری امن و دلپذیر',
    icon: CarGreenIcon,
  },
  {
    id: 5,
    text: 'هر لحظه با شما',
    icon: UserGreenIcon,
  },
  {
    id: 1,
    text: 'هرجا که بخوای!',
    icon: LocationGreenIcon,
  },
  {
    id: 2,
    text: 'پشتیبانی ۲۴ ساعته',
    icon: PhoneGreenIcon,
  },
  {
    id: 3,
    text: 'بهترین قیمت ها',
    icon: CardsGreenIcon,
  },
];

function HomeBanner() {
  return (
    // <section className="flex-center relative mt-[43px] h-full max-h-[300px] w-full bg-[#117E7C] sm:rounded-[32px] md:mt-[77px]">
    //   <div className="flex-center z-[2] w-full">
    //     <div className="flex-center w-[25%] flex-col gap-[11px] md:gap-[32px] lg:gap-[64px]">
    //       {items.slice(0, 3).map((item, index) => (
    //         <div
    //           key={index}
    //           className={`flex-center ${index === 1 ? 'ml-[15px] lg:ml-[8rem]' : ''} h-[22px] w-[90px] cursor-pointer gap-[8px] rounded-[8px] border-[1px] border-[#E0E6F2] bg-white px-[16px] py-[4px] transition-all duration-500 hover:scale-107 md:h-[48px] md:w-[80%]`}
    //         >
    //           <Icon name={item.icon} sm />
    //           <p className="text-txt-500 text-center text-[8px] text-nowrap md:text-[14px] lg:text-[16px]">
    //             {item.text}
    //           </p>
    //         </div>
    //       ))}
    //     </div>
    //     <div className="h-[310px] w-[203px] md:h-[300px] md:w-[220px]">
    //       <Image
    //         src={BagImage}
    //         width={273}
    //         height={407}
    //         alt="bag-image"
    //         className="h-full w-full object-cover"
    //       />
    //     </div>
    //     <div className="flex-center w-[25%] cursor-pointer flex-col gap-[11px] md:gap-[32px] lg:gap-[64px]">
    //       {items.slice(3, 6).map((item, index) => (
    //         <div
    //           key={index}
    //           className={`flex-center ${index === 1 ? 'mr-[15px] lg:mr-[8rem]' : ''} h-[22px] w-[90px] cursor-pointer gap-[8px] rounded-[8px] border-[1px] border-[#E0E6F2] bg-white px-[16px] py-[4px] transition-all duration-500 hover:scale-107 md:h-[48px] md:w-[80%]`}
    //         >
    //           <Icon name={item.icon} sm />
    //           <p className="text-txt-500 text-center text-[8px] text-nowrap md:text-[14px] lg:text-[16px]">
    //             {item.text}
    //           </p>
    //         </div>
    //       ))}
    //     </div>
    //   </div>

    //   <div className="absolute flex w-full items-center justify-center">
    //     <div className="flex-center w-[45%] gap-0 sm:w-[70%] lg:w-[88%]">
    //       <Icon
    //         name={RoyalArrowRight}
    //         className="royal-arrow-icon mt-[25px] ml-[-5px] lg:mt-[50px]"
    //       />
    //       <Icon name={RoyalLines} className="w-full" />
    //       <Icon
    //         name={RoyalArrowRight}
    //         className="royal-arrow-icon mx-auto mr-[-5px] mb-[25px] rotate-[180deg] lg:mb-[50px]"
    //       />
    //     </div>
    //   </div>
    // </section>
    <>
      <section className="mt-[43px] flex h-[368px] w-full items-center bg-[#117E7C] px-[16px] pb-[10px] sm:rounded-[32px] md:mt-[77px] lg:h-full">
        <div className="relative grid h-full w-full grid-cols-1 place-items-center items-center justify-center">
          <div className="grid w-full grid-cols-2 items-start justify-center gap-[7px] p-[4px_16px] lg:items-center">
            <div className="flex-center z-3 flex-col gap-[7px] lg:gap-[64px]">
              {items.slice(0, 3).map((item, index) => (
                <InfoCard
                  key={index}
                  className={index === 1 ? '-mr-[40px] sm:-mr-[70px]' : ''}
                  variant="home"
                  icon={item.icon}
                  title={item.text}
                />
              ))}
            </div>

            <div className="flex-center z-3 flex-col gap-[7px] lg:gap-[64px]">
              {items.slice(3, 6).map((item, index) => (
                <InfoCard
                  key={index}
                  className={index === 1 ? '-ml-[40px] sm:-ml-[70px]' : ''}
                  variant="home"
                  icon={item.icon}
                  title={item.text}
                />
              ))}
            </div>
          </div>

          <div className="flex-center absolute right-0 left-0 w-full flex-col">
            <div className="flex-center relative w-full">
              <div className="absolute top-0 z-1 hidden w-[70%] items-center justify-center sm:w-[80%] lg:flex">
                <Icon name={RoyalArrowRight} className="royal-arrow-icon" />
                <Icon name={RoyalLines} className="w-full" />
                <Icon name={RoyalArrowRight} className="royal-arrow-icon mb-6 rotate-180" />
              </div>
              <div className="z-2 -mt-[50px] hidden h-[310px] w-full max-w-[203px] items-center justify-center md:h-[300px] md:max-w-[220px] lg:mt-0 lg:flex">
                <Image
                  width={273}
                  height={407}
                  alt="bag"
                  className="h-full w-full"
                  src={'/assets/img/bag.png'}
                />
              </div>
              <div className="z-2 -mt-[50px] flex h-[310px] w-full items-center justify-center lg:mt-0 lg:hidden">
                <Image
                  width={273}
                  height={407}
                  alt="bag"
                  className="h-full w-full object-contain"
                  src={"/assets/img/bag-mobile.png"}
                />
              </div>
            </div>
          </div>
          <div className="z-2 flex h-full w-full items-end justify-center">
            <p className="text-[18px] font-[800] text-white">هر لحظه با شما , هر جا که بخوای :)</p>
          </div>
        </div>
      </section>
      <RoyalLineDivider className="lg:hidden" />
    </>
  );
}

export default HomeBanner;
