import { SectionBox } from '@/components/ui/box';

const CANCELLATION_POLICY_TEXT = {
  partial_refund_until_48h: 'در صورت کنسلی تا ۴۸ ساعت قبل از سفر، بخشی از هزینه بازگردانده می‌شود.',
  full_refund_until_24h: 'امکان استرداد کامل وجه تا ۲۴ ساعت قبل از سفر وجود دارد.',
  non_refundable: 'این تور غیرقابل استرداد است.',
};

function TourTerms({ rules, cancellationPolicy }) {
  const cancellationText =
    CANCELLATION_POLICY_TEXT[cancellationPolicy] || 'شرایط کنسلی مشخص نشده است.';

  return (
    <SectionBox id="terms" title={'شرایط و مقررارت'} contentClassName={'p-[16px_14px_21px]'}>
      <p className="text-justify text-[14px]/6 font-[400] sm:text-right">{rules}</p>
    </SectionBox>
  );
}
export default TourTerms;
