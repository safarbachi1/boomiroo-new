import Icon from '@components/ui/icon';
import { CircleBigIcon, CircleSmallIcon } from '@/icons';

export default function ContactInfo({ email, phone, address, icons, children }) {
  return (
    <div className="bg-brand-primary relative h-full w-full overflow-hidden rounded-md px-6 py-12 text-white md:py-8 lg:py-12">
      <h1 className="mb-2 text-xl font-semibold md:text-2xl">اطلاعات تماس</h1>
      <p className="mb-10 text-base md:mb-8 lg:mb-16">برای شروع چت فیلدها را تکمیل کنید. </p>

      <div className="mb-20">{children}</div>

      <div className="mb-0 flex flex-col gap-0 md:mb-4 md:flex-row md:gap-10 lg:mb-0 lg:flex-col lg:gap-0">
        <div className="flex-between mb-4 gap-0 md:mb-0 md:gap-1 lg:mb-4 lg:gap-0 lg:text-base">
          <p>آدرس ایمیل:</p>
          <p>{email}</p>
        </div>
        <div className="flex-between mb-4 gap-0 md:mb-0 md:gap-1 lg:mb-4 lg:gap-0 lg:text-base">
          <p>تلفن پشتیبانی:</p>
          <p>{phone}</p>
        </div>
      </div>
      <div className="mb-8 flex flex-col gap-0 md:mb-10 md:flex-row md:gap-1 lg:mb-16 lg:flex-col lg:gap-0">
        <p className="lg:mb-4 lg:text-base">آدرس دفتر مرکزی:</p>
        <p className="lg:text-base">{address}</p>
      </div>
      <div className="mb-48 flex flex-row-reverse items-center justify-end gap-3 md:mb-0 lg:mb-16 lg:justify-center">
        {icons.map((item, index) => (
          <a key={index} href={item.href} target="_blank" rel="noopener noreferrer">
            <Icon
              name={item.IconComponent}
              className="h-8 w-8 text-white transition-all duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
            />
          </a>
        ))}
      </div>
      <Icon name={CircleSmallIcon} className="icon-scale absolute bottom-[8%] left-0 z-20"></Icon>
      <Icon
        name={CircleBigIcon}
        className="balance-amount absolute bottom-0 left-0 z-10 w-auto lg:w-2/3"
      ></Icon>
    </div>
  );
}
