'use client';

import { SectionBox } from '@/components/ui/box';
import { Button } from '@/components/ui/button';
import { CustomDialog } from '@/components/ui/dialog';
import { CustomDrawer } from '@/components/ui/drawer';
import Icon from '@/components/ui/icon';
import { SpinLoading } from '@/components/ui/loading';
import { ProfileUserReservationSingleSkeleton } from '@/components/ui/loading/skeleton';
import { Textarea } from '@/components/ui/shadcn/textarea';
import {
  ArrowLeftIcon,
  GlobalIcon,
  InfoCircleIcon,
  PeopleIcon,
  ReservationIcon,
  ToomanIcon,
} from '@/icons';
import { createNewChat } from '@/lib/server/actions/chat';
import { getToken } from '@/lib/server/actions/cookies';
import { cn } from '@/lib/utils';
import moment from 'jalali-moment';
import Link from 'next/link';
import { useState } from 'react';
import toast from 'react-hot-toast';

// Calc status border and color
const reserveStatus = {
  expired: {
    name: 'منقضی شده',
    borderColor: 'border-[var(--error-color-500)]',
    textColor: 'text-error-500',
  },
  rejected: {
    name: 'رد شده',
    borderColor: 'border-[var(--error-color-500)]',
    textColor: 'text-error-500',
  },
  cancelled: {
    name: 'لغو شده',
    borderColor: 'border-[var(--error-color-500)]',
    textColor: 'text-error-500',
  },
  awaiting_payment: {
    name: 'در انتظار پرداخت',
    borderColor: 'border-[var(--warning-color-500)]',
    textColor: 'text-warning-500',
  },
  awaiting_host: {
    name: 'در انتظار تایید',
    borderColor: 'border-[var(--warning-color-500)]',
    textColor: 'text-warning-500',
  },
  paid: {
    name: 'پرداخت شده',
    borderColor: 'border-[var(--color-success-500)]',
    textColor: 'text-success-500',
  },
  awaiting_payment_installment: {
    name: 'در انتظار پیش پرداخت',
    borderColor: 'border-[var(--warning-color-500)]',
    textColor: 'text-warning-500',
  },
  paid_installment: {
    name: 'پیش پرداخت شده',
    borderColor: 'border-[var(--color-success-400)]',
    textColor: 'text-success-400',
  },
  awaiting_installment_approval: {
    name: 'در انتظار تایید قسط',
    borderColor: 'border-[var(--warning-color-500)]',
    textColor: 'text-warning-500',
  },
};

function TableHead({ children, className }) {
  return (
    <th
      className={cn(
        'w-[calc(100%/3)] items-center justify-center border border-[#E9EFF4] py-3 text-sm md:w-[calc(100%/4)]',
        className,
      )}
    >
      {children}
    </th>
  );
}

function TableCell({ children, className }) {
  return (
    <td
      className={cn(
        'w-[calc(100%/3)] items-center justify-center border border-[#E9EFF4] py-3 text-sm md:w-[calc(100%/4)]',
        className,
      )}
    >
      {children}
    </td>
  );
}

