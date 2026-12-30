'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/shadcn/avatar';
import { formatPersianNumber } from '@/lib/client/convertors';

import Image from 'next/image';

function AboutHost({ name, avatar, registeredAt, rate, timeAvg, active, bio }) {
  const informations = [
    {
      title: 'تعداد اقامتگاه های فعال ',
      value: `${active} اقامتگاه`,
    },
    {
      title: 'میانگین زمان پاسخگویی',
      value: timeAvg,
    },
    {
      title: 'میزان تایید رزرو',
      value: rate,
    },
  ];
  return (
    <section
      id="about-host"
      className="flex-center mt-[44px] h-full w-full flex-col gap-[36px] rounded-[12px] border border-[#E0E6F2] bg-white p-[24px]"
    >
      {/* Card Header  */}
      <div className="flex-between w-full border-b border-b-[#e0e6f2] pb-[20px]">
        <div className="flex-center gap-[12px]">
          <div className="flex-center flex-col gap-[4px]">
            <p className="self-stretch text-right text-[20px] font-[600] text-[#000]">{name}</p>
            <p className="text-center text-[14px] text-[#000]">بومبان بومیرو از {registeredAt}</p>
          </div>
        </div>
        <Avatar className="flex-center !h-[80px] !w-[80px]">
          <AvatarImage src={avatar} />
          <AvatarFallback>
            <Image
              src={"/assets/img/avatar-default.png"}
              width={80}
              height={80}
              className="h-full w-full object-cover"
              alt="avatar"
            />
          </AvatarFallback>
        </Avatar>
      </div>
      {/* Card Body  */}
      <div className="flex-center w-full flex-col gap-[15px]">
        {bio ? (
          <div className="flex w-full flex-col items-start justify-start">
            <h2 className="self-stretch text-right text-[16px] font-[600] text-[#000]">
              درباره بومبان :
            </h2>
            <p className="self-stretch text-right text-[#000]">{bio}</p>
          </div>
        ) : null}
        <div className="flex w-full flex-col items-center justify-center text-nowrap md:flex-row md:justify-between">
          {informations.map((info, index) => (
            <p
              key={index}
              className="self-stretch text-right text-[14px] font-[600] text-[#000]"
            >{`${info.title} : ${info.value}`}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AboutHost;
