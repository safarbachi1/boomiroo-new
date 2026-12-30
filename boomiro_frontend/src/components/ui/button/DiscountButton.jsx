'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../shadcn/dialog';
import Icon from '../icon';
import { CloseCircleIcon, GalleryIcon, PercentageIcon } from '@/icons';
import { Input } from '../shadcn/input';
import { calculatePriceAccom } from '@/lib/server/actions/reservation';
import { groupByField } from '@/lib/utils';
import toast from 'react-hot-toast';
import { usePublicStore } from '@/app/store/publicStore';
import { useParams } from 'next/navigation';
import { SpinLoading } from '../loading';
import http from '@/app/api/axiosInstance';
import { getToken } from '@/lib/server/actions/cookies';

function DiscountButton({
  setReceipt,
  checkin,
  checkout,
  adultsCount,
  babysCount,
  type,
  setSamePrices,
  tourId,
}) {
  const [showDiscountInput, setShowDiscountInput] = useState(false);
  const [applied, setApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const roomId = usePublicStore(state => state.roomId);
  const accomDate = usePublicStore(state => state.accomDate);
  const params = useParams();

  const handleApplyDiscount = async () => {
    setLoading(true);

    if (type === 'tour') {
      // Handle tour discount
      console.log('🎫 Applying tour discount code:', text);

      try {
        const token = await getToken();
        if (!token) {
          toast.error('برای اعمال کد تخفیف ابتدا وارد حساب کاربری خود شوید!');
          setLoading(false);
          return;
        }

        const payload = {
          guests: Number(adultsCount + babysCount),
          babys_count: babysCount,
          adults_count: adultsCount,
          tour_id: tourId || params.id,
          discount_code: text,
        };

        console.log('🎫 Tour discount payload:', payload);

        const response = await http({
          url: `/Tour/invoice`,
          method: 'POST',
          data: payload,
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        console.log('🎫 Tour discount response:', response.data);

        if (response.data) {
          setReceipt(response.data);
          setLoading(false);
          setShowDiscountInput(false);
          setApplied(true);
          toast.success('کد تخفیف با موفقیت اعمال شد.');
        } else {
          throw new Error('Invalid response format');
        }
      } catch (error) {
        console.log('💥 Error applying tour discount code:', error);
        setLoading(false);
        if (error.response?.status === 422) {
          toast.error('کد تخفیف شما نادرست است');
        } else {
          toast.error('مشکلی در برقراری ارتباط با سرور پیش آمده است');
        }
      }
    } else {
      // Handle accommodation discount (existing logic)
      const payload = {
        checkin,
        checkout,
        guests: Number(adultsCount + babysCount),
        babys_count: babysCount,
        adults_count: adultsCount,
        discount_code: text,
        ...(type === 'ecolodge' ? { room_id: roomId } : { accommodation_id: params.id }),
      };

      const { calcRes, calcErr } = await calculatePriceAccom(payload);

      if (calcRes) {
        const groupPrices = groupByField(calcRes.bill.nights, 'price_after_discount');
        setSamePrices(groupPrices);
        setReceipt(calcRes);
        setLoading(false);
        setShowDiscountInput(false);
        setApplied(true);
        toast.success('کد تخفیف با موفقیت اعمال شد.');
      } else if (calcErr) {
        console.log('Error applying the discount code :', calcErr);
        setLoading(false);
        if (calcErr.status === 422) {
          toast.error('کد تخفیف شما نادرست است');
        } else {
          toast.error(calcErr.message || 'مشکلی در برقراری ارتباط با سرور پیش آمده است');
        }
      }
    }
  };

  const handleCalcPrice = async () => {
    if (type === 'tour') {
      try {
        const token = await getToken();

        const payload = {
          guests: Number(adultsCount + babysCount),
          babys_count: babysCount,
          adults_count: adultsCount,
          tour_id: tourId || params.id,
        };

        const response = await http({
          url: `/Tour/invoice`,
          method: 'POST',
          data: payload,
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        if (response.data) {
          setReceipt(response.data);
          setShowDiscountInput(false);
          setApplied(false);
          setText('');
        } else {
          throw new Error('Invalid response format');
        }
      } catch (error) {
        toast.error('مشکلی در برقراری ارتباط با سرور پیش آمده است');
      }
    } else {
      // Handle accommodation discount (existing logic)
      if (!accomDate?.[0] || !accomDate?.[1]) return;

      const checkin = accomDate[0].format('YYYY-MM-DD');
      const checkout = accomDate[1].format('YYYY-MM-DD');
      const guests = Number(adultsCount + babysCount);

      const payload = {
        checkin,
        checkout,
        guests,
        babys_count: babysCount,
        adults_count: adultsCount,
        ...(type === 'ecolodge' ? { room_id: roomId } : { accommodation_id: params.id }),
      };

      const { calcRes, calcErr } = await calculatePriceAccom(payload);

      if (calcRes) {
        const groupPrices = groupByField(calcRes.bill.nights, 'price_after_discount');
        setSamePrices(groupPrices);
        setReceipt(calcRes);
        setApplied(false);
        setText('');
      } else if (calcErr) {
        toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
      }
    }
  };
  return (
    <>
      {applied ? (
        <div className="flex w-full flex-col items-center justify-center gap-1">
          <p className="text-success-500 mt-[10px] self-stretch text-right text-[14px]">
            کد تخفیف با موفقیت اعمال شد.
          </p>
          <button
            className="text-error-500 mt-[10px] cursor-pointer self-stretch text-right text-[14px]"
            onClick={() => handleCalcPrice()}
          >
            حذف کد تخفیف
          </button>
        </div>
      ) : (
        <button
          className="text-brand-primary mt-[10px] cursor-pointer self-stretch text-right text-[14px]"
          onClick={setShowDiscountInput}
        >
          + کد تخفیف دارم
        </button>
      )}

      <Dialog open={showDiscountInput} onOpenChange={setShowDiscountInput}>
        <DialogContent className="mt-[15px] flex h-auto w-[90%] min-w-[90%] flex-col items-center justify-start rounded-[32px] py-[10px] lg:w-[60%] lg:min-w-[60%] xl:w-[40%] xl:min-w-[40%]">
          <DialogHeader className="flex-center">
            <DialogTitle className="hidden"></DialogTitle>
            <div className="masked-icon absolute top-[-30px] h-[70px] w-[70px]">
              <Icon name={PercentageIcon} className="icon-login icon-white" />
            </div>
          </DialogHeader>
          <div className="flex-center w-[90%] flex-col">
            <div className="flex-between w-full border-b border-b-[#d9d9d9] pb-[20px]">
              <p className="text-right text-[24px] font-[600] text-[#353535]">کد تخفیف</p>

              <button
                className="flex-center masked-icon h-[35px] w-[40px] cursor-pointer self-end"
                onClick={() => setShowDiscountInput(false)}
              >
                <Icon name={CloseCircleIcon} />
              </button>
            </div>
            <div className="flex-center mt-[20px] w-full flex-col gap-[22px]">
              <p className="self-stretch text-right text-[20px] font-[600] text-[#353535]">
                کد تخفیف خود را وارد کنید
              </p>
              <div className="flex-center w-[50%] flex-col gap-[32px]">
                <Input value={text} onChange={e => setText(e.target.value)} />
                <button
                  className="flex-center bg-brand-primary h-[41px] w-[60%] cursor-pointer rounded-[8px] p-[20px] text-[16px] text-nowrap text-white"
                  onClick={handleApplyDiscount}
                >
                  {loading ? (
                    <SpinLoading className="!h-[20px] !w-[20px] border-4 border-white md:!h-[30px] md:w-[30px] lg:!h-[36px] lg:!w-[36px]" />
                  ) : (
                    'اعمال کد'
                  )}
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default DiscountButton;