function ManageReservationSingle({ reserveType, reserve }) {
  console.log('reserve :', reserve);
  const formatNumber = num => Number(num).toLocaleString('fa-IR');
  const [open, setOpen] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openCancel, setOpenCancel] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [requestText, setRequestText] = useState(null);

  // Assign values by reserve type
  const reserveTripId = reserveType === 'tour' ? reserve?.tour?.id : reserve?.accommodation?.id;
  const reserveName = reserveType === 'tour' ? reserve?.tour?.name : reserve?.accommodation?.name;
  const departureAt = reserveType === 'tour' ? reserve?.departure_at : reserve?.checkin;
  const returnAt = reserveType === 'tour' ? reserve?.return_at : reserve?.checkout;

  const isAdult = passengerBirthDate => {
    const birthDate = new Date(passengerBirthDate);
    const now = new Date();

    // Calc difference
    let age = now.getFullYear() - birthDate.getFullYear();

    // Check dates
    const monthDiff = now.getMonth() - birthDate.getMonth();
    const dayDiff = now.getDate() - birthDate.getDate();
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--;
    }

    return age >= 6;
  };

  // Send edit request
  const handleEdit = async () => {
    if (!requestText || !requestText.trim()) return;

    const chatInfo = {
      receiver_id: 0,
      receiver_type: 'admin',
      message: `درخواست اصلاح رزرو برای ${reserveType === 'tour' ? 'تور' : 'اقامتگاه'} با شناسه شماره ${reserveTripId} : ${requestText}`,
      reservation_id: reserveTripId,
      topic: 'data_correction',
    };

    setIsSending(true);
    const token = await getToken();
    const { createChatRes, createChatErr } = await createNewChat(token, chatInfo);
    if (createChatRes) {
      setRequestText('');
      setOpenEdit(false);
      toast.success('درخواست ویرایش رزرو شما با موفقیت ارسال شد');
    } else if (createChatErr) {
      toast.error('مشکلی در ثبت درخواست به وجود آمده');
    }
    setIsSending(false);
  };

  // Cancel reservation (UI only)
  const handleCancelReservation = async () => {
    // TODO: call cancel reservation API when available
    toast.success('درخواست لغو رزرو ثبت شد');
    setOpenCancel(false);
  };

  return (
    <>
      {/* Title */}
      <div className="mt-2 md:mt-[15px] md:px-[15px]">
        <div className="bg-secondary-tint-100 flex-start gap-2 rounded-[8px] px-[23px] py-4">
          <div className="masked-icon flex-center h-9 w-9">
            <Icon name={ReservationIcon} className="h-4 w-4" />
          </div>
          <p className="text-lg font-[600]">مدیریت رزروها</p>
        </div>
      </div>
      {/* Content */}
      <div className="mt-[16px] flex flex-col gap-4 md:mt-[24px]">
        {/* Main info */}
        <SectionBox title={reserveName || 'نامشخص'} variant="profile2" titleIcon={GlobalIcon}>
          <div className="mt-[24px]">
            <div className="flex items-center justify-between gap-4 border-b border-[#D3DBE0] pb-[12px] text-sm md:justify-start md:gap-6 md:border-none md:pb-[8px] md:text-base">
              <span>کد رهگیری</span>
              <span className="text-left">{reserve?.tracking_code || 'نامشخص'}</span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-[12px] pb-[8px] text-sm md:justify-start md:gap-6 md:pt-[8px] md:text-base">
              <span>زمان خرید</span>
              <span>
                {`${moment(reserve?.created_at, 'YYYY-MM-DD').locale('fa').format('dddd')} - ${moment(reserve?.created_at, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}` ||
                  'نامشخص'}
              </span>
            </div>
          </div>
        </SectionBox>
        {/* Tour info */}
        <SectionBox
          title={`اطلاعات ${reserveType === 'tour' ? 'تور' : 'اقامتگاه'}`}
          variant="profile2"
          titleIcon={InfoCircleIcon}
        >
          <div className="mt-[24px]">
            <div className="flex flex-col gap-[12px] md:gap-[16px]">
              <div className="flex items-center justify-between gap-4 border-b border-[#D3DBE0] pb-[12px] text-sm md:justify-start md:gap-6 md:border-none md:pb-0 md:text-base">
                <span>زمان برگشت</span>
                <span>
                  {`${moment(returnAt, 'YYYY-MM-DD').locale('fa').format('dddd')} - ${moment(returnAt, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}` ||
                    'نامشخص'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-[#D3DBE0] pb-[12px] text-sm md:justify-start md:gap-6 md:border-none md:pb-0 md:text-base">
                <span>زمان حرکت</span>
                <span>
                  {`${moment(departureAt, 'YYYY-MM-DD').locale('fa').format('dddd')} - ${moment(departureAt, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}` ||
                    'نامشخص'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 text-sm md:mt-0 md:justify-start md:gap-3 md:text-base">
                <span className="font-[600]">
                  مبلغ{' '}
                  {reserve?.status === 'paid_installment' ||
                reserve?.status?.includes('awaiting_installment')
                    ? 'پیش پرداخت'
                    : 'پرداخت'}
                </span>
                <div className="flex-start flex-row-reverse gap-[4px] md:flex-row md:gap-[10px]">
                  <div className="flex-center text-brand-primary gap-1 font-[600]">
                    <p>{formatNumber(reserve?.final_price || 'نامشخص')}</p>
                    <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
                  </div>
                  <button
                    className={`h-[32px] rounded-[8px] border px-[8px] text-[11px] md:px-[16px] md:text-xs ${reserveStatus[reserve?.status].borderColor} ${reserveStatus[reserve?.status].textColor}`}
                  >
                    {reserve?.status_label || 'نامشخص'}
                  </button>
                </div>
                {reserve?.status === 'paid_installment' ||
                reserve?.status?.includes('awaiting_installment') ? (
                  <Link href={`/profile/user/installments`} className="flex-center cursor-pointer">
                    <p className="text-brand-primary text-center text-[14px]">- مشاهده اقساط</p>
                  </Link>
                ) : null}
              </div>
            </div>
            <div className="mt-[24px] flex flex-wrap items-center justify-center gap-[16px] md:justify-end">
              {reserve?.status === 'paid' ? (
                <CustomDialog
                  open={openCancel}
                  setOpen={setOpenCancel}
                  headerIcon={ReservationIcon}
                  hasCloseIcon={false}
                  dialogTrigger={
                    <Button
                      variant="outlined"
                      className="border-error-500 text-error-500 !h-[40px] flex-1 bg-white md:!w-[156px] md:flex-0"
                    >
                      لغو رزرو
                    </Button>
                  }
                >
                  <div className="flex-center my-4 flex-col gap-6 sm:my-6">
                    <p className="text-sm font-[600] sm:text-base">
                      آیا از لغو رزرو اطمینان دارید؟
                    </p>
                    <div className="flex-center gap-1 sm:gap-4">
                      <Button
                        variant="outlined"
                        className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                        onClick={() => setOpenCancel(false)}
                      >
                        انصراف
                      </Button>
                      <Button
                        className="bg-brand-primary !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                        onClick={handleCancelReservation}
                      >
                        تایید
                      </Button>
                    </div>
                  </div>
                </CustomDialog>
              ) : null}
              {reserve?.status !== 'rejected' && reserve?.status !== 'expired' ? (
                <CustomDialog
                  open={openEdit}
                  setOpen={setOpenEdit}
                  headerIcon={ReservationIcon}
                  hasCloseIcon={false}
                  dialogTrigger={
                    <Button variant="outlined" className="!h-[40px] flex-1 md:!w-[156px] md:flex-0">
                      درخواست ویرایش
                    </Button>
                  }
                >
                  <div className="flex-center my-4 flex-col gap-6 sm:my-6">
                    <p className="text-sm font-[600] sm:text-base">
                      درخواست خود برای ویرایش را وارد نمایید
                    </p>
                    <Textarea
                      value={requestText}
                      onChange={e => setRequestText(e.target.value)}
                      placeholder="درخواست شما (الزامی) ..."
                      className="bg-back-100 min-h-[220px] rounded-[8px] !border-none !outline-none"
                    />
                    <div className="flex-center gap-1 sm:gap-4">
                      <Button
                        variant="outlined"
                        className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                        onClick={() => setOpenEdit(false)}
                      >
                        انصراف
                      </Button>
                      <Button
                        className="bg-brand-primary !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                        onClick={handleEdit}
                      >
                        {!isSending ? (
                          'ثبت درخواست'
                        ) : (
                          <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CustomDialog>
              ) : null}
              <Link
                href={`/${reserveType === 'tour' ? 'tours' : 'accommodations'}/${reserveTripId}/confirm?res_code=${reserve?.id}`}
              >
                <Button className="!h-[40px] flex-1 md:!w-[156px] md:flex-0">
                  مشاهده فرایند رزرو
                </Button>
              </Link>
            </div>
          </div>
        </SectionBox>
        {/* Passengers data */}
        <SectionBox title="مشخصات مسافران" variant="profile2" titleIcon={PeopleIcon}>
          <div className="mt-[16px] md:mt-[24px]">
            <div className="overflow-hidden rounded-[8px] border border-[#E0E6F2]">
              <table className="w-full">
                <thead>
                  <tr className="bg-back-50 flex">
                    <TableHead className="flex-center">نام مسافر</TableHead>
                    <TableHead className="flex-center">نوع مسافر</TableHead>
                    <TableHead className="hidden md:flex">تاریخ تولد</TableHead>
                    <TableHead className="hidden md:flex">جنسیت</TableHead>
                    <TableHead className="flex md:hidden">جزئیات</TableHead>
                  </tr>
                </thead>
                <tbody>
                  {reserve.guests.map((guest, index) => {
                    return (
                      <tr className={`flex ${index % 2 !== 0 ? 'bg-back-50' : ''}`} key={guest.id}>
                        <TableCell className="flex-center">
                          {guest?.full_name || 'ثبت نشده'}
                        </TableCell>
                        <TableCell className="flex-center">
                          {(isAdult(guest?.birth_date) ? 'بزرگسال' : 'خردسال') || 'نامشخص'}
                        </TableCell>
                        <TableCell className="hidden md:flex">
                          {moment(guest?.birth_date, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}
                        </TableCell>
                        <TableCell className="hidden md:flex">
                          {guest?.gender === 0 ? 'مونث' : 'مذکر'}
                        </TableCell>
                        <TableCell className="flex md:hidden">
                          <CustomDrawer
                            variant="profile.user"
                            title="مشخصات مسافران"
                            titleIcon={
                              <Icon name={PeopleIcon} className="icon-black h-[20px] w-[20px]" />
                            }
                            placeholder="مشاهده"
                            open={open}
                            setOpen={setOpen}
                            className="!h-auto"
                            titleClassName="text-base"
                            triggerClassName="!text-brand-primary !text-center !text-sm hover:text-brand-primary/80 cursor-pointer"
                          >
                            <div className="bg-back-50 mt-[24px] flex flex-col divide-y divide-[#D3DBE0] rounded-[8px] px-[16px]">
                              <div className="flex-between py-[16px]">
                                <p>نام مسافر:</p>
                                <p>{guest?.full_name || 'ثبت نشده'}</p>
                              </div>
                              <div className="flex-between py-[16px]">
                                <p>نوع مسافر:</p>
                                <p>
                                  {(isAdult(guest?.birth_date) ? 'بزرگسال' : 'خردسال') || 'نامشخص'}
                                </p>
                              </div>
                              <div className="flex-between py-[16px]">
                                <p>تاریخ تولد:</p>
                                <p>
                                  {moment(guest?.birth_date, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}
                                </p>
                              </div>
                              <div className="flex-between py-[16px]">
                                <p>جنسیت:</p>
                                <p>{guest?.gender === 0 ? 'مونث' : 'مذکر'}</p>
                              </div>
                            </div>
                          </CustomDrawer>
                        </TableCell>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </SectionBox>
      </div>
    </>
  );
}

export default ManageReservationSingle;
