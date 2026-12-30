'use client';

import Icon from '@/components/ui/icon';
import { CustomDrawer } from '@/components/ui/drawer';
import { CustomDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  ReceiptIcon,
  ToomanIcon,
  UserIcon,
  CardIconV2,
  WarningRedIcon,
  WalletIconV2,
} from '@/icons';
import Image from 'next/image';
import moment from 'jalali-moment';
import { formatPersianNumber } from '@/lib/client/convertors';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import { SpinLoading } from '@/components/ui/loading';

// Helper function to check if due_date has passed
const isDueDatePassed = dueDate => {
  if (!dueDate) return false;
  const today = moment();
  const dueDateMoment = moment(dueDate, 'YYYY-MM-DD');
  return dueDateMoment.isBefore(today, 'day');
};

// Helper function to calculate days passed since due date
const getDaysPassed = dueDate => {
  if (!dueDate) return 0;
  const today = moment();
  const dueDateMoment = moment(dueDate, 'YYYY-MM-DD');
  return today.diff(dueDateMoment, 'days');
};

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

export default function ProfileInstallmentResponsiveRow({
  installment,
  activeTab,
  openDrawer,
  setOpenDrawer,
  selectedInstallment,
  setSelectedInstallment,
  walletAmount = 0,
  openPaymentDialog,
  setOpenPaymentDialog,
  paymentInstallment,
  setPaymentInstallment,
  paymentMethod,
  setPaymentMethod,
  selectedGateway,
  setSelectedGateway,
  isPaying,
  setIsPaying,
  handlePaymentSubmit,
}) {
  const isPaid = installment?.is_paid;
  const dueDatePassed = isDueDatePassed(installment?.due_date);

  // Determine border color based on tab and status
  const getBorderColor = () => {
    if (activeTab === 'unpaid') {
      return dueDatePassed ? 'border-error-500' : 'border-[#D3DBE0]';
    }
    if (activeTab === 'all') {
      return !isPaid && dueDatePassed ? 'border-error-500' : 'border-[#D3DBE0]';
    }
    return 'border-[#D3DBE0]';
  };

  // Determine text color for installment number
  const getTextColor = () => {
    if (activeTab === 'unpaid') {
      return dueDatePassed ? 'text-error-500 font-[600]' : '';
    }
    if (activeTab === 'all') {
      return !isPaid && dueDatePassed ? 'text-error-500 font-[600]' : '';
    }
    return '';
  };

  // Get second column content based on tab
  const getSecondColumnContent = () => {
    if (activeTab === 'all') {
      return !isPaid
        ? dueDatePassed
          ? `${getDaysPassed(installment?.due_date)} روز (گذشته)`
          : (`${Math.floor(installment?.days_left)} روز` ?? 'نامشخص')
        : '-';
    }
    if (activeTab === 'unpaid') {
      return dueDatePassed
        ? `${getDaysPassed(installment?.due_date)} روز (گذشته)`
        : (`${Math.floor(installment?.days_left)} روز` ?? 'نامشخص');
    }
    if (activeTab === 'paid') {
      return !isPaid
        ? (`${Math.floor(installment?.days_left)} روز` ?? 'نامشخص')
        : installment?.paid_at
          ? (() => {
              const paidAtMoment = moment(installment?.paid_at, 'YYYY-MM-DD HH:mm:ss');
              return paidAtMoment.isValid()
                ? paidAtMoment.format('HH:mm:ss - jYYYY/jMM/jDD')
                : 'نامشخص';
            })()
          : 'نامشخص';
    }
    return '';
  };

  // Get drawer content installment (selectedInstallment for 'all' tab, installment for others)
  const drawerInstallment = activeTab === 'all' ? selectedInstallment : installment;

  // Get days/date label in drawer
  const getDaysLabel = () => {
    const drawerDueDatePassed = isDueDatePassed(drawerInstallment?.due_date);
    if (activeTab === 'paid') {
      return 'تاریخ پرداخت';
    }
    if (activeTab === 'unpaid') {
      return drawerDueDatePassed ? 'تعداد روزهای گذشته:' : 'روزهای باقی مانده';
    }
    if (activeTab === 'all') {
      return !drawerInstallment?.is_paid
        ? drawerDueDatePassed
          ? 'تعداد روزهای گذشته:'
          : 'روزهای باقی مانده'
        : 'تاریخ پرداخت';
    }
    return '';
  };

  // Get days/date value in drawer
  const getDaysValue = () => {
    const drawerDueDatePassed = isDueDatePassed(drawerInstallment?.due_date);
    if (activeTab === 'paid') {
      if (!drawerInstallment?.paid_at) return 'نامشخص';
      const paidAtMoment = moment(drawerInstallment?.paid_at, 'YYYY-MM-DD HH:mm:ss');
      return paidAtMoment.isValid() ? paidAtMoment.format('HH:mm:ss - jYYYY/jMM/jDD') : 'نامشخص';
    }
    if (activeTab === 'unpaid') {
      return drawerDueDatePassed
        ? `${getDaysPassed(drawerInstallment?.due_date)} روز (گذشته)`
        : (`${Math.floor(drawerInstallment?.days_left)} روز` ?? 'نامشخص');
    }
    if (activeTab === 'all') {
      return !drawerInstallment?.is_paid
        ? drawerDueDatePassed
          ? `${getDaysPassed(drawerInstallment?.due_date)} روز (گذشته)`
          : (`${Math.floor(drawerInstallment?.days_left)} روز` ?? 'نامشخص')
        : drawerInstallment?.paid_at
          ? (() => {
              const paidAtMoment = moment(drawerInstallment?.paid_at, 'YYYY-MM-DD HH:mm:ss');
              return paidAtMoment.isValid()
                ? paidAtMoment.format('HH:mm:ss - jYYYY/jMM/jDD')
                : 'نامشخص';
            })()
          : 'نامشخص';
    }
    return '';
  };

  // Check if payment button should be shown
  const showPaymentButton = () => {
    if (activeTab === 'paid') return false;
    return !isPaid;
  };

  // Get payment button text
  const getPaymentButtonText = () => {
    const drawerDueDatePassed = isDueDatePassed(drawerInstallment?.due_date);
    if (activeTab === 'all') {
      return drawerDueDatePassed ? 'پرداخت' : 'پرداخت زودتر از موعد';
    }
    if (activeTab === 'unpaid') {
      return drawerDueDatePassed ? 'پرداخت' : 'پرداخت زودتر از موعد';
    }
    return 'پرداخت';
  };

  // Handle payment button click
  const handlePaymentClick = () => {
    setPaymentInstallment && setPaymentInstallment(drawerInstallment);
    setOpenPaymentDialog && setOpenPaymentDialog(true);
  };

  return (
    <div
      key={`${installment?.installment_request_id}_${installment?.installment_number}`}
      className={`grid w-full grid-cols-4 items-center rounded-[8px] border bg-white py-[16px] ${getBorderColor()}`}
    >
      <p className={`text-center text-xs sm:text-sm ${getTextColor()}`}>
        {installment?.installment_number ?? 'نامشخص'}
      </p>
      <p className={`text-center text-xs sm:text-sm ${getTextColor()}`}>
        {getSecondColumnContent()}
      </p>
      <div className="flex-center w-full">
        <div className="flex-center gap-[4px]">
          <div
            className={`flex-center h-[35px] w-[85px] rounded-[8px] text-xs font-[600] sm:w-[104px] sm:text-sm ${isPaid ? 'bg-success-100' : 'bg-error-100'}`}
          >
            {isPaid ? 'پرداخت شده' : 'پرداخت نشده'}
          </div>
          {!isPaid && dueDatePassed && activeTab === 'unpaid' && (
            <Icon name={WarningRedIcon} className="text-error-500 h-[16px] w-[16px]" />
          )}
        </div>
      </div>
      <div className="flex-center w-full">
        <CustomDrawer
          open={openDrawer}
          setOpen={setOpenDrawer}
          variant="profile.user"
          title="جزئیات اقساط"
          titleIcon={<Icon name={ReceiptIcon} className="icon-black h-[20px] w-[20px]" />}
          placeholder="مشاهده"
          titleClassName="text-base"
          triggerClassName="!text-brand-primary !text-xs sm:!text-sm !text-center"
          triggerOnClick={() => setSelectedInstallment && setSelectedInstallment(installment)}
        >
          {drawerInstallment && (
            <div className="mt-[24px] flex flex-col gap-[24px]">
              <div className="flex-between">
                <div className="flex-center gap-[8px]">
                  <div className="relative h-[48px] w-[48px] overflow-hidden rounded-[8px]">
                    <Image
                      src={
                        drawerInstallment?.reservation?.main_images ||
                        '/assets/img/sample/sample-img2.png'
                      }
                      fill
                      className="object-cover"
                      alt="img"
                    />
                  </div>
                  <div className="flex flex-col justify-center gap-[6px]">
                    <p className="text-sm font-[600]">
                      {drawerInstallment?.reservation?.type === 'tour'
                        ? drawerInstallment?.reservation?.title
                        : drawerInstallment?.reservation?.accommodation_name}
                    </p>
                    <div className="flex-start gap-[4px]">
                      <Icon name={UserIcon} className="icon-black h-[16px] w-[16px]" />
                      <p className="text-txt-500 text-xs">
                        {drawerInstallment?.reservation?.type === 'tour'
                          ? `مجری تور: ${drawerInstallment?.reservation?.tour_leader}`
                          : `بومبان: ${drawerInstallment?.reservation?.boombaan}`}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex-center gap-[4px]">
                  <p className="text-error-500 font-[600]">
                    {formatPersianNumber(drawerInstallment?.price) ?? '-'}
                  </p>
                  <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
                </div>
              </div>
              <div className="overflow-hidden rounded-[8px] border border-[#F3F3F3] px-[20px] py-[24px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.15)]">
                <div className="flex flex-col gap-[16px]">
                  <div className="flex-between">
                    <p className="text-sm">شماره اقساط</p>
                    <p
                      className={`text-sm ${
                        !drawerInstallment?.is_paid && isDueDatePassed(drawerInstallment?.due_date)
                          ? 'text-error-500 font-[600]'
                          : ''
                      }`}
                    >
                      {drawerInstallment?.installment_number ?? 'نامشخص'}
                    </p>
                  </div>
                  <div className="flex-between">
                    <p className="text-sm">تاریخ ایجاد اقساط</p>
                    <p className="text-sm">
                      {drawerInstallment?.created_at
                        ? (() => {
                            const createdMoment = moment(
                              drawerInstallment?.created_at,
                              'YYYY-MM-DD HH:mm:ss',
                            );
                            return createdMoment.isValid()
                              ? createdMoment.format('HH:mm:ss - jYYYY/jMM/jDD')
                              : 'نامشخص';
                          })()
                        : 'نامشخص'}
                    </p>
                  </div>
                  <div className="flex-between">
                    <p className="text-sm">تاریخ سررسید قسط</p>
                    <p
                      className={`text-sm ${
                        !drawerInstallment?.is_paid && isDueDatePassed(drawerInstallment?.due_date)
                          ? 'text-error-500 font-[600]'
                          : ''
                      }`}
                    >
                      {drawerInstallment?.due_date
                        ? (() => {
                            const dueMoment = moment(drawerInstallment?.due_date, 'YYYY-MM-DD');
                            return dueMoment.isValid()
                              ? dueMoment.format('jYYYY/jMM/jDD')
                              : 'نامشخص';
                          })()
                        : 'نامشخص'}
                    </p>
                  </div>
                  <div className="flex-between">
                    <p className="text-sm">{getDaysLabel()}</p>
                    <p
                      className={`text-sm ${
                        !drawerInstallment?.is_paid && isDueDatePassed(drawerInstallment?.due_date)
                          ? 'text-error-500 font-[600]'
                          : ''
                      }`}
                    >
                      {getDaysValue()}
                    </p>
                  </div>
                  <div className="flex-between">
                    <p className="text-sm">وضعیت قسط</p>
                    <div
                      className={`flex-center h-[38px] w-[102px] rounded-[8px] text-sm ${drawerInstallment?.is_paid ? 'bg-success-100' : 'bg-error-100'}`}
                    >
                      {drawerInstallment?.is_paid ? 'پرداخت شده' : 'پرداخت نشده'}
                    </div>
                  </div>
                </div>
                <div className="relative mt-[40px]">
                  <span className="absolute -right-[45px] -bottom-[22px] z-10 block h-[48px] w-[48px] rounded-full bg-[#F4F7FF]"></span>
                  <div className="relative h-[1px] w-full">
                    <Image
                      src={'/assets/img/texture/line.png'}
                      fill
                      className="object-cover"
                      alt="divider-line"
                    />
                  </div>
                  <span className="absolute -bottom-[22px] -left-[45px] z-10 block h-[48px] w-[48px] rounded-full bg-[#F4F7FF]"></span>
                </div>
                <div className="bg-back-100 flex-between mt-[32px] h-[56px] rounded-full px-[16px]">
                  <div className="flex-start gap-[4px]">
                    <Icon name={CardIconV2} className="h-[24px] w-[24px]" />
                    <p className="text-sm font-[600] sm:text-base">مبلغ قابل پرداخت :</p>
                  </div>
                  <p className="text-sm font-[600] sm:text-base">
                    {`${formatPersianNumber(drawerInstallment?.amount)} تومان` ?? 'نامشخص'}
                  </p>
                </div>
                {showPaymentButton() && (
                  <div className="flex-center mt-[30px] flex-col gap-[16px] sm:flex-row">
                    <Button
                      className="bg-brand-primary !h-12 !w-full !min-w-0 !text-base sm:!w-[160px]"
                      onClick={handlePaymentClick}
                    >
                      {getPaymentButtonText()}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => setOpenDrawer(false)}
                      className="border-brand-primary text-brand-primary !h-12 !w-full !min-w-0 border bg-white !text-base sm:!w-[160px]"
                    >
                      بازگشت
                    </Button>
                  </div>
                )}
                {!showPaymentButton() && (
                  <div className="flex-center mt-[30px] gap-[16px]">
                    <Button
                      variant="outlined"
                      onClick={() => setOpenDrawer(false)}
                      className="border-brand-primary text-brand-primary !h-12 !w-full !min-w-0 border bg-white !text-base sm:!w-[160px]"
                    >
                      بازگشت
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </CustomDrawer>
      </div>

      {/* Payment Dialog */}
      {openPaymentDialog && paymentInstallment && (
        <CustomDialog
          open={openPaymentDialog}
          setOpen={setOpenPaymentDialog}
          headerIcon={ReceiptIcon}
          hasCloseIcon={false}
        >
          <div className="flex-center my-4 flex-col gap-6 sm:my-6">
            <p className="text-sm font-[600] sm:text-base">پرداخت قسط</p>
            <p className="text-sm sm:text-base">
              مبلغ قابل پرداخت: {formatPersianNumber(paymentInstallment?.amount || 0)} تومان
            </p>

            {/* Payment Method Selection */}
            <div className="w-full">
              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
                className="flex flex-col gap-4"
              >
                {/* Wallet Payment Option */}
                <div className="flex items-center gap-3 rounded-[8px] border border-[#D3DBE0] p-4">
                  <RadioGroupItem value="wallet" id="payment-wallet" dir="rtl" />
                  <label
                    htmlFor="payment-wallet"
                    className="flex flex-1 cursor-pointer flex-col gap-1"
                  >
                    <span className="text-sm font-[600] sm:text-base">پرداخت با کیف پول</span>
                    <span className="text-xs text-[#9A9A9A] sm:text-sm">
                      موجودی کیف پول: {formatPersianNumber(walletAmount || 0)} تومان
                    </span>
                  </label>
                </div>

                {/* Online Payment Option */}
                <div className="flex flex-col gap-3 rounded-[8px] border border-[#D3DBE0] p-4">
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="online" id="payment-online" dir="rtl" />
                    <label
                      htmlFor="payment-online"
                      className="cursor-pointer text-sm font-[600] sm:text-base"
                    >
                      پرداخت آنلاین
                    </label>
                  </div>
                  {paymentMethod === 'online' && (
                    <div className="mt-2 mr-8">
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
                              <RadioGroupItem
                                value={gateway.value}
                                id={`gateway-${gateway.value}`}
                                dir="rtl"
                              />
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
                    </div>
                  )}
                </div>
              </RadioGroup>
            </div>

            {/* Action Buttons */}
            <div className="flex-center gap-1 sm:gap-4">
              <Button
                variant="outlined"
                className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                onClick={() => setOpenPaymentDialog(false)}
                disabled={isPaying}
              >
                انصراف
              </Button>
              <Button
                className="bg-brand-primary !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                onClick={() => {
                  if (handlePaymentSubmit) {
                    handlePaymentSubmit();
                  } else {
                    setOpenPaymentDialog && setOpenPaymentDialog(false);
                  }
                }}
                disabled={isPaying}
              >
                {!isPaying ? (
                  'تایید'
                ) : (
                  <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                )}
              </Button>
            </div>
          </div>
        </CustomDialog>
      )}
    </div>
  );
}
