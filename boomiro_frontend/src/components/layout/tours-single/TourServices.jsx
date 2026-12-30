import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { ForkAndSpoon, SquareCheckIcon, SquareXIcon } from '@/icons';

function TourServices({ itineraries, includedServices, excludedServices }) {
  const mealDetails = itineraries.map(item => `${item.title}: ${item.meals_text}`).join('\n');

  const hasServices = includedServices.length > 0 || excludedServices.length > 0;

  return (
    <SectionBox id="services" title={'خدمات'} contentClassName={'p-[24px_16.5px_28px]'}>
      <div className="flex flex-col gap-1 lg:flex-row lg:gap-2">
        <p className="flex items-start gap-2 whitespace-nowrap">
          <Icon name={ForkAndSpoon} />
          وعده غذایی:
        </p>
        <p className="text-right text-[12px]/7 whitespace-pre-line">{mealDetails}</p>
      </div>

      {hasServices && (
        <>
          <div className="my-4 h-[1px] w-full bg-[#DAE4ED]"></div>
          <div className="flex justify-between gap-3 text-sm font-[400]">
            <div className="flex w-1/2 flex-col gap-2">
              {includedServices.map((service, index) => {
                return (
                  <div key={`included-${index}`} className="flex items-center gap-2">
                    <Icon name={SquareCheckIcon} className={'text-success-500 w-5'} />
                    <span>{service}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex w-1/2 flex-col">
              {excludedServices.map((service, index) => (
                <div key={`excluded-${index}`} className="flex w-1/2 items-center gap-2">
                  <Icon name={SquareXIcon} className={'text-error-500 w-5'} />
                  <span className="text-gray-500">{service}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </SectionBox>
  );
}
export default TourServices;
