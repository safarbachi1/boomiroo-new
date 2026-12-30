import { SectionBox } from '@components/ui/box';
import { BookIcon } from '@/icons';
import Image from 'next/image';

export default function OurStory({ content, image }) {
  const services = [
    'خدمات رزرواسیون اقامتگاه های در بیش از 3000 نقطه روستایی کشور',
    'طراحی، اجرای بیش از 50 بسته خدمات مسافرتی (تور) منحصر به فرد',
    'پشتیبانی از رویدادهای بومی و محلی',
    'خدمات رایگان مشاوره سفر با بهره گیری از تجربیات ارزشمند خبرگان گردشگری ایران',
    'دسترسی به بانک اطلاعات جامع گردشگری روستایی ایران',
  ];

  return (
    <SectionBox title="داستان ما" titleIcon={BookIcon} variant="about-us">
      <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-4">
        <div className="text-txt-500 col-span-1 text-sm md:col-span-2 lg:col-span-3 lg:text-base">
          <p className="mb-1">{content}</p>
          <ol>
            {services.map((service, index) => (
              <li key={index}>
                <span>{index + 1}.&nbsp;</span>
                {service}
              </li>
            ))}
          </ol>
        </div>

        <div className="relative h-64 w-full md:h-auto">
          <Image fill src={image} alt={content} className="rounded-xl object-fill shadow-md" />
          <div className="absolute inset-0 rounded-xl bg-black opacity-30"></div>
        </div>
      </div>
    </SectionBox>
  );
}
