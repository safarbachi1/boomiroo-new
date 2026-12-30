import { SectionBox } from '@/components/ui/box';

function TourRequiredItems({ requiredItems }) {
  const itemsText = requiredItems.join(' . ');

  return (
    <SectionBox
      id="required-items"
      title={'لوازم مورد نیاز'}
      contentClassName={'p-[23px_16px_26px]'}
    >
      <p className="text-[14px] font-[400]">
        {requiredItems.length > 0 ? itemsText : 'لوازم مورد نیاز خاصی ثبت نشده است.'}
      </p>
    </SectionBox>
  );
}
export default TourRequiredItems;
