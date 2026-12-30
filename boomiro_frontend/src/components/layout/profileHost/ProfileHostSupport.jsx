import Icon from '@/components/ui/icon';
import { PhoneIconBold, SupportIcon } from '@/icons';
import Link from 'next/link';

function ProfileHostSupport() {
  const phoneNumber = '09108106415'; // می‌تونی یکی بذاری یا لیست
  return (
    <div className="border-brand-primary md:bg-back-100 flex w-full flex-col gap-[16px] self-stretch rounded-[16px] border bg-white p-[20px_17px] md:border-0">
      <div className="flex-between border-txt-200 w-full border-b pb-[13px]">
        <div className="flex-center gap-[4px]">
          <Icon name={SupportIcon} className="icon-txt-900" />
          <p className="text-txt-900 text-[18px] font-[600]">پشتیبانی</p>
        </div>
        <a
          href={`tel:${phoneNumber}`}
          className="bg-brand-primary flex-center hover:bg-brand-primary/98 h-[32px] w-[50%] cursor-pointer rounded-[8px] p-[4px_16px] transition-all duration-100 hover:shadow-sm lg:w-[40%]"
        >
          <p className="text-center text-[12px] text-white">تماس با بومیرو</p>
        </a>
      </div>
      <div className="flex-end">
        <div className="flex-end gap-[4px]">
          <p className="text-txt-900 text-[14px] font-[600]">09108106415 - 02191080814</p>
          <Icon name={PhoneIconBold} className="icon-txt-900" />
        </div>
      </div>
    </div>
  );
}

export default ProfileHostSupport;
