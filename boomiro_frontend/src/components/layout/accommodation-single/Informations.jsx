import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import {
  HomeAndWorkIcon,
  HomeDottedHighIcon,
  HomeDottedIcon,
  HomeEnterIcon,
  HomeExitIcon,
  HomeMarkerIcon,
  HomeOneIcon,
  HomeTwoIcon,
  ParkingIcon,
} from '@/icons';

function Informations({
  standardCapacity,
  maxCapacity,
  landArea,
  roomsCount,
  checkinTime,
  checkoutTime,
  parkingCount,
  areaType,
  type,
}) {
  const items = [
    {
      title: 'ظرفیت استاندارد',
      value: standardCapacity,
      unit: 'نفر',
      icon: HomeTwoIcon,
    },
    {
      title: 'حداکثر ظرفیت',
      value: maxCapacity,
      unit: 'نفر',
      icon: HomeDottedIcon,
    },
    {
      title: 'متراژ محوطه',
      value: landArea,
      unit: 'متر',
      icon: HomeAndWorkIcon,
    },
    {
      title: 'نوع اقامتگاه',
      value: type,
      unit: '',
      icon: HomeOneIcon,
    },
    { title: 'منطقه', value: areaType, unit: '', icon: HomeMarkerIcon },
    {
      title: 'تعداد کل اتاق ها',
      value: roomsCount,
      unit: 'عدد',
      icon: HomeDottedHighIcon,
    },
    {
      title: 'تعداد جای پارک',
      value: parkingCount,
      unit: 'عدد',
      icon: ParkingIcon,
    },
    { title: 'ساعت ورود', value: checkinTime, unit: '', icon: HomeEnterIcon },
    { title: 'ساعت تحویل', value: checkoutTime, unit: '', icon: HomeExitIcon },
  ];

  // گروه‌بندی به آرایه‌های ۳تایی
  const grouped = [];

  for (let i = 0; i < items.length; i += 3) {
    grouped.push(items.slice(i, i + 3));
  }

  return (
    <SectionBox
      id="informations"
      contentClassName="flex w-full flex-col items-center justify-center gap-[16px] px-[16px]"
      className="mt-[25px]"
      title="مشخصات اقامتگاه"
    >
      {grouped.map((group, index) => (
        <div
          key={index}
          className={`hidden w-full items-center justify-center overflow-hidden py-[16px] md:flex ${
            index === grouped.length - 1 ? '' : 'border-b border-b-[#4a1f00]/20'
          }`}
        >
          {group.map((item, gidx) => (
            <div className="flex-start min-w-0 flex-1 gap-[6px]" key={gidx}>
              <Icon name={item.icon} className="shrink-0" />
              <p className="text-right text-xs leading-relaxed text-[#000] md:text-sm lg:text-[16px]">
                {`${item.title} : ${item.value} ${item.unit}`}
              </p>
            </div>
          ))}
        </div>
      ))}
      <div className="flex w-[90%] flex-col items-start justify-start gap-[20px] py-[16px] md:hidden">
        {items.map((item, gidx) => (
          <div className="flex-start w-full gap-[6px] text-nowrap" key={gidx}>
            <Icon name={item.icon} />
            <p className="text-right text-[16px] text-[#000]">
              {`${item.title} : ${item.value} ${item.unit}`}
            </p>
          </div>
        ))}
      </div>
    </SectionBox>
  );
}

export default Informations;
