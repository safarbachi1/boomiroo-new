'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/shadcn/avatar';

import Image from 'next/image';
import { useState } from 'react';

function Introductions({ text, avatar, name, hostName, reservationsCount }) {
  const [showFull, setShowFull] = useState(false);

  const handleToggleText = () => setShowFull(prev => !prev);

  const shortText = text?.slice(0, 350); // یا هر طول دلخواه
  return (
    <section
      id="introductions"
      className="flex-center h-full w-full flex-col gap-[36px] rounded-[12px] border border-[#E0E6F2] bg-white p-[24px]"
    >
      {/* Card Header  */}
      <div className="flex-between w-full">
        <div className="flex-center gap-[12px]">
          <Avatar className="flex-center !h-[60px] !w-[60px] md:!h-[80px] md:!w-[80px]">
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
          <div className="flex-center flex-col gap-[4px] text-nowrap">
            <p className="self-stretch text-right text-[14px] font-[600] text-[#000] md:text-[20px]">
              {name}
            </p>
            <p className="self-stretch text-right text-[12px] font-[600] text-[#000] md:text-[14px]">
              بومبان {hostName}
            </p>
          </div>
        </div>
        {reservationsCount > 50 ? (
          <div className="flex-center bg-success-100 rounded-[4px] p-[8px] text-nowrap">
            <p className="text-center text-[12px] text-[#000] md:text-[16px]">
              {reservationsCount} رزرو موفق
            </p>
          </div>
        ) : null}
      </div>
      {/* Card Body  */}
      <div className="flex-start w-full max-w-[796px]">
        <p className="self-stretch text-justify text-[14px] leading-[30px] md:text-[16px]">
          {showFull ? text : shortText}
          {text?.length > shortText?.length && !showFull && ' ... '}
          {text?.length > shortText?.length && (
            <span className="text-brand-primary mr-[4px] cursor-pointer" onClick={handleToggleText}>
              {showFull ? 'بستن' : 'ادامه مطلب'}
            </span>
          )}
        </p>
      </div>
    </section>
  );
}

export default Introductions;
