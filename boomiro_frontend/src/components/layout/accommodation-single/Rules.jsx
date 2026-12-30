import { SectionBox } from '@/components/ui/box';

function Rules({ rules }) {
  return (
    <SectionBox
      id="rules"
      title="قوانین و مقررات"
      contentClassName="flex flex-col items-start justify-start gap-[20px] p-[20px]"
      className="mt-[24px]"
    >
      {rules.map((rule, index) => (
        <p
          key={index}
          className="before:text-txt-900 text-txt-900 relative text-right text-[16px] before:absolute before:top-[-2px] before:right-[-12px] before:text-[16px] before:content-['•']"
        >
          {rule}
        </p>
      ))}
    </SectionBox>
  );
}

export default Rules;
