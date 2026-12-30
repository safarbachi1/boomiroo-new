import Icon from '@/components/ui/icon';
import {
  CreativeVideo,
  LegalVideo,
  ShakeHand,
  VerticalPhone,
  VideoConditions,
  VideoQuality,
  VideoTime,
} from '@/icons';

export default function Conditions() {
  const conditions = [
    { title: 'کیفیت تصویر بالا باشه', icon: VideoQuality },
    { title: 'دستت نلرزه', icon: ShakeHand },
    { title: 'گوشی رو عمودی بگیر', icon: VerticalPhone },
    { title: 'خلاقیت اصل داستانه', icon: CreativeVideo },
    { title: 'شئونات رو یجوری رعایت کن', icon: LegalVideo },
    { title: 'ویدئو بین 15 ثانیه تا 1/5 دقیقه', icon: VideoTime },
  ];
  return (
    <section className="mt-8.25">
      <div className="mb-3 flex w-full flex-1 flex-wrap items-center justify-center gap-1.5 md:mb-0 md:gap-3.25">
        <Icon name={VideoConditions} />
        <h4 className="text-[24px] font-semibold text-nowrap sm:text-[26px] md:text-[32px]">
          ویدئو باید چه شرایطی داشته باشه؟؟
        </h4>
      </div>
      <div className="flex-center w-full flex-wrap gap-[10px]">
        {conditions.map((item, index) => (
          <div
            key={index}
            className="flex h-17.5 w-auto min-w-1/5 cursor-pointer items-center justify-center gap-1.25 rounded-2xl bg-white px-4.25 py-4 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)] transition-transform duration-200 hover:-translate-y-2 xl:min-w-auto"
          >
            <Icon name={item.icon} />
            <span className="text-lg font-semibold text-nowrap">{item.title}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
