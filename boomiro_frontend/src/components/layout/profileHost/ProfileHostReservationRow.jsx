'use client';

import { CustomDialog } from '@/components/ui/dialog';
import Icon from '@/components/ui/icon';
import { TableCell, TableRow } from '@/components/ui/shadcn/table';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { SpinLoading } from '@/components/ui/loading';
import { BuildingIcon, SquareMoreIcon, CheckIconV2 } from '@/icons';
import { Fragment, useState } from 'react';
import moment from 'jalali-moment';
import { getToken } from '@/lib/server/actions/cookies';
import {
  approveReservation,
  rejectReservation,
  cancelReservation,
} from '@/lib/server/actions/profileHost';
import toast from 'react-hot-toast';
import { usePublicStore } from '@/app/store/publicStore';

function ProfileHostReservationRow({ item, index }) {
  const activeRole = usePublicStore(state => state.activeRole);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const statusLabels = {
    paid: 'پرداخت شده',
    awaiting_host: 'در انتظار تایید میزبان',
    awaiting_payment: 'در انتظار پرداخت',
    awaiting_installment_approval: 'در انتظار تایید اقساط',
    cancelled: 'لغو شده',
    rejected: 'رد شده',
    pending: 'در حال بررسی',
  };

  const actionsConfig = [
    {
      key: 'can_approve',
      label: 'تایید رزرو',
      className: 'text-success-500 text-center text-[12px] flex-center cursor-pointer',
      onClick: () => setApproveDialogOpen(true),
    },
    {
      key: 'can_reject',
      label: 'رد کردن',
      className: 'text-error-500 text-center text-[12px] flex-center cursor-pointer',
      onClick: () => setRejectDialogOpen(true),
    },
    {
      key: 'can_cancel',
      label: 'لغو کردن',
      className: 'text-secondary-shade-700 text-[12px] text-center flex-center cursor-pointer',
      onClick: () => setCancelDialogOpen(true),
    },
  ];

  // Utility to split full name into first/last (best-effort)
  const splitName = fullName => {
    if (!fullName || typeof fullName !== 'string') return { firstName: '-', lastName: '-' };
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return { firstName: parts[0], lastName: '-' };
    const lastName = parts.pop();
    const firstName = parts.join(' ');
    return { firstName, lastName };
  };

  const handleDetailsClick = () => {
    setDetailsDialogOpen(true);
  };

  const handleApproveReservation = async () => {
    const token = await getToken();
    setIsUpdating(true);
    const { approveRes, approveErr } = await approveReservation(token, item.id, activeRole);
    if (approveRes) {
      console.log('approveRes :', approveRes);
      toast.success('رزرو با موفقیت تایید شد');
      setApproveDialogOpen(false);
    } else if (approveErr) {
      console.log('approveErr :', approveErr);
      toast.error('مشکلی در تایید رزرو پیش آمده');
      setApproveDialogOpen(false);
    }
    setIsUpdating(false);
  };

  const handleRejectReservation = async () => {
    const token = await getToken();
    setIsUpdating(true);
    const { rejectRes, rejectErr } = await rejectReservation(
      token,
      item.id,
      rejectReason,
      activeRole,
    );
    if (rejectRes) {
      toast.success('رزرو با موفقیت رد شد');
      setRejectDialogOpen(false);
      setRejectReason('');
    } else if (rejectErr) {
      console.log('rejectErr :', rejectErr);
      toast.error('مشکلی در رد کردن رزرو پیش آمده');
    }
    setIsUpdating(false);
  };

  const handleCancelReservation = async () => {
    const token = await getToken();
    setIsUpdating(true);
    const { cancelRes, cancelErr } = await cancelReservation(
      token,
      item.id,
      cancelReason,
      activeRole,
    );
    if (cancelRes) {
      toast.success('رزرو با موفقیت لغو شد');
      setCancelDialogOpen(false);
      setCancelReason('');
    } else if (cancelErr) {
      toast.error('مشکلی در لغو کردن رزرو پیش آمده');
    }
    setIsUpdating(false);
  };

  const guestsArray = Array.isArray(item?.guests) ? item.guests : [];

  console.log('Row Item: ', item);

  return (
    <Fragment>
      <TableRow
        className={`hover:bg-brand-primary/20 h-[86px] !border-0 ${
          index % 2 === 0 ? 'bg-[#F9F9F9]' : 'bg-white'
        }`}
      >
        <TableCell className="p-[10px] text-right text-[12px] text-[#5E5E5E]">
          {item.user_details?.full_name}
        </TableCell>
        <TableCell className="p-[10px] text-center text-[12px] text-[#5E5E5E]">
          {item.user_type}
        </TableCell>
        <TableCell className="p-[10px] text-center text-[12px] text-[#5E5E5E]">
          {activeRole === 'boombaan' ? item?.subject?.accommodation_name : item?.subject?.tour_name}
        </TableCell>
        <TableCell className="p-[10px] text-center text-[12px] text-[#5E5E5E]">
          {item.registration_date_persian}
        </TableCell>
        <TableCell className="p-[10px] text-center text-[12px]">
          <span
            className={`text-[12px] font-[600] ${
              item?.reservation_status?.status === 'paid'
                ? 'text-success-500'
                : item?.reservation_status?.status === 'awaiting_host' ||
                    item?.reservation_status?.status === 'awaiting_payment'
                  ? 'text-brand-secondary'
                  : item?.reservation_status?.status === 'cancelled' ||
                      item?.reservation_status?.status === 'rejected'
                    ? 'text-error-500'
                    : 'text-[#4A51FF]'
            }`}
          >
            {statusLabels[item?.reservation_status?.status] || 'نامشخص'}
          </span>
        </TableCell>
        <TableCell className="p-[10px] text-center text-[12px] text-[#5E5E5E]">
          <div className="flex-center w-full">
            <div className={`flex-center w-full gap-[6px]`}>
              {actionsConfig.map(action =>
                item[action.key] ? (
                  <button
                    key={action.key}
                    className={action.className}
                    onClick={() => action.onClick(item.id)}
                  >
                    {action.label}
                  </button>
                ) : null,
              )}
            </div>
          </div>
        </TableCell>
        <TableCell className="p-[10px] text-center text-[12px] text-[#5E5E5E]">
          <button onClick={handleDetailsClick} className="cursor-pointer hover:opacity-70">
            <Icon name={SquareMoreIcon} className="icon-24 icon-gray-9a" />
          </button>
        </TableCell>
      </TableRow>
      <CustomDialog
        headerIcon={BuildingIcon}
        open={detailsDialogOpen}
        setOpen={setDetailsDialogOpen}
        title="جزئیات رزرو"
        className="max-w-[90vw] sm:max-w-[600px] lg:max-w-[700px]"
        dialogTrigger={<button className="hidden" />}
      >
        <div className="custom-scrollbar max-h-[70vh] w-full overflow-y-auto" dir="ltr">
          <div className="flex flex-col gap-3 p-3 sm:gap-4 sm:p-4" dir="rtl">
            {/* Passengers List */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-txt-900 text-base font-semibold sm:text-lg">
                  {activeRole === 'tourleader' ? 'شرکت‌کنندگان' : 'مسافران'}
                </h3>
                <span className="text-txt-500 text-xs sm:text-sm">
                  {guestsArray.length > 0 ? `${guestsArray.length} نفر` : ''}
                </span>
              </div>

              {guestsArray.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {guestsArray.map((guest, i) => {
                    return (
                      <div key={i} className="rounded-md border border-gray-200 bg-white p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <p className="text-txt-900 text-sm font-semibold">
                            {activeRole === 'tourleader' ? `شرکت‌کننده ${i + 1}` : `مسافر ${i + 1}`}
                          </p>
                          {/* {guest?.type ? (
                                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                                          {guest.type}
                                        </span>
                                      ) : null} */}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <span className="text-txt-500 text-xs sm:text-sm">
                              نام و نام خانوادگی :
                            </span>
                            <p className="text-txt-900 text-sm font-medium sm:text-base">
                              {guest?.full_name}
                            </p>
                          </div>

                          {guest?.national_code ? (
                            <div>
                              <span className="text-txt-500 text-xs sm:text-sm">کد ملی:</span>
                              <p className="text-txt-900 text-sm font-medium sm:text-base">
                                {guest.national_code}
                              </p>
                            </div>
                          ) : null}

                          {guest?.birth_date || guest?.birthDate ? (
                            <div>
                              <span className="text-txt-500 text-xs sm:text-sm">تاریخ تولد:</span>
                              <p className="text-txt-900 text-sm font-medium sm:text-base">
                                {guest.birth_date || guest.birthDate}
                              </p>
                            </div>
                          ) : null}
                          {guest?.gender ? (
                            <div>
                              <span className="text-txt-500 text-xs sm:text-sm">جنسیت:</span>
                              <p className="text-txt-900 text-sm font-medium sm:text-base">
                                {guest.gender}
                              </p>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-txt-500 text-xs sm:text-sm">
                      {activeRole === 'tourleader' ? 'نام سرپرست گروه:' : 'نام مسافر:'}
                    </span>
                    <p className="text-txt-900 text-sm font-medium sm:text-base">
                      {item.user_details?.full_name}
                    </p>
                  </div>
                  <div>
                    <span className="text-txt-500 text-xs sm:text-sm">شماره تماس:</span>
                    <p className="text-txt-900 text-sm font-medium sm:text-base">
                      {item.user_details?.mobile}
                    </p>
                  </div>
                  <div>
                    <span className="text-txt-500 text-xs sm:text-sm">
                      {activeRole === 'tourleader' ? 'تعداد شرکت‌کنندگان:' : 'تعداد مسافران:'}
                    </span>
                    <p className="text-txt-900 text-sm font-medium sm:text-base">
                      {item.subject?.guests_count || 1} نفر
                    </p>
                  </div>
                  <div>
                    <span className="text-txt-500 text-xs sm:text-sm">کد ملی:</span>
                    <p className="text-txt-900 text-sm font-medium sm:text-base">
                      {item.guests?.[0]?.national_code || 'ندارد'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Reservation Details */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
              <h3 className="text-txt-900 mb-3 text-base font-semibold sm:text-lg">
                {activeRole === 'tourleader' ? 'جزئیات رزرو تور' : 'جزئیات رزرو'}
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeRole === 'tourleader' ? (
                  // Tour reservation details
                  <>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">نام تور:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.subject?.tour_name || item.subject?.tour_title}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">کد پیگیری:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.tracking_code}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ شروع:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.subject?.start_date
                          ? moment(item.subject.start_date).format('jYYYY/jMM/jDD')
                          : 'تعیین نشده'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ پایان:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.subject?.end_date
                          ? moment(item.subject.end_date).format('jYYYY/jMM/jDD')
                          : 'تعیین نشده'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تعداد شرکت‌کنندگان:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.subject?.guests_count} نفر
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ ثبت‌نام:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.registration_date_persian}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">مبلغ نهایی:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.financial?.final_price
                          ? Number(item.financial.final_price).toLocaleString('fa-IR') + ' تومان'
                          : 'نامشخص'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">نوع پرداخت:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.financial?.payment_type || 'نامشخص'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">وضعیت:</span>
                      <p
                        className={`inline-block rounded-md px-2 py-1 text-sm font-medium sm:text-base ${
                          item.reservation_status?.status === 'paid'
                            ? 'text-success-500 bg-success-500/10'
                            : item.reservation_status?.status === 'awaiting_host' ||
                                item.reservation_status?.status === 'awaiting_payment'
                              ? 'text-brand-primary bg-brand-primary/10'
                              : 'text-error-500 bg-error-500/10'
                        }`}
                      >
                        {item.reservation_status?.status_label}
                      </p>
                    </div>
                    {item.important_dates && (
                      <>
                        {item.important_dates.sent_confirm_date_time && (
                          <div className="space-y-1">
                            <span className="text-txt-500 text-xs sm:text-sm">
                              تاریخ ارسال تأیید:
                            </span>
                            <p className="text-txt-900 text-sm font-medium sm:text-base">
                              {moment(item.important_dates.sent_confirm_date_time).format(
                                'jYYYY/jMM/jDD HH:mm',
                              )}
                            </p>
                          </div>
                        )}
                        {item.important_dates.expire_confirm_date_time && (
                          <div className="space-y-1">
                            <span className="text-txt-500 text-xs sm:text-sm">انقضای تأیید:</span>
                            <p className="text-txt-900 text-sm font-medium sm:text-base">
                              {moment(item.important_dates.expire_confirm_date_time).format(
                                'jYYYY/jMM/jDD HH:mm',
                              )}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  // Accommodation reservation details
                  <>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">اقامتگاه:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.subject?.accommodation_name}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">کد پیگیری:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.tracking_code}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ ورود:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {moment(item.subject?.checkin).format('jYYYY/jMM/jDD')}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ خروج:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {moment(item.subject?.checkout).format('jYYYY/jMM/jDD')}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تعداد مهمان:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.subject?.guests_count} نفر
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ ثبت:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {item.registration_date_persian}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">وضعیت:</span>
                      <p
                        className={`inline-block rounded-md px-2 py-1 text-sm font-medium sm:text-base ${
                          item.reservation_status?.status === 'paid'
                            ? 'text-success-500 bg-success-500/10'
                            : item.reservation_status?.status === 'awaiting_host' ||
                                item.reservation_status?.status === 'awaiting_payment'
                              ? 'text-brand-primary bg-brand-primary/10'
                              : 'text-error-500 bg-error-500/10'
                        }`}
                      >
                        {item.reservation_status?.status_label ||
                          item.reservation_status?.status ||
                          'نامشخص'}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Special Requests */}
            {/* <div className="rounded-lg bg-yellow-50 p-4">
                          <h3 className="mb-3 text-lg font-semibold text-gray-800">
                            درخواست‌های ویژه
                          </h3>
                          <p className="text-gray-700">{item.specialRequests}</p>
                        </div> */}
          </div>
        </div>
      </CustomDialog>

      {/* Approve Reservation Dialog */}
      <CustomDialog
        open={approveDialogOpen}
        setOpen={setApproveDialogOpen}
        headerIcon={CheckIconV2}
        hasCloseIcon={false}
        dialogClassName="lg:!min-w-[680px] !px-4"
        dialogTrigger={<button className="hidden" />}
      >
        <div className="flex-center my-4 flex-col gap-4 md:my-6 md:gap-6">
          <p className="text-sm font-[600] md:text-base">آیا از تایید رزرو مطمئن هستید؟</p>
          <div className="flex-center gap-1 md:gap-4">
            <Button
              variant="outlined"
              onClick={() => setApproveDialogOpen(false)}
              className="border-error-500 text-error-500 hover:text-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
            >
              انصراف
            </Button>
            <Button
              onClick={handleApproveReservation}
              className="bg-brand-primary !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
            >
              {!isUpdating ? (
                'تایید رزرو'
              ) : (
                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
              )}
            </Button>
          </div>
        </div>
      </CustomDialog>

      {/* Reject Reservation Dialog */}
      <CustomDialog
        open={rejectDialogOpen}
        setOpen={setRejectDialogOpen}
        headerIcon={CheckIconV2}
        hasCloseIcon={false}
        dialogClassName="lg:!min-w-[680px] !px-4"
        dialogTrigger={<button className="hidden" />}
      >
        <div className="flex-center my-4 flex-col gap-4 md:my-6 md:gap-6">
          <p className="text-sm font-[600] md:text-base">آیا از رد کردن رزرو مطمئن هستید؟</p>
          <Textarea
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            placeholder="دلیل رد کردن... (اختیاری)"
            className="bg-back-100 min-h-[220px] rounded-[8px] !border-none !outline-none"
          />
          <div className="flex-center gap-1 md:gap-4">
            <Button
              variant="outlined"
              onClick={() => setRejectDialogOpen(false)}
              className="border-error-500 text-error-500 hover:text-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
            >
              انصراف
            </Button>
            <Button
              onClick={handleRejectReservation}
              className="bg-brand-primary !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
            >
              {!isUpdating ? (
                'رد کردن'
              ) : (
                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
              )}
            </Button>
          </div>
        </div>
      </CustomDialog>

      {/* Cancel Reservation Dialog */}
      <CustomDialog
        open={cancelDialogOpen}
        setOpen={setCancelDialogOpen}
        headerIcon={CheckIconV2}
        hasCloseIcon={false}
        dialogClassName="lg:!min-w-[680px] !px-4"
        dialogTrigger={<button className="hidden" />}
      >
        <div className="flex-center my-4 flex-col gap-4 md:my-6 md:gap-6">
          <p className="text-sm font-[600] md:text-base">آیا از لغو کردن رزرو مطمئن هستید؟</p>
          <Textarea
            value={cancelReason}
            onChange={e => setCancelReason(e.target.value)}
            placeholder="دلیل لغو کردن... (اختیاری)"
            className="bg-back-100 min-h-[220px] rounded-[8px] !border-none !outline-none"
          />
          <div className="flex-center gap-1 md:gap-4">
            <Button
              variant="outlined"
              onClick={() => setCancelDialogOpen(false)}
              className="border-error-500 text-error-500 hover:text-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
            >
              انصراف
            </Button>
            <Button
              onClick={handleCancelReservation}
              className="bg-brand-primary !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
            >
              {!isUpdating ? (
                'لغو کردن'
              ) : (
                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
              )}
            </Button>
          </div>
        </div>
      </CustomDialog>
    </Fragment>
  );
}

export default ProfileHostReservationRow;
