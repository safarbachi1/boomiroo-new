'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import toast from 'react-hot-toast';
import Icon from '@/components/ui/icon';
import { CheckIcon, ReceiptIcon, CardIconV2 } from '@/icons';
import { motion } from 'framer-motion';

export default function PaymentSuccess() {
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
            <div className="bg-secondary-tint-100 flex-start mb-6 gap-2 rounded-[8px] px-[23px] py-4">
              <div className="masked-icon bg-success-400 flex-center h-9 w-9">
                <Icon name={CheckIcon} className="icon-white h-4 w-4" />
              </div>
              <p className="text-lg font-[600]">پرداخت موفق</p>
            </div>

            {/* Content - مشابه SectionBox */}
            <div className="px-[15px]">
              <div className="space-y-6">
                {/* Amount */}
                {paymentDetails.amount && (
                  <div className="from-success-50 to-primary-tint-50 border-success-200/30 rounded-[8px] border bg-gradient-to-r p-4">
                    <div className="mb-3 flex items-center gap-3">
                      <div className="masked-icon bg-brand-primary flex-center h-8 w-8">
                        <Icon name={CardIconV2} className="icon-white h-4 w-4" />
                      </div>
                      <span className="text-txt-900 font-[600]">مبلغ پرداخت شده</span>
                    </div>
                    <div className="py-2 text-center">
                      <span className="text-success-500 text-2xl font-bold">
                        {formatNumber(paymentDetails.amount)}
                      </span>
                      <span className="text-txt-500 mr-2 text-lg">تومان</span>
                    </div>
                  </div>
                )}

                {/* Transaction Details */}
                <div className="bg-back-50 rounded-[8px] p-4 shadow-md">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="masked-icon bg-success-400 flex-center h-8 w-8">
                      <Icon name={ReceiptIcon} className="icon-white icon-20" />
                    </div>
                    <span className="text-txt-900 font-[600]">جزئیات تراکنش</span>
                  </div>

                  <div className="space-y-3">
                    {/* Reference ID */}
                    {paymentDetails.refId && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-txt-500 text-sm">شماره مرجع</span>
                        <div className="flex items-center gap-2">
                          <span className="text-txt-900 border-back-200 rounded-[6px] border bg-white px-3 py-1 font-mono text-sm">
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
                          <span className="text-txt-900 border-back-200 rounded-[6px] border bg-white px-3 py-1 font-mono text-sm">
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

                    {/* Date */}
                    {paymentDetails.date && (
                      <div className="flex items-center justify-between py-2">
                        <span className="text-txt-500 text-sm">تاریخ و زمان</span>
                        <span className="text-txt-900 border-back-200 rounded-[6px] border bg-white px-3 py-1 text-sm">
                          {paymentDetails.date}
                        </span>
                      </div>
                    )}

                    {/* Status */}
                    <div className="flex items-center justify-between py-2">
                      <span className="text-txt-500 text-sm">وضعیت</span>
                      <div className="flex items-center gap-2">
                        <div className="bg-success-500 h-2 w-2 rounded-full"></div>
                        <span className="text-success-500 text-sm font-[600]">موفق</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Back to Home Button */}
                <div className="pt-4">
                  <Link href="/" className="block">
                    <Button className="border-back-200 hover:bg-back-50 hover:border-back-300 text-txt-900 w-full rounded-[8px] border-2 bg-white py-3 font-[600] shadow-lg transition-all duration-300">
                      برگشت به صفحه اصلی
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
