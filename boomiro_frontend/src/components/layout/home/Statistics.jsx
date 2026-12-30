import Icon from '@/components/ui/icon';
import {
  CarYellowIcon,
  DottedLinesIcon,
  DottedLinesIconRight,
  HouseIcon2,
  LocationLargeWhiteIcon,
  MessangerIcon,
  TicketIcon,
} from '@/icons';
import Image from 'next/image';

const statistics = [
  { id: 1, title: 'اقامتگاه', count: '۴۵۰+' },
  { id: 2, title: 'تور موفق', count: '۲۰۰+' },
  { id: 3, title: 'راهنمای تور', count: '۳۵۰+' },
  { id: 4, title: 'مشتری وفادار', count: '۱۱۵۰+' },
];

function Statistics({ stats }) {
  console.log('Stats :', stats);

  return (
    <section className="mt-[16px] grid w-full grid-cols-1 items-center gap-[70px] px-[24px] lg:mt-12 lg:grid-cols-2 lg:px-0">
      {/* STATISTICS CARDS  */}

      {/* DESKTOP  */}
      <div className="relative hidden w-full items-center justify-center lg:flex">
        <div className="relative">
          <div className="z-2 grid w-full grid-cols-2 gap-[35px] pb-[10px]">
            {stats?.map((stat, index) => (
              <div
                key={index}
                className="flex-center z-2 h-[150px] w-[220px] shrink-0 flex-col gap-[8px] rounded-[30px] border border-[rgba(25,24,37,0.10)] bg-white shadow-[0_4px_20px_0_rgba(0,0,0,0.16)] transition-all duration-300 hover:scale-105"
              >
                <p className="text-brand-primary text-[40px] font-[700]">
                  {`${stat.count}${stat.suffix}`}
                </p>
                <p className="text-[18px] font-[600] text-[#A8A8A8]">{stat.title}</p>
              </div>
            ))}
          </div>
          <div className="flex-center absolute top-0 h-full w-full">
            <div className="bg-brand-primary flex-center h-[112px] w-[112px] rotate-[-7.214deg] rounded-full p-[32px] shadow-[0_385px_108px_0_rgba(0,0,0,0.00),0_246px_99px_0_rgba(0,0,0,0.00),0_139px_83px_0_rgba(0,0,0,0.01),0_62px_62px_0_rgba(0,0,0,0.02),0_15px_34px_0_rgba(0,0,0,0.03),0_0_0_0_rgba(0,0,0,0.03)]">
              <Icon name={TicketIcon} className="icon-48" />
            </div>
          </div>
        </div>
      </div>
      {/* MOBILE  */}
      <div className="flex items-center justify-center lg:hidden">
        <div className="grid w-full grid-cols-2 place-items-center items-center justify-center gap-x-[20px] gap-y-[21px] md:w-[70%] lg:hidden">
          {stats?.map((stat, index) => (
            <div
              key={index}
              className="flex-center w-full max-w-[186px] flex-col gap-[4px] rounded-[16px] border border-[#083F3E] bg-[#F9FBFC] p-[16px] transition-all duration-300 hover:scale-105"
            >
              <p className="text-brand-primary text-[24px] font-[600]">
                {`${stat.count}${stat.suffix}`}
              </p>
              <p className="text-[16px] font-[600] text-[#A8A8A8]">{stat.title}</p>
            </div>
          ))}
        </div>
      </div>
      {/* SECOND PART  */}
      <div className="flex-center w-full">
        <div className="grid h-full w-full grid-cols-2 place-items-end items-center justify-end gap-[10px] select-none sm:w-[60%] lg:w-full">
          {/* RIGHT IMAGES  */}
          <div className="flex h-full flex-col items-center justify-center gap-[36px]">
            {/* FIRST_TOP_RIGHT_IMAGE  */}
            <div className="flex-center relative h-full w-full flex-col">
              {/* ICON_TOP_RIGHT_IMAGE (just change position) */}
              <div className="bg-brand-secondary flex-center absolute top-0 h-[45px] w-[45px] shrink-0 gap-[10px] rounded-full p-[10px] shadow-[0_35px_10px_0_rgba(140,140,140,0.00),0_22px_9px_0_rgba(140,140,140,0.01),0_13px_8px_0_rgba(140,140,140,0.05),0_6px_6px_0_rgba(140,140,140,0.09),0_1px_3px_0_rgba(140,140,140,0.10)] xl:-top-12">
                <Icon name={MessangerIcon} className="icon-white icon-20" />
              </div>

              {/* IMAGE_TOP_RIGHT  */}
              <div className="h-[83px] max-h-[146px] w-[118px] max-w-[210px] rounded-[19px] md:h-full md:w-full">
                <Image
                  src={'/assets/img/background/bg-statistics1.png'}
                  alt="image 1"
                  height={146}
                  width={210}
                  className="h-full w-full rounded-[19px] object-cover"
                />
              </div>
            </div>
            {/* SECOND_TOP_RIGHT_IMAGE  */}
            <div className="flex-center relative h-full w-full">
              <div className="absolute -top-8 -right-15 z-1 hidden flex-col items-center justify-end gap-0 xl:flex">
                <div className="flex-center flex-col">
                  <Icon name={HouseIcon2} className="icon-35" />
                  <Icon name={DottedLinesIconRight} />
                </div>
              </div>
              <div className="z-2 h-[127px] max-h-[228px] w-[138px] max-w-[210px] rounded-[30px] md:h-full md:w-full">
                <Image
                  width={210}
                  height={228}
                  alt="statistics image 2"
                  src={'/assets/img/background/bg-statistics2.png'}
                  className="h-full w-full rounded-[30px] object-cover"
                />
              </div>
            </div>
          </div>

          {/* LEFT IMAGES  */}
          <div className="flex-center h-full flex-col gap-[20px]">
            <div className="flex-center relative flex-col gap-0">
              {/* ICON_LEFT  */}
              <div className="absolute -top-20 right-12 z-1 hidden flex-col items-center justify-start xl:flex">
                <div className="flex flex-col items-start justify-center gap-0">
                  <Icon name={CarYellowIcon} className="icon-35 -mb-3" />
                  <Icon name={DottedLinesIcon} />
                </div>
              </div>
              <div className="flex-center relative z-2 h-[134px] max-h-[237px] w-[155px] max-w-[210px] rounded-[30px] md:h-full md:w-full">
                <Image
                  height={237}
                  width={210}
                  alt="statistics image 3"
                  src={'/assets/img/background/bg-statistics3.png'}
                  className="h-full w-full rounded-[30px] object-cover"
                />
              </div>
            </div>
            <div className="bg-brand-primary flex-center h-[45px] w-[45px] shrink-0 rounded-full p-[10px] shadow-[0_34px_10px_0_rgba(140,140,140,0.00),0_22px_9px_0_rgba(140,140,140,0.01),0_12px_7px_0_rgba(140,140,140,0.05),0_6px_6px_0_rgba(140,140,140,0.09),0_1px_3px_0_rgba(140,140,140,0.10)]">
              <Icon name={LocationLargeWhiteIcon} className="icon-white icon-20" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Statistics;
