'use client';

import { useEffect, useState } from 'react';
import Icon from '../icon';
import { CheckIcon } from '@/icons';

const CircleCountdown = ({ duration, status, setStatus }) => {
  const totalDuration = 3600;
  // null/undefined/'' from API must NOT become 0 — Number(null) === 0 and was falsely marking as expired
  const hasExplicitDuration =
    duration !== null && duration !== undefined && duration !== '' && !Number.isNaN(Number(duration));
  const timeLeftInitial = hasExplicitDuration ? Math.max(0, Math.floor(Number(duration))) : null;

  const radius = 75;
  const stroke = 12;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;

  const [timeLeft, setTimeLeft] = useState(timeLeftInitial ?? 0);

  const countdownStatuses = [
    'awaiting_host',
    'awaiting_payment',
    'awaiting_installment_approval-pending_review',
  ];

  const fullStatuses = [
    'paid',
    'awaiting_installment_approval-approved',
    'awaiting_installment_approval-rejected',
    'rejected',
    'expired',
    'cancelled',
  ];

  // Reset timeLeft when duration changes
  useEffect(() => {
    if (!hasExplicitDuration) {
      setTimeLeft(0);
      return;
    }

    setTimeLeft(timeLeftInitial);

    // Only expire when backend explicitly sends 0 seconds left
    if (timeLeftInitial === 0 && countdownStatuses.includes(status) && typeof setStatus === 'function') {
      setStatus('expired');
    }
  }, [hasExplicitDuration, timeLeftInitial, status, setStatus]);

  // Countdown logic
  useEffect(() => {
    if (fullStatuses.includes(status)) {
      setTimeLeft(totalDuration); // full circle
      return;
    }

    // No timer from API → trust backend status, do not force expired
    if (!hasExplicitDuration) return;

    if (timeLeft <= 0 && countdownStatuses.includes(status) && typeof setStatus === 'function') {
      setStatus('expired');
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft(prev => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [hasExplicitDuration, timeLeft, status, setStatus]);

  const strokeDashoffset = fullStatuses.includes(status)
    ? 0
    : hasExplicitDuration
      ? circumference - (timeLeft / totalDuration) * circumference
      : circumference;

  const minutes = Number(Math.floor((timeLeft || 0) / 60))
    .toLocaleString('fa-IR')
    .padStart(2, '۰');
  const seconds = Number((timeLeft || 0) % 60)
    .toLocaleString('fa-IR')
    .padStart(2, '۰');

  return (
    <div className="relative flex h-[160px] w-[160px] items-center justify-center overflow-hidden rounded-full">
      <svg height="160" width="160">
        <circle
          stroke="#eee"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx="80"
          cy="80"
        />
        <circle
          stroke={
            ['paid', 'awaiting_installment_approval-approved'].includes(status)
              ? 'var(--color-success-500)'
              : ['rejected', 'expired', 'cancelled', 'awaiting_installment_approval-rejected'].includes(status)
                ? 'var(--color-error-500)'
                : 'var(--color-brand-primary)'
          }
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{
            strokeDashoffset,
            transition: 'stroke-dashoffset 1s linear',
          }}
          r={normalizedRadius}
          cx="80"
          cy="80"
          strokeLinecap="round"
          transform="rotate(-45 80 80)"
        />
      </svg>

      <div className="absolute flex flex-col items-center justify-center">
        {['paid', 'awaiting_installment_approval-approved'].includes(status) ? (
          <Icon name={CheckIcon} className="icon-48" />
        ) : ['rejected', 'expired', 'cancelled', 'awaiting_installment_approval-rejected'].includes(status) ? (
          <div className="bg-error-500 h-[20px] w-[130px] rotate-[-40deg]"></div>
        ) : (
          <>
            <span className="text-txt-900 text-center text-[24px] font-[600]" dir="ltr">
              {hasExplicitDuration ? `${minutes} : ${seconds}` : '— : —'}
            </span>
            <span className="text-txt-400 mt-[4px] text-[12px]">
              {status === 'awaiting_host'
                ? 'در انتظار تایید میزبان'
                : status === 'awaiting_payment'
                  ? 'در انتظار پرداخت'
                  : ''}
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export default CircleCountdown;
