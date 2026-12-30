'use client';

import { useRouter } from 'next/navigation';
import { Button } from '../button';
import { SpinLoading } from '../loading';

function ReserveActions({ onCancel, onConfirm, loading, status }) {
  const router = useRouter();

  return (
    <section className="flex-center mt-[24px] w-full gap-[16px]">
      <Button variant="outlined" className="xl:h-[48px]" onClick={onCancel}>
        انصراف
      </Button>
      <Button className="xl:h-[48px]" onClick={onConfirm}>
        {loading ? (
          <SpinLoading className="!h-[20px] !w-[20px] border-4 border-white md:!h-[30px] md:w-[30px] lg:!h-[36px] lg:!w-[36px]" />
        ) : status === 'passengers' ? (
          'ادامه'
        ) : status === 'payment' ? (
          'پرداخت'
        ) : (
          ''
        )}
      </Button>
    </section>
  );
}

export default ReserveActions;
