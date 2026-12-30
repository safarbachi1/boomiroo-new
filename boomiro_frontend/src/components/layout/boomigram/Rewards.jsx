'use client';
import { useState } from 'react';
import Image from 'next/image';

import Icon from '@/components/ui/icon';
import { InfoIcon } from '@/icons';

export default function Rewards({ storyRewards, postRewards }) {
  const [contentType, setContentType] = useState('post');

  const handleChangeContentType = type => {
    setContentType(type);
  };

  return (
    <div className="text-txt-900 relative mt-10 min-h-147.25">
      <div className="h-auto rounded-2xl bg-[#8ED5D4] px-5.75 py-4.5 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)] xl:h-21.75">
        {/* <div className="flex h-full flex-col justify-between gap-4.25 xl:flex-row xl:items-center xl:gap-1"> */}
        <div className="grid grid-cols-1 xl:grid-cols-3 w-full ">
          <div className="flex flex-wrap items-center gap-1 sm:flex-nowrap col-span-2">
            <h4 className="text-2xl font-semibold text-nowrap md:text-[28px]">جایزه چیه؟</h4>
            <p className="text-sm font-semibold sm:text-xl sm:text-nowrap md:text-xl">
              ویدئو های منتخب به ازای بازدید در پیج بومیرو اعتبار سفر میگیرن.
            </p>
          </div>
          <div className="flex w-full items-center justify-end gap-4.25 xl:w-auto xl:gap-2">
            <button
              onClick={() => handleChangeContentType('post')}
              className={`${contentType === 'post' ? 'bg-brand-primary text-white' : 'bg-[#F3F3F3] text-[#D3DBE0]'} h-12 w-40.5 cursor-pointer rounded-[8px] px-4 py-1 text-sm font-normal`}
            >
              پست اینستاگرام
            </button>
            <button
              onClick={() => handleChangeContentType('story')}
              className={`${contentType === 'story' ? 'bg-brand-primary text-white' : 'bg-[#F3F3F3] text-[#D3DBE0]'} h-12 w-40.5 cursor-pointer rounded-[8px] px-4 py-1 text-sm font-normal`}
            >
              استوری اینستاگرام
            </button>
          </div>
        </div>
      </div>
      <div className="relative -mt-1.5 h-auto w-full rounded-b-4xl shadow-[0_4px_15px_0_rgba(0,0,0,0.10)]">
        {/* <RewardBG className="absolute inset-0 z-0 mx-auto scale-[100.7%] rounded-b-4xl" /> */}
        <Image
          src={"/assets/img/boomigram/reward-bg.png"}
          alt="reward background"
          fill
          className="absolute inset-0 z-0 mx-auto rounded-b-4xl object-cover"
        />
        <div className="relative z-1 flex h-full flex-col gap-7.5 px-4 py-7 leading-normal font-semibold sm:text-xl md:p-7.75 md:text-2xl">
          {/* post awards */}
          {contentType === 'post' && (
            <>
              {postRewards?.data?.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span>{item?.level_label}</span>
                  <span>{item?.prize_amount}</span>
                </div>
              ))}
            </>
          )}
          {/* story awards */}
          {contentType === 'story' && (
            <>
              {storyRewards?.data?.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span>{item?.level_label}</span>
                  <span>{item?.prize_amount}</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
      <div className="mt-6 flex w-full items-center justify-start gap-2.25">
        <Icon name={InfoIcon} />
        <p className="w-full text-[16px] font-semibold md:text-lg">
          تعداد بازدید ویدئو به مدت یک هفته شمارش میشود.بازدیدهای فیک توسط کارشناسان شناسایی و رد
          میشوند.
        </p>
      </div>
    </div>
  );
}
