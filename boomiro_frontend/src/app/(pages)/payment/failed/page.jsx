'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import toast from 'react-hot-toast';
import Icon from '@/components/ui/icon';
import { CloseCircleFillPrimaryIcon, ReceiptIcon, CardIconV2, WarningIcon } from '@/icons';
import { motion } from 'framer-motion';

export default function PaymentFailed() {
  const searchParams = useSearchParams();
  const [paymentDetails, setPaymentDetails] = useState({});

  useEffect(() => {
    // دریافت پارامترهای URL از بک‌اند
    const details = {
      amount: searchParams.get('amount'),
      refId: searchParams.get('ref_id'),
      transactionId: searchParams.get('transaction_id'),
      date: searchParams.get('date'),
      status: searchParams.get('status'),
      errorMessage: searchParams.get('error_message'),
      errorCode: searchParams.get('error_code'),
    };
    setPaymentDetails(details);
  }, [searchParams]);

  const formatNumber = num => {
    return Number(num).toLocaleString('fa-IR');
  };

  const copyToClipboard = text => {
    navigator.clipboard.writeText(text);
    toast.success('کپی شد');
  };

  return (
    <div className="min-h-screen bg-white px-4 py-8">
      <div className="container mx-auto">
        <div className="mx-auto max-w-lg">
          <motion.div
            className="w-full rounded-[12px] bg-white pb-[20px] md:px-[15px] md:pt-[15px] md:pb-[33px]"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.8,
              delay: 0.2,
              ease: [0.25, 0.46, 0.45, 0.94],
              type: 'spring',
              stiffness: 100,
              damping: 15,
            }}
          >
            {/* Title - مشابه SectionBox */}
            <div className="bg-secondary-tint-100 flex-start gap-2 rounded-[8px] px-[23px] py-4 mb-6">
              <div className="masked-icon bg-error-500 flex-center h-9 w-9">
                <Icon name={CloseCircleFillPrimaryIcon} className="icon-white h-4 w-4" />
              </div>
              <p className="text-lg font-[600]">پرداخت ناموفق</p>
            </div>

            {/* Content - مشابه SectionBox */}
            <div className="px-[15px]">
              <div className="space-y-6">
                {/* Error Message */}
                {paymentDetails.errorMessage && (
                  <div className="bg-gradient-to-r from-error-50 to-warning-50 rounded-[8px] p-4 border border-error-200/30">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="masked-icon bg-warning-500 flex-center h-8 w-8">
                        <Icon name={WarningIcon} className="icon-white h-4 w-4" />
                      </div>
                      <span className="text-txt-900 font-[600]">علت خطا</span>
                    </div>
                    <p className="text-sm text-error-500 leading-relaxed">
                      {paymentDetails.errorMessage}
                    </p>
                  </div>
                )}

                {/* Amount */}
                {paymentDetails.amount && (
                  <div className="bg-gradient-to-r from-error-50 to-warning-50 rounded-[8px] p-4 border border-error-200/30">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="masked-icon bg-brand-primary flex-center h-8 w-8">
                        <Icon name={CardIconV2} className="icon-white h-4 w-4" />
                      </div>
                      <span className="text-txt-900 font-[600]">مبلغ تراکنش</span>
                    </div>
                    <div className="text-center py-2">
                      <span className="text-2xl font-bold text-error-500">
                        {formatNumber(paymentDetails.amount)}
                      </span>
                      <span className="text-lg text-txt-500 mr-2">تومان</span>
                    </div>
                  </div>
                )}

                {/* Transaction Details */}
                <div className="bg-back-50 rounded-[8px] p-4 shadow-md">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="masked-icon bg-error-500 flex-center h-8 w-8">
                      <Icon name={ReceiptIcon} className="icon-white h-4 w-4" />
                    </div>
                    <span className="text-txt-900 font-[600]">جزئیات تراکنش</span>
                  </div>
                  
                  <div className="space-y-3">
                    {/* Reference ID */}
                    {paymentDetails.refId && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-txt-500 text-sm">شماره مرجع</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-txt-900 bg-white px-3 py-1 rounded-[6px] border border-back-200">
                            {paymentDetails.refId}
                          </span>
                          <button
                            onClick={() => copyToClipboard(paymentDetails.refId)}
                            className="text-txt-400 hover:text-brand-primary p-1 transition-colors"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Transaction ID */}
                    {paymentDetails.transactionId && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-txt-500 text-sm">شماره تراکنش</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-txt-900 bg-white px-3 py-1 rounded-[6px] border border-back-200">
                            {paymentDetails.transactionId}
                          </span>
                          <button
                            onClick={() => copyToClipboard(paymentDetails.transactionId)}
                            className="text-txt-400 hover:text-brand-primary p-1 transition-colors"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Error Code */}
                    {paymentDetails.errorCode && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-txt-500 text-sm">کد خطا</span>
                        <span className="text-sm text-error-500 bg-error-50 px-3 py-1 rounded-[6px] border border-error-200 font-mono">
                          {paymentDetails.errorCode}
                        </span>
                      </div>
                    )}

                    {/* Date */}
                    {paymentDetails.date && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-txt-500 text-sm">تاریخ و زمان</span>
                        <span className="text-sm text-txt-900 bg-white px-3 py-1 rounded-[6px] border border-back-200">
                          {paymentDetails.date}
                        </span>
                      </div>
                    )}

                    {/* Status */}
                    <div className="flex items-center justify-between py-2">
                      <span className="text-txt-500 text-sm">وضعیت</span>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                        <span className="text-error-500 text-sm font-[600]">ناموفق</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Help Information */}
                <div className="bg-[#FEF3E4] rounded-[8px] p-4 border border-input">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="masked-icon bg-warning-500 flex-center h-8 w-8">
                      <Icon name={WarningIcon} className="icon-white h-4 w-4" />
                    </div>
                    <span className="text-txt-900 font-[600]">اطلاعات مهم</span>
                  </div>
                  <ul className="space-y-2 text-sm text-txt-500">
                    <li className="flex items-start gap-2">
                      <div className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-warning-500"></div>
                      در صورت کسر مبلغ از حساب، طی ۲۴ ساعت بازگردانده می‌شود
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-warning-500"></div>
                      می‌توانید مجدداً تلاش کنید
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-warning-500"></div>
                      در صورت تکرار مشکل با پشتیبانی تماس بگیرید
                    </li>
                  </ul>
                </div>

                {/* Back to Home Button */}
                <div className="pt-4">
                  <Link href="/" className="block">
                    <Button className="w-full rounded-[8px] bg-white border-2 border-back-200 hover:bg-back-50 hover:border-back-300 py-3 font-[600] text-txt-900 shadow-lg transition-all duration-300">
                      بازگشت به صفحه اصلی
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
