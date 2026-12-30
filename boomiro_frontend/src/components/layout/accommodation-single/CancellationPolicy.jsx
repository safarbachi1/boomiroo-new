'use client';

import { useState } from 'react';
import { SectionBox } from '@/components/ui/box';
import CancellationPolicyModal from '@/components/ui/modal/CancellationPolicyModal';

const CancellationPolicy = ({ 
  cancelPolicy = 'moderate', 
  cancelPolicyLabel = 'سیاست متعادل', 
  cancelPolicyDescription = 'در صورتی که رزرو حداقل ۳ روز کامل قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۳ روز مانده به ورود، اجاره شب اول پرداخت می‌شود.' 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  // Get tag color and icon based on policy severity
  const getPolicyTagColor = (policy) => {
    switch (policy) {
      case 'flexible':
        return 'bg-success-100 text-success-500 border-success-200';
      case 'moderate':
        return 'bg-warning-100 text-warning-500 border-warning-200';
      case 'strict':
        return 'bg-error-100 text-error-500 border-error-200';
      case 'superStrict':
        return 'bg-error-100 text-error-500 border-error-200';
      case 'nonRefundable':
        return 'bg-error-100 text-error-500 border-error-200';
      default:
        return 'bg-primary-tint-100 text-primary-shade-600 border-primary-tint-200';
    }
  };

  // Get icon based on policy type
  const getPolicyIcon = (policy) => {
    switch (policy) {
      case 'flexible':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      case 'moderate':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      case 'strict':
      case 'superStrict':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 15H12.01M12 9V13M4.93 4.93L19.07 19.07M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      case 'nonRefundable':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      default:
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2"/>
          </svg>
        );
    }
  };

  return (
    <>
      <SectionBox
        id="cancellation-policy"
        title="سیاست های لغو رزرو"
        contentClassName="flex h-full w-full flex-col items-start justify-start p-6"
        className="mt-[25px]"
      >
        <div className="w-full space-y-4">
          {/* Policy Type */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">{cancelPolicyLabel}</h3>
            <span className={`rounded-full border p-2 flex items-center justify-center policy-icon-pulse ${getPolicyTagColor(cancelPolicy)}`}>
              {getPolicyIcon(cancelPolicy)}
            </span>
          </div>

          {/* Policy Description */}
          <p className="text-gray-600 leading-relaxed">
            {cancelPolicyDescription}
          </p>

          {/* View More Button */}
          <button
            onClick={openModal}
            className="mt-4 inline-flex items-center text-brand-primary hover:text-brand-primary/80 font-medium text-sm transition-colors duration-200"
          >
            مشاهده بیشتر
            <svg 
              className="mr-1 h-4 w-4" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M15 19l-7-7 7-7" 
              />
            </svg>
          </button>
        </div>
      </SectionBox>

      {/* Modal */}
      <CancellationPolicyModal
        isOpen={isModalOpen}
        onClose={closeModal}
        currentPolicy={cancelPolicy}
      />
    </>
  );
};

export default CancellationPolicy;
