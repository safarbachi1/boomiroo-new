'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';

import { usePublicStore } from '@/app/store/publicStore';
import { CircleCountdown } from '../countdown';
import { SpinLoading } from '../loading';
import {
  cancelReservationAccommodation,
  cancelReservationTours,
  getAccommodationReservationStatus,
  getTourReservationStatus,
} from '@/lib/server/actions/reservation';
import { getToken } from '@/lib/server/actions/cookies';

function StatusCard({
  user,
  initialDuration,
  initialStatus,
  initialLabel,
  trackingCode,
  initialDatetime,
  type,
}) {
  console.log('Init stat :', initialStatus);

  const searchParams = useSearchParams();
  const router = useRouter();
  const statusFromStore = usePublicStore(state => state.status);
  const setStatus = usePublicStore(state => state.setStatus);
  const setShowLogin = usePublicStore(state => state.setShowLogin);

  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(initialDuration);
  const [label, setLabel] = useState(initialLabel);
  const [datetime, setDatetime] = useState(initialDatetime || '');
  const [isPending, startTransition] = useTransition();

  const resCode = searchParams.get('res_code');
  const isTour = type === 'tour';
  // Prefer server status so refresh keeps the user on the correct paid/confirm state
  const status = statusFromStore || initialStatus;

  if (!user) {
    toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
    setShowLogin(true);
  }

  const cancelFuncs = {
    tour: cancelReservationTours,
    accommodation: cancelReservationAccommodation,
  };

  const statusFuncs = {
    tour: getTourReservationStatus,
    accommodation: getAccommodationReservationStatus,
  };

  const finalStatuses = [
    'rejected',
    'cancelled',
    'expired',
    'paid',
    'awaiting_installment_approval-approved',
    'awaiting_installment_approval-rejected',
  ];

  const STATUS_CONFIG = {
    awaiting_host: {
      title: label,
      message: `حداکثر تا ${datetime}، نتیجه درخواست رزرو ${isTour ? 'تور' : 'شما'} به شماره ${user?.mobile} ارسال خواهد شد. پس از تأیید ${isTour ? 'برگزارکننده' : 'میزبان'}، می‌توانید هزینه ${isTour ? 'تور' : 'اقامتگاه'} را پرداخت کرده و رزرو خود را نهایی کنید. در حین انتظار می‌توانید این صفحه را ترک کنید.`,
      showCancel: true,
    },
    awaiting_payment: {
      title: label,
      message: `رزرو شما تأیید شده است. لطفاً پرداخت خود را تا پیش از پایان مهلت مشخص‌شده انجام دهید تا ${isTour ? 'ثبت‌نام تور' : 'رزرو'} قطعی شود. پس از پرداخت، اطلاعات کامل ${isTour ? 'تور' : 'اقامتگاه'} برای شما ارسال خواهد شد.`,
      showCancel: true,
    },
    paid: {
      title: 'پرداخت موفق',
      message: isTour
        ? 'پرداخت شما با موفقیت انجام شد. رزرو شما نهایی شده و اطلاعات کامل تور برای شما ارسال شده است.'
        : 'پرداخت شما با موفقیت انجام شد و رزرو نهایی شده است. برای مشاهده موقعیت دقیق اقامتگاه روی دکمه پیش‌نمایش کلیک کنید.',
      showCancel: false,
    },
    expired: {
      title: 'منقضی شده',
      message: `مهلت پرداخت برای این رزرو به پایان رسیده است و درخواست شما منقضی شده است.`,
      showCancel: false,
    },
    rejected: {
      title: 'رد شده',
      message: `متأسفانه ${isTour ? 'برگزارکننده تور' : 'میزبان'} با درخواست شما موافقت نکرد.`,
      showCancel: false,
    },
    cancelled: {
      title: 'لغو شده',
      message: `این رزرو توسط شما یا ${isTour ? 'برگزارکننده' : 'میزبان'} لغو شده است.`,
      showCancel: false,
    },
    'awaiting_installment_approval-pending_review': {
      title: 'در انتظار تایید اقساط توسط ادمین',
      message: `در انتظار تأیید اقساط توسط ادمین هستید.`,
      showCancel: true,
    },
    'awaiting_installment_approval-approved': {
      title: 'تایید شده',
      message: isTour
        ? 'اقساط شما توسط ادمین تأیید شده است.'
        : 'اقساط شما توسط ادمین تأیید شده است. برای مشاهده موقعیت دقیق اقامتگاه روی دکمه پیش‌نمایش کلیک کنید.',
      showCancel: false,
    },
    'awaiting_installment_approval-rejected': {
      title: 'رد شده',
      message: `اقساط شما توسط ادمین تایید نشده است.`,
      showCancel: false,
    },
  };

  const handleCancelReservation = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const cancelFunc = isTour ? cancelFuncs.tour : cancelFuncs.accommodation;

      const { cancelRes } = await cancelFunc(resCode, token);
      if (cancelRes) {
        setStatus('cancelled');
        toast.error(cancelRes.message);
      } else {
        toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (finalStatuses.includes(status)) return;

    const interval = setInterval(() => {
      startTransition(async () => {
        const token = await getToken();
        const getStatusFunc = isTour ? statusFuncs.tour : statusFuncs.accommodation;
        const { statRes, statErr } = await getStatusFunc(resCode, token);

        if (!statRes) return console.error('Error updating the status:', statErr);

        const {
          status: newStatus,
          status_label,
          expire_confirm_date_time_shamsi,
          expire_payment_date_time_shamsi,
          seconds_left_to_expire_confirm,
          seconds_left_to_expire_payment,
          seconds_left_to_approval_expire,
          installment_status,
        } = statRes;

        setStatus(
          newStatus === 'awaiting_installment_approval'
            ? `${newStatus}-${installment_status}`
            : newStatus,
        );
        setLabel(status_label);
        setDatetime(
          newStatus === 'awaiting_host'
            ? expire_confirm_date_time_shamsi
            : newStatus === 'awaiting_payment'
              ? expire_payment_date_time_shamsi
              : '',
        );
        setDuration(
          newStatus === 'awaiting_host'
            ? seconds_left_to_expire_confirm
            : newStatus === 'awaiting_payment'
              ? seconds_left_to_expire_payment
              : newStatus === 'awaiting_installment_approval'
                ? seconds_left_to_approval_expire
                : '',
        );
      });
    }, 300000);

    return () => clearInterval(interval);
  }, [resCode, status, isTour]);

  useEffect(() => {
    if (initialStatus) setStatus(initialStatus);
  }, [initialStatus, setStatus]);

  const config = STATUS_CONFIG[status] || {};

  return (
    <section className="border-back-200 mt-[30px] flex h-full w-full items-center gap-[8px] rounded-[32px] border bg-white py-[15px]">
      <div className="flex w-full flex-col items-center justify-center gap-[30px] p-[20px] lg:flex-row lg:justify-between">
        <div className="flex-center w-full lg:w-[20%]">
          <CircleCountdown duration={duration} status={status} setStatus={setStatus} />
        </div>

        <div className="flex w-full flex-col items-center gap-[16px] lg:w-[80%]">
          <h2
            className={`${
              ['paid', 'awaiting_installment_approval-approved'].includes(status)
                ? 'text-success-500'
                : 'text-txt-900'
            } text-center text-[24px] font-[700] md:text-[32px]`}
          >
            {config.title}
          </h2>

          <p className="text-txt-500 self-stretch text-right text-[16px]">{config.message}</p>

          {trackingCode && (
            <p className="text-txt-500 self-stretch text-right text-[16px] font-[600]">
              کد پیگیری رزرو شما: <span>{trackingCode}</span>
            </p>
          )}

          {config.showCancel && (
            <button
              className="text-error-500 flex-center cursor-pointer rounded-[4px] p-[4px_8px] text-center text-[16px] font-[600]"
              onClick={handleCancelReservation}
            >
              {loading ? <SpinLoading className="border-error-500 border-4" /> : 'لغو درخواست'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default StatusCard;
