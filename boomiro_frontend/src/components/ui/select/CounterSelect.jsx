'use client';

import { useState } from 'react';
import Icon from '../icon';
import { Select, SelectContent, SelectTrigger, SelectValue } from '../shadcn/select';
import { UsersIcon } from '@/icons';

function CounterSelect({ placeholder, triggerIcon }) {
  const [counter, setCounter] = useState(1);
  const [counter2, setCounter2] = useState(1);

  return (
    <Select>
      <SelectTrigger className="h-[32px] w-auto rounded-[16px] sm:h-[40px]">
        <div className="flex-center text-txt-500 gap-[5px]">
          <SelectValue placeholder="تعداد نفرات" />
          <Icon name={UsersIcon} className="icon-txt-500" />
        </div>
      </SelectTrigger>
      <SelectContent className="h-[150px] w-full">
        <div className="flex flex-col items-center gap-[10px]">
          <p className="w-full text-right text-[12px] text-[#717171]">تعداد بزرگسال</p>
          <div className="flex-center gap-[8px]">
            <button
              className="flex-center h-[24px] w-[24px] cursor-pointer bg-[#505050]"
              onClick={() =>
                setCounter(prevState => {
                  if (counter > 1) {
                    return prevState - 1;
                  } else return 1;
                })
              }
            >
              <p className="text-center text-[30px] text-white">-</p>
            </button>
            <p className="text-center text-[16px] leading-[180%] text-[#353535]">{counter}</p>
            <button
              className="flex-center h-[24px] w-[24px] cursor-pointer bg-[#505050]"
              onClick={() =>
                setCounter(prevState => {
                  return prevState + 1;
                })
              }
            >
              <p className="text-center text-[30px] text-white">+</p>
            </button>
          </div>
        </div>
        <div className="mt-[16px] flex flex-col items-center gap-[10px]">
          <p className="w-full text-right text-[12px] text-[#717171]">تعداد کودک (زیر ۶ سال)</p>
          <div className="flex-center gap-[8px]">
            <button
              className="flex-center h-[24px] w-[24px] cursor-pointer bg-[#505050]"
              onClick={() =>
                setCounter2(prevState => {
                  if (counter2 > 1) {
                    return prevState - 1;
                  } else return 1;
                })
              }
            >
              <p className="text-center text-[30px] text-white">-</p>
            </button>
            <p className="text-center text-[16px] leading-[180%] text-[#353535]">{counter2}</p>
            <button
              className="flex-center h-[24px] w-[24px] cursor-pointer bg-[#505050]"
              onClick={() =>
                setCounter2(prevState => {
                  return prevState + 1;
                })
              }
            >
              <p className="text-center text-[30px] text-white">+</p>
            </button>
          </div>
        </div>
      </SelectContent>
    </Select>
  );
}

export default CounterSelect;
