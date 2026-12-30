'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/shadcn/table';
import Icon from '@/components/ui/icon';
import { DollarIcon, SquareMoreIcon } from '@/icons';
import { CustomDialog } from '@/components/ui/dialog';
import { Fragment, useState } from 'react';

function ProfileHostTransactionsTable({ transactions }) {
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const handleDetailsClick = transaction => {
    setSelectedTransaction(transaction);
    setDetailsDialogOpen(true);
  };

  return (
    <div className="overflow-hidden rounded-[8px] border border-gray-200">
      {/* Table header */}
      <Table className="min-w-full">
        <TableHeader className="w-full bg-[#B7E8E7]">
          <TableRow className="w-full !border-0 hover:bg-transparent">
            <TableHead className="text-brand-primary p-[10px] text-right text-[16px] font-[600]">
              شناسه تراکنش
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[16px] font-[600]">
              مبلغ ( تومان)
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[16px] font-[600]">
              نوع عملیات
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-left text-[16px] font-[600]">
              تاریخ و ساعت
            </TableHead>
            <TableHead className="text-brand-primary p-[10px] text-center text-[16px] font-[600]">
              جزئیات تراکنش
            </TableHead>
          </TableRow>
        </TableHeader>

        {/* Scrollable body */}
        <TableBody>
          {transactions?.map((item, index) => (
            <TableRow
              key={index}
              className="hover:bg-brand-primary/20 !border-0 odd:bg-[#F9F9F9] even:bg-white"
            >
              <TableCell className="p-[10px] text-right text-[16px] font-[600] text-[#353535]">
                {Number(item.id).toLocaleString('fa-IR', { useGrouping: false })}
              </TableCell>
              <TableCell className="p-[10px] text-center text-[14px] text-[#353535]">
                {item.amount_formatted}
              </TableCell>
              <TableCell
                className={`p-[10px] text-center text-[14px] ${item.type == 1 ? 'text-success-500' : 'text-error-500'}`}
              >
                {item.type_label}
              </TableCell>
              <TableCell className="p-[10px] text-left text-[14px] text-[#353535]">
                {item.created_at_formatted}
              </TableCell>
              <TableCell className="p-[10px] text-center text-[14px] text-[#353535]">
                <button
                  onClick={() => handleDetailsClick(item)}
                  className="cursor-pointer hover:opacity-70"
                >
                  <Icon name={SquareMoreIcon} className="icon-24 icon-gray-9a" />
                </button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Transaction Details Dialog */}
      <CustomDialog
        headerIcon={DollarIcon}
        open={detailsDialogOpen}
        setOpen={setDetailsDialogOpen}
        title="جزئیات تراکنش"
        className="max-w-[90vw] sm:max-w-[600px] lg:max-w-[700px]"
        dialogTrigger={<button className="hidden" />}
      >
        <div className="custom-scrollbar max-h-[70vh] w-full overflow-y-auto" dir="ltr">
          <div className="flex flex-col gap-3 p-3 sm:gap-4 sm:p-4" dir="rtl">
            {selectedTransaction && (
              <Fragment>
                {/* Transaction Information */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                  <h3 className="text-txt-900 mb-3 text-base font-semibold sm:text-lg">
                    اطلاعات تراکنش
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">شناسه تراکنش:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {Number(selectedTransaction.id).toLocaleString('fa-IR', {
                          useGrouping: false,
                        })}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">مبلغ تراکنش:</span>
                      <p
                        className={`text-sm font-semibold sm:text-base ${selectedTransaction.type == 1 ? 'text-success-500' : 'text-error-500'}`}
                      >
                        {selectedTransaction.amount_formatted}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">نوع عملیات:</span>
                      <p
                        className={`inline-block rounded-md px-2 py-1 text-sm font-medium sm:text-base ${
                          selectedTransaction.type == 1
                            ? 'text-success-500 bg-success-500/10'
                            : 'text-error-500 bg-error-500/10'
                        }`}
                      >
                        {selectedTransaction.type_label}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ و ساعت:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {selectedTransaction.created_at_formatted}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Wallet Information */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                  <h3 className="text-txt-900 mb-3 text-base font-semibold sm:text-lg">
                    اطلاعات کیف پول
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">موجودی قبل از تراکنش:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {selectedTransaction.before_wallet !== undefined
                          ? Number(selectedTransaction.before_wallet).toLocaleString('fa-IR') +
                            ' تومان'
                          : 'در دسترس نیست'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">موجودی بعد از تراکنش:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {selectedTransaction.after_wallet !== undefined
                          ? Number(selectedTransaction.after_wallet).toLocaleString('fa-IR') +
                            ' تومان'
                          : 'در دسترس نیست'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Transaction Description */}
                {selectedTransaction.description && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <h3 className="text-txt-900 mb-3 text-base font-semibold sm:text-lg">
                      توضیحات تراکنش
                    </h3>
                    <p className="text-txt-700 text-sm leading-relaxed sm:text-base">
                      {selectedTransaction.description}
                    </p>
                  </div>
                )}

                {/* Reservation Details */}
                {selectedTransaction.reservation && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                    <h3 className="text-txt-900 mb-3 text-base font-semibold sm:text-lg">
                      جزئیات رزرو
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <span className="text-txt-500 text-xs sm:text-sm">نوع رزرو:</span>
                        <p className="text-txt-900 text-sm font-medium sm:text-base">
                          {selectedTransaction.reservation.type === 'accommodation'
                            ? 'اقامتگاه'
                            : selectedTransaction.reservation.type || 'اقامتگاه'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-txt-500 text-xs sm:text-sm">وضعیت رزرو:</span>
                        <p
                          className={`inline-block rounded-md px-2 py-1 text-sm font-medium sm:text-base ${
                            selectedTransaction.reservation.status === 'paid' ||
                            selectedTransaction.reservation.status === 'confirmed'
                              ? 'text-success-500 bg-success-500/10'
                              : selectedTransaction.reservation.status === 'cancelled' ||
                                  selectedTransaction.reservation.status === 'rejected'
                                ? 'text-error-500 bg-error-500/10'
                                : 'text-brand-primary bg-brand-primary/10'
                          }`}
                        >
                          {selectedTransaction.label_state ||
                            selectedTransaction.reservation.status ||
                            'در دسترس نیست'}
                        </p>
                      </div>
                      {selectedTransaction.reservation.title && (
                        <div className="space-y-1 sm:col-span-2">
                          <span className="text-txt-500 text-xs sm:text-sm">نام اقامتگاه:</span>
                          <p className="text-txt-900 text-sm font-medium sm:text-base">
                            {selectedTransaction.reservation.title}
                          </p>
                        </div>
                      )}
                      {selectedTransaction.passenger && (
                        <div className="space-y-1 sm:col-span-2">
                          <span className="text-txt-500 text-xs sm:text-sm">نام مسافر:</span>
                          <p className="text-txt-900 text-sm font-medium sm:text-base">
                            {selectedTransaction.passenger.name_full}
                          </p>
                        </div>
                      )}
                      {selectedTransaction.reservation.final_price && (
                        <div className="space-y-1 sm:col-span-2">
                          <span className="text-txt-500 text-xs sm:text-sm">قیمت کل رزرو:</span>
                          <p className="text-brand-primary text-sm font-semibold sm:text-base">
                            {Number(selectedTransaction.reservation.final_price).toLocaleString(
                              'fa-IR',
                            )}{' '}
                            تومان
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Additional Transaction Information */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:p-4">
                  <h3 className="text-txt-900 mb-3 text-base font-semibold sm:text-lg">
                    اطلاعات تکمیلی
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">بخش تراکنش:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {selectedTransaction.label_section || 'نامشخص'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">نوع پرداخت:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {selectedTransaction.online_payment ? 'آنلاین' : 'غیر آنلاین'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">وضعیت تراکنش:</span>
                      <p
                        className={`inline-block rounded-md px-2 py-1 text-sm font-medium sm:text-base ${
                          selectedTransaction.is_successful
                            ? 'text-success-500 bg-success-500/10'
                            : selectedTransaction.is_pending
                              ? 'text-brand-primary bg-brand-primary/10'
                              : 'text-error-500 bg-error-500/10'
                        }`}
                      >
                        {selectedTransaction.is_successful
                          ? 'پرداخت شده'
                          : selectedTransaction.is_pending
                            ? 'در انتظار پرداخت'
                            : selectedTransaction.is_charge
                              ? 'شارژ'
                              : selectedTransaction.is_deduction
                                ? 'کسر'
                                : 'نامشخص'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-500 text-xs sm:text-sm">تاریخ شمسی:</span>
                      <p className="text-txt-900 text-sm font-medium sm:text-base">
                        {selectedTransaction.created_at_shamsi || 'در دسترس نیست'}
                      </p>
                    </div>
                  </div>
                </div>
              </Fragment>
            )}
          </div>
        </div>
      </CustomDialog>
    </div>
  );
}

export default ProfileHostTransactionsTable;
