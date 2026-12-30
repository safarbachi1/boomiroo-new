'use client';

import { getToken } from '@/lib/server/actions/cookies';
import { payReservation } from '@/lib/server/actions/reservation';
import { usePublicStore } from '@/app/store/publicStore';
import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import { ProfileHostTransactionsTable } from '@/components/layout/profileHost';
import { ReserveActions } from '@/components/ui/actions';
import { CircleCountdown } from '@/components/ui/countdown';
import { ReservationHero } from '@/components/ui/hero';
import Icon from '@/components/ui/icon';
import Navbar from '@/components/ui/navbar';
import { Input } from '@/components/ui/shadcn/input';
import { Label } from '@/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import { CardIcon, CardIconV2, CardIconV3 } from '@/icons';
import { groupByField } from '@/lib/utils';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../shadcn/table';
import { getUserProfile } from '@/lib/server/actions/profile';
import { showServerError } from '@/lib/client/errors';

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

function PaymentInfoCardAccommodation({
  payInfo,
  initialStatus,
  installments,
  downPayment,
  hasInstallmentApproval,
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('1');
  const [selectedGateway, setSelectedGateway] = useState('mellat');
  const statusFromStore = usePublicStore(state => state.status);
  const setStatus = usePublicStore(state => state.setStatus);
  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const resCode = searchParams.get('res_code');
  const status = statusFromStore || initialStatus;

  const handlePreview = () => {
    const newUrl = pathname.replace('/confirm', '/preview');
    router.push(`${newUrl}?res_code=${resCode}`);
  };

  useEffect(() => {
    if (initialStatus) setStatus(initialStatus);
  }, [initialStatus, setStatus]);

  if (
    status !== 'awaiting_payment' &&
    status !== 'paid' &&
    status !== 'awaiting_installment_approval-approved'
  )
    return;

  return (
    <>
      <section className="border-back-200 mt-[30px] flex h-full w-full items-center gap-[8px] rounded-[32px] border bg-white py-[15px]">
        {/* PAID STATUS  */}
        {status !== 'paid' ? (
          <div className="flex w-full flex-col items-center gap-[28px] p-[30px]">
            <h2 className="text-txt-900 self-stretch text-right text-[24px] font-[600] md:text-[32px]">
              جزئیات{' '}
              {status === 'awaiting_installment_approval-approved' ? 'پیش پرداخت' : 'پرداخت'}{' '}
            </h2>
            {/* ------------------------------------------------- */}
            {/* Information Section  */}
            <div className="flex-center bg-back-100 w-full flex-col gap-[24px] rounded-[16px] p-[20px]">
              <div className="bg-brand-primary flex h-auto w-full items-center justify-start rounded-[4px] px-[4px_16px]">
                <p className="flex-center self-stretch text-center text-[18px] font-[600] text-white">
                  {`${payInfo?.accommodation_name} ${payInfo?.room_name ? `(${payInfo?.room_name})` : ''}`}
                </p>
              </div>

              <div className="flex-between w-full">
                <p className="text-right text-[16px] text-[#717171]">میانگین قیمت برای هر شب</p>
                <p className="text-left text-[16px] text-[#717171]">
                  {Number(payInfo?.price_per_night).toLocaleString('fa-IR')} تومان
                </p>
              </div>

              <div className="flex-between w-full">
                <p className="text-right text-[16px] text-[#717171]">
                  جمع کل ({Number(payInfo?.nights_count).toLocaleString('fa-IR')} شب)
                </p>

                <p className="text-left text-[16px] text-[#717171]">
                  {Number(payInfo?.price).toLocaleString('fa-IR')} تومان
                </p>
              </div>
            </div>
            {/* ------------------------------------------------- */}
            {/* Sum Section  */}
            <div className="flex-between w-full border-b border-dashed border-[#cbcbcb] pb-[18px]">
              <p className="text-right text-[16px] text-[#717171]">مجموع</p>
              <p className="text-left text-[16px] text-[#717171]">
                {Number(payInfo?.price).toLocaleString('fa-IR')} تومان
              </p>
            </div>
            {/* ------------------------------------------------- */}
            {/* Profit section  */}
            <div className="flex-between w-full border-b border-dashed border-[#cbcbcb] pb-[18px]">
              <p className="text-right text-[16px] text-[#717171]">سود شما از رزرو</p>
              <p className="text-error-500 text-left text-[16px]">
                {Number(payInfo?.profit).toLocaleString('fa-IR')} تومان
              </p>
            </div>
            {/* ------------------------------------------------- */}
            {/* Final Price Section  */}
            <div className="flex-between w-full">
              <p className="text-right text-[16px] text-[#717171]">مبلغ قابل پرداخت</p>
              <p className="text-success-500 text-left text-[16px]">
                {Number(payInfo?.payable_amount).toLocaleString('fa-IR')} تومان
              </p>
            </div>
            {status === 'awaiting_installment_approval-approved' ? (
              <div className="flex-between w-full">
                <p className="text-right text-[16px] text-[#717171]">مبلغ پیش پرداخت</p>
                <p className="text-success-500 text-left text-[16px]">
                  {Number(downPayment).toLocaleString('fa-IR')} تومان
                </p>
              </div>
            ) : null}
            {/* ------------------------------------------------- */}
            <div className="bg-back-100 w-full rounded-[4px] p-[20px]">
              <div className="flex w-[90%] flex-col items-start justify-center gap-[50px] lg:flex-row lg:justify-between">
                {/* {status === 'awaiting_installment_approval-approved' ? null : (
                  <div className="flex w-full flex-col items-start justify-start gap-[20px] lg:w-[50%]">
                    <div className="flex flex-col items-start justify-start gap-[4px]">
                      <h2 className="text-right text-[24px] font-[600] text-[#505050]">کد تخفیف</h2>
                      <p className="text-right text-[16px] text-[#717171]">
                        اگر کد تخفیفی دارید، در بخش زیر وارد کنید و سپس دکمه اعمال را بزنید.
                      </p>
                    </div>
                    <div className="flex w-full flex-col items-center justify-center gap-[16px] lg:flex-row">
                      <Input
                        placeholder="کد تخفیف"
                        className="!placeholde:text-[14px] h-[48px] w-full bg-white text-[14px] md:text-[16px] md:placeholder:!text-[16px]"
                      />
                      <button className="flex-center h-[48px] w-full cursor-pointer rounded-[8px] bg-[#EAF1FF] p-[4px_8px] lg:w-[20%]">
                        <p className="text-brand-primary text-center text-[20px] font-[600]">
                          اعمال
                        </p>
                      </button>
                    </div>
                  </div>
                )} */}
                {status === 'awaiting_installment_approval-approved' ? (
                  <div className="w-full lg:w-[50%]">
                    <div className="flex flex-col items-start justify-start gap-[4px]">
                      <h2 className="text-right text-[24px] font-[600] text-[#505050]">
                        اقساط {installments?.length} ماهه
                      </h2>
                      <p className="text-right text-[16px] text-[#717171]">
                        از جدول زیر میتوانید لیست اقساط خود را مشاهده کنید.
                      </p>
                    </div>

                    <div className="mt-[30px] flex w-full flex-col items-start justify-start gap-[20px]">
                      <div className="overflow-hidden rounded-[8px] border border-gray-200">
                        {/* Table header */}
                        <Table className="min-w-full table-fixed">
                          <TableHeader className="bg-[#B7E8E7]">
                            <TableRow className="!border-0 hover:bg-transparent">
                              <TableHead className="text-brand-primary w-[100px] p-[10px] text-right text-[16px] font-[600]">
                                شماره قسط
                              </TableHead>
                              <TableHead className="text-brand-primary p-[10px] text-left text-[16px] font-[600]">
                                مبلغ ( تومان)
                              </TableHead>
                              <TableHead className="text-brand-primary p-[10px] text-left text-[16px] font-[600]">
                                تاریخ سر رسید
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                        </Table>

                        {/* Scrollable body */}
                        <div className="custom-scrollbar max-h-[350px] overflow-y-auto">
                          <Table className="min-w-full table-fixed">
                            <TableBody>
                              {installments?.map((item, index) => (
                                <TableRow
                                  key={index}
                                  className="hover:bg-brand-primary/20 !border-0 odd:bg-[#F9F9F9] even:bg-white"
                                >
                                  <TableCell className="p-[10px] text-right text-[16px] text-[#353535]">
                                    {item.installment_number}
                                  </TableCell>
                                  <TableCell className="p-[10px] text-center text-[14px] text-[#353535]">
                                    {Number(item.amount).toLocaleString('fa-IR')}
                                  </TableCell>
                                  <TableCell className="p-[10px] text-left text-[14px] text-[#353535]">
                                    {item.due_date_shamsi}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>

                      {/* Summary section */}
                      <div className="w-full rounded-[8px] border border-gray-300 bg-gray-50 p-4 text-right text-[#505050]">
                        <p className="mb-2 text-[16px] font-semibold">
                          مجموع مبلغ قابل پرداخت:{' '}
                          <span className="text-brand-primary">
                            {Number(
                              installments.reduce((sum, i) => sum + Number(i.amount), 0),
                            ).toLocaleString('fa-IR')}{' '}
                            تومان
                          </span>
                        </p>
                        <p className="mb-2 text-[16px] font-semibold">
                          تعداد اقساط:{' '}
                          <span className="text-brand-primary">{installments?.length}</span> ماه
                        </p>
                        {installments?.length > 0 ? (
                          <p className="text-[16px] font-semibold">
                            مبلغ و تاریخ آخرین قسط:{' '}
                            <span className="text-brand-primary">
                              {Number(installments[installments?.length - 1].amount).toLocaleString(
                                'fa-IR',
                              )}{' '}
                              تومان - {installments[installments?.length - 1].due_date_shamsi}
                            </span>
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="w-full lg:w-[50%]">
                  <div className="flex flex-col items-start justify-start gap-[4px]">
                    <h2 className="text-right text-[24px] font-[600] text-[#505050]">
                      روش{' '}
                      {status === 'awaiting_installment_approval-approved'
                        ? 'پیش پرداخت'
                        : 'پرداخت'}{' '}
                    </h2>
                    <p className="text-right text-[16px] text-[#717171]">
                      لطفا روش{' '}
                      {status === 'awaiting_installment_approval-approved'
                        ? 'پیش پرداخت'
                        : 'پرداخت'}{' '}
                      خود را انتخاب کنید.
                    </p>
                  </div>
                  <div className="mt-[30px] flex w-full flex-col items-start justify-start gap-[20px]">
                    <RadioGroup
                      dir="rtl"
                      value={paymentMethod}
                      onValueChange={val => setPaymentMethod(val)}
                      className="w-full grid-cols-1 gap-[10px]"
                    >
                      <div className="flex w-full flex-col items-start justify-start gap-[12px]">
                        <div className="flex w-full items-center justify-start gap-[12px] rounded-[8px] border border-[#EDEDED] bg-[#F4F7FF] p-[16px]">
                          <RadioGroupItem
                            value="1"
                            id="online"
                            className="cursor-pointer border-blue-600"
                          />
                          <Label
                            htmlFor="online"
                            className="flex-center gap-[4px] text-right text-[16px] font-[600] text-[#505050]"
                          >
                            <Icon name={CardIconV3} />
                            پرداخت اینترنتی
                          </Label>
                        </div>
                        <div
                          className={`w-full overflow-hidden transition-all duration-500 ease-in-out ${
                            paymentMethod === '1'
                              ? 'mt-3 max-h-[400px] opacity-100'
                              : 'mt-0 max-h-0 opacity-0'
                          }`}
                        >
                          <div className="w-full transform pl-8 transition-transform duration-300 ease-out">
                            <RadioGroup
                              value={selectedGateway}
                              onValueChange={setSelectedGateway}
                              className="grid grid-cols-1 gap-3"
                              dir="rtl"
                            >
                              {paymentGateways.map((gateway, index) => (
                                <div
                                  key={gateway.value}
                                  className="mr-4 flex transform items-center justify-start gap-[12px] rounded-[8px] border border-[#E0E0E0] bg-white p-[12px] transition-all duration-300 ease-in-out hover:scale-[1.02] hover:border-blue-200 hover:bg-blue-50/30 hover:shadow-md"
                                  style={{
                                    animationDelay: `${index * 100}ms`,
                                    animation:
                                      paymentMethod === '1'
                                        ? 'slideInFromRight 0.4s ease-out forwards'
                                        : 'none',
                                  }}
                                >
                                  <RadioGroupItem
                                    value={gateway.value}
                                    id={`gateway-${gateway.value}`}
                                    className="cursor-pointer border-blue-600 transition-colors duration-200"
                                    dir="rtl"
                                  />
                                  <div className="border-input relative rounded-lg border transition-all duration-200 hover:border-blue-300">
                                    <Image
                                      src={gateway.image}
                                      alt={gateway.name}
                                      width={60}
                                      height={40}
                                      className="h-8 w-12 rounded-md object-contain p-1 transition-transform duration-200 hover:scale-105"
                                    />
                                  </div>
                                  <Label
                                    htmlFor={`gateway-${gateway.value}`}
                                    className="cursor-pointer text-sm font-medium text-gray-700 transition-colors duration-200 hover:text-blue-600"
                                  >
                                    {gateway.name}
                                  </Label>
                                </div>
                              ))}
                            </RadioGroup>
                          </div>
                        </div>
                      </div>
                      <div className="flex w-full items-center justify-start gap-[12px] rounded-[8px] border border-[#EDEDED] bg-[#F4F7FF] p-[16px]">
                        <RadioGroupItem
                          value="2"
                          id="wallet"
                          className="cursor-pointer border-blue-600"
                        />
                        <Label
                          htmlFor="wallet"
                          className="flex-center gap-[4px] text-right text-[16px] font-[600] text-[#505050]"
                        >
                          <Icon name={CardIconV3} />
                          پرداخت با کیف پول
                        </Label>
                      </div>
                      {!hasInstallmentApproval ? null : (
                        <div className="flex w-full items-center justify-start gap-[12px] rounded-[8px] border border-[#EDEDED] bg-[#F4F7FF] p-[16px]">
                          <RadioGroupItem
                            value="3"
                            id="installment"
                            className="cursor-pointer border-blue-600"
                          />
                          <Label
                            htmlFor="installment"
                            className="flex-center gap-[4px] text-right text-[16px] font-[600] text-[#505050]"
                          >
                            <Icon name={CardIconV3} />
                            پرداخت اقساطی
                          </Label>
                        </div>
                      )}
                    </RadioGroup>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-[23px] p-[30px]">
            <CircleCountdown status={status} duration={0} />
            <h2 className="text-success-500 text-center text-[24px] font-[700] md:text-[32px]">
              پرداخت توسط شما موفقیت آمیز بود.
            </h2>
            <p className="text-txt-500 max-w-[520px] text-center text-[15px] leading-[1.9] md:text-[16px]">
              برای مشاهده موقعیت دقیق اقامتگاه و مسیریابی، روی دکمه پیش‌نمایش کلیک کنید.
            </p>
            <p className="text-txt-500 text-[16px] font-[600]">
              کد پیگیری پرداخت شما: <span></span>
            </p>

            <button
              className="flex-center bg-brand-primary h-[48px] w-auto rounded-[8px] p-[4px_16px]"
              onClick={handlePreview}
            >
              <p className="text-center text-[16px] text-white">پیش‌نمایش</p>
            </button>
          </div>
        )}
      </section>
      {(status === 'awaiting_payment' || status === 'awaiting_installment_approval-approved') && (
        <ReserveActions
          status="payment"
          onCancel={() => router.back()}
          onConfirm={async () => {
            if (!paymentMethod) {
              toast.error('روش پرداخت انتخاب نشده است!');
              return;
            }

            const token = await getToken();
            if (!token) {
              toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
              setShowLogin(true);
              return;
            }

            setLoading(true);
            const { getRes, getErr } = await getUserProfile(token);

            if (getRes.response == 200) {
              const { payRes, payErr } = await payReservation(
                status === 'awaiting_installment_approval-approved'
                  ? 'pay_down_accommodation'
                  : 'accommodation',
                {
                  payment_type: paymentMethod,
                  reservation_id: resCode,
                  ...(paymentMethod === '1' && { gateway: selectedGateway }),
                },
                token,
              );

              if (payRes) {
                if (paymentMethod == 1) {
                  window.location.href = payRes.payment_url;
                  return;
                }

                setStatus(
                  payRes.status_reservation === 'awaiting_installment_approval'
                    ? 'awaiting_installment_approval-pending_review'
                    : payRes.status_reservation,
                );
                // router.push() //
              } else if (payErr) {
                toast.error(payErr);
              }
            } else if (getErr) {
              toast.error('حساب کاربری شما منقضی شده. لطفا دوباره وارد شوید.!');
              setShowLogin(true);
              return;
            }
            setLoading(false);
          }}
          loading={loading}
        />
      )}
    </>
  );
}

export default PaymentInfoCardAccommodation;
