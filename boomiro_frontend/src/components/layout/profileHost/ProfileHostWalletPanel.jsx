'use client';

import { usePublicStore } from '@/app/store/publicStore';
import { Button } from '@/components/ui/button';
import Icon from '@/components/ui/icon';
import { CustomInput } from '@/components/ui/input';
import { SpinLoading } from '@/components/ui/loading';
import { Input } from '@/components/ui/shadcn/input';
import { CustomDialog } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import Image from 'next/image';
import { EditIcon, WalletWithdraw, WalletIconV2 } from '@/icons';
import { createNewChat } from '@/lib/server/actions/chat';
import { getToken } from '@/lib/server/actions/cookies';
import { applyGiftCode } from '@/lib/server/actions/general';
import { getUserProfile } from '@/lib/server/actions/profile';
import { increaseWalletAmount } from '@/lib/server/actions/profile';
import { redirect } from 'next/dist/server/api-utils';
import { useState } from 'react';
import toast from 'react-hot-toast';

const walletCredits = [
  {
    amount: 100000,
  },
  {
    amount: 200000,
  },
  {
    amount: 300000,
  },
];
const paymentGateways = [
  {
    value: 'sep',
    image: '/assets/img/payment/sep.png',
    name: 'بانک سامان (سپ)',
  },
  {
    value: 'mellat',
    image: '/assets/img/payment/behpardakht.jpeg',
    name: 'به‌پرداخت ملت',
  },
  {
    value: 'sadad',
    image: '/assets/img/payment/sadad.jpg',
    name: 'سداد',
  },
];
function ProfileHostWalletPanel({ walletAmount }) {
  const formatNumber = num => {
    const value = Number(num);
    return isNaN(value) ? '0' : value.toLocaleString('fa-IR');
  };

  const [amount, setAmount] = useState('');
  const [code, setCode] = useState('');
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [openPurchase, setOpenPurchase] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState('mellat');
  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const [isApplying, setIsApplying] = useState(false);

  const handleWithdraw = async () => {
    if (!amount || amount <= 0) {
      toast.error('لطفا مبلغ معتبری وارد کنید');
      return;
    }

    const withdrawAmount = Number(amount);

    // Check withdraw amount
    if (withdrawAmount > walletAmount) {
      toast.error('مبلغ درخواستی بیشتر از موجودی کیف پول است');
      return;
    }

    const chatInfo = {
      receiver_id: 0,
      receiver_type: 'admin',
      message: `مبلغ درخواستی برای برداشت از کیف پول: ${withdrawAmount} تومان`,
      reservation_id: 0,
      topic: 'financial',
    };

    const token = await getToken();
    setIsWithdrawing(true);
    const { createChatRes, createChatErr } = await createNewChat(token, chatInfo);
    if (createChatRes) {
      toast.success('درخواست برداشت از حساب با موفقیت ارسال شد');
      setAmount(''); // Clear the input
    } else if (createChatErr) {
      toast.error('مشکلی در ثبت درخواست به وجود آمده');
    }
    setIsWithdrawing(false);
  };

  // Validate amount before opening dialog
  const handleOpenPurchaseDialog = () => {
    const purchaseAmount = Number(amount);
    if (!amount || purchaseAmount <= 0) {
      toast.error('لطفا مبلغ معتبری وارد کنید');
      return;
    }
    setOpenPurchase(true);
  };

  const handlePurchaseMoney = async () => {
    const purchaseAmount = Number(amount);
    const token = await getToken();

    if (!token) {
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید');
      return;
    }

    setIsPurchasing(true);
    const { success, walletPayRes, walletPayErr } = await increaseWalletAmount(
      token,
      purchaseAmount,
      selectedGateway,
    );

    if (success && walletPayRes) {
      if (walletPayRes.ok && walletPayRes.payment_url) {
        // Redirect to payment gateway
        window.location.href = walletPayRes.payment_url;
      } else {
        toast.error('مشکلی در ایجاد درخواست پرداخت پیش آمده');
      }
    } else if (walletPayErr) {
      toast.error(
        typeof walletPayErr === 'string' ? walletPayErr : 'مشکلی در افزایش اعتبار پیش آمده',
      );
    }

    setIsPurchasing(false);
    setOpenPurchase(false);
    setAmount('');
  };

  const handleApplyCode = async () => {
    if (!code) {
      toast.error('لطفا ابتدا کد هدیه خود را وارد نمایید.');
      return;
    }

    const token = await getToken();
    if (!token) {
      redirect('/');
    }

    const { getRes, getErr } = await getUserProfile(token);
    if (getRes) {
      setIsApplying(true);
      const { giftRes, giftErr } = await applyGiftCode(token, code);
      if (giftRes) {
        toast.success('کد هدیه شما با موفقیت اعمال شد.');
      }

      if (giftErr) {
        toast.error(
          typeof giftErr.message === 'string' ? giftErr.message : JSON.stringify(giftErr.message),
        );
      }
    } else if (getErr) {
      redirect('/');
    }
    setIsApplying(false);
  };

  return (
    <div className="bg-back-100 flex w-full flex-col gap-[16px] self-stretch rounded-[16px] p-[24px] md:p-[20px_17px]">
      {/* WALLET  */}
      <div className="wallet-texture flex-center h-[126px] w-full self-stretch rounded-[16px] md:h-[60px]">
        <div className="flex w-full flex-col-reverse items-center gap-[8px] p-[8px] md:flex-row md:justify-between md:gap-0 lg:w-[90%] xl:p-[16px]">
          <p className="text-right text-sm font-[600] text-white lg:text-base xl:text-[18px]">
            موجودی کیف پول
          </p>
          <p className="md:balance-amount text-right text-[24px] font-[600] text-white md:text-sm lg:text-base xl:text-[18px]">
            {isNaN(Number(walletAmount)) ? '0' : Number(walletAmount).toLocaleString('fa-IR')} تومان
          </p>
        </div>
      </div>

      {/* AMOUNTS  */}
      <div className="flex-start w-full gap-[8px]">
        {walletCredits.map((item, index) => (
          <button
            key={index}
            className="flex-center h-[40px] w-1/3 cursor-pointer rounded-[8px] border border-[#D7D7D7] bg-white transition-all duration-200 hover:bg-white/20 hover:shadow-sm lg:h-[48px]"
            onClick={() => setAmount(item.amount)}
          >
            <p className="text-right text-sm font-[600] text-[#353535] sm:text-base md:text-xs lg:text-sm xl:text-[16px]">
              {Number(item.amount).toLocaleString('fa-IR')} تومان
            </p>
          </button>
        ))}
      </div>

      <div className="flex-center w-full rounded-[12px] border border-[#D7D7D7] bg-white py-[4px] transition-all duration-200 hover:shadow-sm lg:py-[8px]">
        <Input
          placeholder="مبلغ موردنظر خود را وارد کنید..."
          className="border-0 shadow-none placeholder:text-[#AEAEAE] focus-visible:border-0 focus-visible:ring-0"
          value={amount}
          onChange={e => setAmount(e.target.value)}
        />
      </div>
      <div className="grid w-full grid-cols-2 gap-[8px]">
        <button
          className="bg-brand-primary flex-center hover:bg-brand-primary/98 h-[40px] w-full cursor-pointer rounded-[8px] p-[4px_16px] transition-all duration-100 hover:shadow-sm lg:h-[48px]"
          onClick={handleOpenPurchaseDialog}
        >
          <p className="text-center text-[16px] text-white">افزایش اعتبار</p>
        </button>
        <button
          className="flex-center border-brand-primary h-[40px] w-full cursor-pointer rounded-[8px] border bg-white p-[4px_16px] transition-all duration-100 hover:bg-white/40 hover:shadow-sm disabled:opacity-50 lg:h-[48px]"
          onClick={handleWithdraw}
          disabled={isPurchasing || isWithdrawing}
        >
          {isWithdrawing ? (
            <SpinLoading className="border-brand-primary !h-[20px] !w-[20px] border-3 md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
          ) : (
            <p className="text-brand-primary text-center text-[16px]">برداشت از کیف پول</p>
          )}
        </button>
      </div>

      <div className="mt-[10px] flex flex-col items-start justify-start gap-[8px]">
        <p className="text-txt-900 text-right text-[16px] font-[600]">کد هدیه</p>
        <div className="flex-center w-full gap-[14px]">
          <div className="flex-center w-[50%] rounded-[12px] border border-[#D7D7D7] bg-white py-[4px] transition-all duration-200 hover:shadow-sm lg:py-[8px]">
            <Input
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="کد هدیه"
              className="border-0 shadow-none placeholder:text-[#AEAEAE] focus-visible:border-0 focus-visible:ring-0"
            />
          </div>
          <button
            className="bg-brand-primary flex-center hover-btn-primary h-[40px] w-[50%] rounded-[8px] p-[4px_16px] lg:h-[48px]"
            onClick={handleApplyCode}
          >
            {isApplying ? (
              <SpinLoading className="!h-[30px] !w-[30px] border-4 border-white" />
            ) : (
              <p className="text-center text-[16px] text-white">اعمال کد</p>
            )}
          </button>
        </div>
      </div>

      {/* Purchase Dialog */}
      <CustomDialog
        open={openPurchase}
        setOpen={setOpenPurchase}
        headerIcon={WalletIconV2}
        hasCloseIcon={false}
      >
        <div className="flex-center my-4 flex-col gap-6 sm:my-6">
          <p className="text-sm font-[600] sm:text-base">افزایش اعتبار</p>
          <p className="text-sm sm:text-base">مبلغ انتخاب شده: {formatNumber(amount || 0)} تومان</p>
          <RadioGroup
            value={selectedGateway}
            onValueChange={setSelectedGateway}
            className="grid grid-cols-3 gap-1"
          >
            {paymentGateways.map(gateway => (
              <div key={gateway.value} className="flex flex-col items-center gap-2">
                <div className="border-input relative rounded-xl border">
                  <Image
                    src={gateway.image}
                    alt={gateway.name}
                    width={80}
                    height={64}
                    className="h-12 w-16 rounded-md border object-contain p-1 sm:h-16 sm:w-20"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value={gateway.value} id={`gateway-${gateway.value}`} dir="rtl" />
                  <label
                    htmlFor={`gateway-${gateway.value}`}
                    className="cursor-pointer text-xs font-medium text-gray-700 sm:text-sm"
                  >
                    {gateway.name}
                  </label>
                </div>
              </div>
            ))}
          </RadioGroup>
          <div className="flex-center gap-1 sm:gap-4">
            <Button
              variant="outlined"
              className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
              onClick={() => setOpenPurchase(false)}
            >
              انصراف
            </Button>
            <Button
              className="bg-brand-primary !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
              onClick={handlePurchaseMoney}
              disabled={isPurchasing}
            >
              {!isPurchasing ? (
                'تایید'
              ) : (
                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
              )}
            </Button>
          </div>
        </div>
      </CustomDialog>
    </div>
  );
}

export default ProfileHostWalletPanel;
