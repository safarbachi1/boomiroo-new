import { CustomAccordion } from '@/components/ui/accordion';
import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { SplitBrownArrow } from '@/icons';

function TourActivities({ itineraries }) {
  const travelItineraryData = itineraries.map(item => ({
    id: `day-${item.day}`,
    title: item.title || `روز ${item.day}`,
    content: (
      <div>
        <p className="text-gray-700">{item.description}</p>
        {item.meals_text && (
          <div className="pt-3">
            <p className="text-sm">
              <span className="font-semibold text-gray-800">وعده‌های غذایی: </span>
              <span className="text-gray-600">{item.meals_text}</span>
            </p>
          </div>
        )}
      </div>
    ),
  }));

  return (
    <SectionBox id="activities" title={'گشت‌ ها'} contentClassName={'px-[18.5px] py-4'}>
      <div className="pt-6">
        <div className="flex h-[65px] w-full items-center rounded-t-md bg-[#FFE699] px-5 py-[15px]">
          <p className="text-[16px] font-[400] text-[#4A1F00]">برنامه سفر</p>
        </div>
        <div className="flex w-full gap-[10px] p-[20px_14px] sm:p-[13px_18.5px] lg:gap-[14px] lg:p-[17px_18.5px]">
          <div className="hidden flex-col items-center justify-center pb-[21px] sm:flex">
            <Icon name={SplitBrownArrow} />
            <span className="bg-secondary-shade-800 w-[1.5px] flex-grow rounded-full"></span>
          </div>
          <div className="w-full flex-1">
            <CustomAccordion
              type="multiple"
              groupItems={travelItineraryData}
              defaultOpen
              mainAccordionClassName={'border-secondary-shade-800 mb-4 border-b last:border-b'}
              triggerClassName={
                'pt-0 pb-3 text-base font-[400] [&>svg]:h-6 [&>svg]:w-6 [&>svg]:stroke-[1.5px] [&>svg]:text-[#292D32] cursor-pointer'
              }
            />
          </div>
        </div>
      </div>
    </SectionBox>
  );
}
export default TourActivities;
