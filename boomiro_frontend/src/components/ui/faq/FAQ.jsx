import { CustomAccordion } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

export default function FAQ({ faqs, wholeWidth = '', variant = 'basic', className }) {
  const filteredFaqs = variant === 'shadowed' ? faqs?.filter(faq => faq?.is_active === 1) : faqs;

  const titleStyles =
    variant === 'shadowed'
      ? 'justify-center text-[26px] font-semibold md:text-[32px]'
      : 'self-stretch text-right text-[18px] font-[600] text-[#353535]';

  const wrapperStyles =
    variant === 'shadowed'
      ? 'mt-37 flex flex-col gap-4.5'
      : `bg-back-200 mt-[30px] flex w-full flex-col items-center gap-[8px] p-[31px_21px] ${wholeWidth}`;

  const gridStyles =
    variant === 'shadowed'
      ? 'grid grid-cols-1 gap-4.5 md:grid-cols-2'
      : 'grid w-full grid-cols-1 gap-[30px] sm:grid-cols-2';

  return (
    <div className={cn(wrapperStyles, className)}>
      <h4 className={`flex w-full ${titleStyles}`}>سوالات متداول</h4>
      <div className={gridStyles}>
        {filteredFaqs?.map((faq, index) => {
          const accordion = (
            <CustomAccordion key={faq?.id || index} title={faq.question}>
              {faq.answer}
            </CustomAccordion>
          );

          return variant === 'shadowed' ? (
            <div key={index} className="shadow-[0_4px_15px_0_rgba(0,0,0,0.10)]">
              {accordion}
            </div>
          ) : (
            <div key={index}>{accordion}</div>
          );
        })}
      </div>
    </div>
  );
}
