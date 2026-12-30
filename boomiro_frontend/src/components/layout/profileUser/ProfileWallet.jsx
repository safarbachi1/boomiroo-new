'use client';

import { WalletIconV2, WalletWithdraw } from '@/icons';
import Image from 'next/image';

import { Input } from '@/components/ui/shadcn/input';
import { SectionBox } from '@/components/ui/box';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import Icon from '@/components/ui/icon';
import { CustomDialog } from '@/components/ui/dialog';
import { SpinLoading } from '@/components/ui/loading';
import { CustomInput } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import toast from 'react-hot-toast';
import { getToken } from '@/lib/server/actions/cookies';
import { createNewChat } from '@/lib/server/actions/chat';
import { applyGiftCode } from '@/lib/server/actions/general';
import { getUserProfile } from '@/lib/server/actions/profile';
import { increaseWalletAmount } from '@/lib/server/actions/profile';

const defualtAmounts = [
  { id: 1, value: 100000 },
  { id: 2, value: 200000 },
  { id: 3, value: 500000 },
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

function ProfileWallet({ walletAmount }) {
  const formatNumber = num => {
    const value = Number(num);
    return isNaN(value) ? '0' : value.toLocaleString('fa-IR');
  };

  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [openPurchase, setOpenPurchase] = useState(false);
  const [openWithdraw, setOpenWithdraw] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState('mellat');
  const [code, setCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const handleSubmitWalletWithdraw = async () => {
    const amount = Number(inputValue);
    if (!amount || amount <= 0) {
      toast.error('لطفا مبلغ معتبری وارد کنید');
      return;
    }

    // Check withdraw amount
    if (amount > walletAmount) {
      toast.error('مبلغ درخواستی بیشتر از موجودی کیف پول است');
      return;
    }

    const chatInfo = {
      receiver_id: 0,
      receiver_type: 'admin',
      message: `مبلغ درخواستی برای برداشت از کیف پول: ${amount} تومان`,
      reservation_id: 0,
      topic: 'financial',
    };

    const token = await getToken();
    setIsSending(true);
    const { createChatRes, createChatErr } = await createNewChat(token, chatInfo);
    if (createChatRes) {
      toast.success('درخواست برداشت از حساب با موفقیت ارسال شد');
      setInputValue('');
      setOpenWithdraw(false);
    } else if (createChatErr) {
      toast.error('مشکلی در ثبت درخواست به وجود آمده');
    }
    setIsSending(false);
  };

  // Validate amount before opening dialog
  const handleOpenPurchaseDialog = () => {
    const amount = Number(inputValue);
    if (!inputValue || amount <= 0) {
      toast.error('لطفا مبلغ معتبری وارد کنید');
      return;
    }
    setOpenPurchase(true);
  };

  // Purchase credit
  const handlePurchaseWallet = async () => {
    const amount = Number(inputValue);
    const token = await getToken();

    if (!token) {
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید');
      return;
    }

    setIsSending(true);
    const { success, walletPayRes, walletPayErr } = await increaseWalletAmount(
      token,
      amount,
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

    setIsSending(false);
    setOpenPurchase(false);
    setInputValue('');
  };

  const handleApplyCode = async () => {
    if (!code) {
      toast.error('لطفا ابتدا کد هدیه خود را وارد نمایید.');
      return;
    }

    const token = await getToken();
    if (!token) {
      return;
    }

    const { getRes, getErr } = await getUserProfile(token);
    if (getRes) {
      setIsApplying(true);
      const { giftRes, giftErr } = await applyGiftCode(token, code);
      if (giftRes) {
        toast.success('کد هدیه شما با موفقیت اعمال شد.');
        setCode('');
      }

      if (giftErr) {
        toast.error(
          typeof giftErr.message === 'string' ? giftErr.message : JSON.stringify(giftErr.message),
        );
      }
    } else if (getErr) {
      toast.error('مشکلی در اعمال کد هدیه به وجود آمده');
    }
    setIsApplying(false);
  };

  return (
    <SectionBox title="کیف پول" titleIcon={WalletIconV2} variant="profile">
      <div className="mx-auto mt-6 flex w-auto max-w-[496px] min-w-[260px] flex-col items-center sm:mt-10">
        {/* Cart */}
        <div className="relative">
          <Image
            src={'/assets/img/background/profile-wallet-back.png'}
            className="h-[156px] w-full sm:h-[156px] sm:w-[468px]"
            width={468}
            height={156}
            alt="wallet-back"
          />
          <div className="text-shade-white absolute inset-0 flex flex-col items-center justify-center gap-[13px] text-base font-[600] sm:text-lg">
            <p>موجودی کیف پول</p>
            <p className="text-xl">{formatNumber(walletAmount || 0)} تومان</p>
          </div>
        </div>
        {/* Default amounts */}
        <div className="flex-center mt-4 w-full gap-1 sm:mt-[27px] sm:gap-2">
          {defualtAmounts.map(amount => (
            <button
              key={amount.id}
              onClick={() => setInputValue(amount.value)}
              className="flex-center w-[calc(100%/3)] cursor-pointer rounded-[8px] border border-[#D7D7D7] bg-white py-[10px] text-sm font-[600] transition-all duration-200 hover:shadow-sm sm:text-lg"
            >
              {formatNumber(amount.value)} تومان
            </button>
          ))}
        </div>
        {/* Input */}
        <div className="relative mt-[12px] h-[48px] w-full">
          <Input
            type="number"
            className="h-[48px] bg-white text-sm sm:text-base"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="مبلغ مورد نظر خود را وارد نمایید"
          />
          <span className="flex-center absolute top-[1px] left-[12px] h-[46px] bg-white text-xs text-[#AEAEAE] sm:text-sm">
            تومان
          </span>
        </div>
        <div className="mt-[12px] grid w-full grid-cols-2 gap-2 sm:gap-3">
          <button
            className="bg-brand-primary flex-center hover:bg-brand-primary/98 h-[48px] w-full cursor-pointer rounded-[8px] p-[4px_16px] transition-all duration-100 hover:shadow-sm"
            onClick={handleOpenPurchaseDialog}
          >
            <p className="text-center text-sm text-white md:text-[16px]">افزایش اعتبار</p>
          </button>
          <CustomDialog
            open={openWithdraw}
            setOpen={setOpenWithdraw}
            headerIcon={WalletWithdraw}
            hasCloseIcon={false}
            dialogTrigger={
              <button
                className="flex-center border-brand-primary h-[48px] w-full cursor-pointer rounded-[8px] border bg-white p-[4px_16px] transition-all duration-100 hover:bg-white/40 hover:shadow-sm disabled:opacity-50"
                disabled={isSending}
              >
                {isSending ? (
                  <SpinLoading className="border-brand-primary !h-[20px] !w-[20px] border-3 md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                ) : (
                  <p className="text-brand-primary text-center text-sm md:text-[16px]">
                    برداشت از کیف پول
                  </p>
                )}
              </button>
            }
          >
            <div className="flex-center my-4 flex-col gap-6 sm:my-6">
              <p className="text-sm font-[600] sm:text-base">برداشت از کیف پول</p>
              <p className="text-sm sm:text-base">
                مبلغ انتخاب شده: {formatNumber(inputValue || 0)} تومان
              </p>
              <div className="flex-center gap-1 sm:gap-4">
                <Button
                  variant="outlined"
                  className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                  onClick={() => setOpenWithdraw(false)}
                >
                  انصراف
                </Button>
                <Button
                  className="bg-brand-primary !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                  onClick={handleSubmitWalletWithdraw}
                  disabled={isSending}
                >
                  {!isSending ? (
                    'تایید'
                  ) : (
                    <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                  )}
                </Button>
              </div>
            </div>
          </CustomDialog>
        </div>

        {/* Gift Code Section */}
        <div className="mt-[36px] flex w-full flex-col items-start justify-start gap-[8px]">
          <p className="text-txt-900 text-right text-sm font-[600] sm:text-base">کد هدیه</p>
          <div className="flex-center w-full gap-2 sm:gap-[14px]">
            <div className="flex-center w-[50%] rounded-[12px] border border-[#D7D7D7] bg-white py-[4px] transition-all duration-200 hover:shadow-sm sm:py-[8px]">
              <Input
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="کد هدیه"
                className="border-0 shadow-none placeholder:text-[#AEAEAE] focus-visible:border-0 focus-visible:ring-0"
              />
            </div>
            <button
              className="bg-brand-primary flex-center hover:bg-brand-primary/98 h-[48px] w-[50%] cursor-pointer rounded-[8px] p-[4px_16px] transition-all duration-100 hover:shadow-sm disabled:opacity-50"
              onClick={handleApplyCode}
              disabled={isApplying}
            >
              {isApplying ? (
                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
              ) : (
                <p className="text-center text-sm text-white md:text-[16px]">اعمال کد</p>
              )}
            </button>
          </div>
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
          <p className="text-sm sm:text-base">
            مبلغ انتخاب شده: {formatNumber(inputValue || 0)} تومان
          </p>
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
              onClick={handlePurchaseWallet}
              disabled={isSending}
            >
              {!isSending ? (
                'تایید'
              ) : (
                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
              )}
            </Button>
          </div>
        </div>
      </CustomDialog>
    </SectionBox>
  );
}

export default ProfileWallet;
