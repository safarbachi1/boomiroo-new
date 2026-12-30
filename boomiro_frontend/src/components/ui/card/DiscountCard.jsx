import Image from 'next/image';
import { FlipDate } from '../fliper';
import Icon from '../icon';
import { DotIcon } from '@/icons';
import { Button } from '../button';

function DiscountCard({ discount }) {
  const targetDate = new Date();
  targetDate.setHours(targetDate.getHours() + discount?.hours_left);

  return (
    <div className="flex-center h-[146px] w-full rounded-[16px] bg-white p-[12px_11px] lg:w-[500px]">
      <div className="flex w-full items-center gap-[10px]">
        <div className="flex-center relative h-[122px] w-full rounded-[16px] sm:w-[30%]">
          <Image
            src={discount?.accommodation?.main_image}
            alt="discount accommodation"
            fill
            className="h-full w-full rounded-[16px] object-cover"
          />
          <span className="flex-center bg-error-500 absolute top-[12px] right-[12px] h-[25px] rounded-[4px] p-[0px_8px] text-nowrap">
            <p className="text-[12px] text-nowrap text-white lg:text-[12px] lg:font-[600]">
              ٪{discount?.percent} تخفیف
            </p>
          </span>
        </div>
        <div className="hidden h-full w-[70%] flex-col justify-center gap-[14px] sm:flex">
          <div className="flex w-full items-center justify-around">
            <h2 className="text-one-line overflow-hidden text-right text-[10px] font-[500] text-nowrap overflow-ellipsis text-[#353535] lg:text-[12px] lg:font-[600]">
              {discount?.accommodation?.name}
            </h2>
            <FlipDate targetDate={targetDate} idPrefix={`flip-${discount?.id}`} />
          </div>
          <div className="flex w-[90%] items-center justify-start gap-[8px]">
            <p className="text-[10px] text-nowrap text-[#717171] lg:text-[12px]">
              {discount?.accommodation?.province},{discount?.accommodation?.city}
            </p>
            <Icon name={DotIcon} />
            <p className="text-[10px] text-nowrap text-[#717171] lg:text-[12px]">۳ اتاق</p>
            <Icon name={DotIcon} />
            <p className="text-[10px] text-nowrap text-[#717171] lg:text-[12px]">
              {discount?.accommodation?.standard_capacity} نفر پایه{' '}
              {discount?.accommodation?.max_capacity > discount?.accommodation?.standard_capacity
                ? `+ ${Number(discount?.accommodation?.max_capacity - discount?.accommodation?.standard_capacity)} نفر اضافه`
                : null}
            </p>
          </div>
          <div className="flex w-full items-center justify-center gap-[15px] text-nowrap">
            <p className="w-[50%] text-right text-[10px] text-[#717171] lg:text-[12px]">
              قیمت :{' '}
              <span className="text-brand-secondary font-[600]">
                {Number(discount?.accommodation?.price).toLocaleString('fa-IR')}
              </span>{' '}
              تومان به ازای هر شب
            </p>
            <Button
              icon="both"
              className="w-[50%] sm:w-[50%] lg:h-[40px] lg:w-[50%] xl:h-[40px] xl:w-[40%]"
            >
              <p className="text-[12px] text-white"> مشاهده و رزرو</p>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DiscountCard;
