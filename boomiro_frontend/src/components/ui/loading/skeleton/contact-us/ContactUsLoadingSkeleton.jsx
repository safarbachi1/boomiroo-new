import CustomSkeleton from '../../CustomSkeleton';
import { ContactForm, ContactInfo } from '@/components/layout/contact_us';
import { InstagramIcon2, LinkedinIcon, SMSIcon, TelegramIcon, WhatsappIcon } from '@/icons';

function ContactUsLoadingSkeleton() {
  let contactInfo = {
    email: 'boomiro@gmail.com',
    phone: '0235258885',
    address: 'تهران، سعادت آباد، خیابان کاج، پلاک ۱۶',
  };
  let contactIcons = [
    {
      href: '#',
      IconComponent: TelegramIcon,
    },
    {
      href: '#',
      IconComponent: WhatsappIcon,
    },
    {
      href: '#',
      IconComponent: InstagramIcon2,
    },
    {
      href: '#',
      IconComponent: LinkedinIcon,
    },
    {
      href: '#',
      IconComponent: SMSIcon,
    },
  ];
  return (
    <section className="w-full">
      <div className="text-shade-black w-full">
        <div className="text-shade-black mb-13 w-full">
          <div className="group relative mt-13.5 h-85 w-full overflow-hidden rounded-4xl">
            {/* Background skeleton (image placeholder) */}
            <CustomSkeleton className="absolute inset-0 h-full w-full rounded-4xl" />

            {/* Overlay */}
            <div className="absolute inset-0 z-2 my-9.25 flex flex-col items-center justify-end text-white">
              <div className="flex flex-col gap-3 text-center md:gap-4 lg:gap-7.5">
                {/* Title skeleton */}
                <CustomSkeleton className="mx-auto h-8 w-52 rounded-lg md:h-10 md:w-64" />

                {/* Subtitle skeleton */}
                <CustomSkeleton className="mx-auto h-6 w-40 rounded-lg md:h-8 md:w-56" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-10 grid w-full grid-cols-1 gap-5 md:mt-20 md:items-stretch lg:grid-cols-3">
        <div className="hidden w-full lg:col-span-1 lg:block">
          <ContactInfo {...contactInfo} icons={contactIcons} />
        </div>
        <div className="hidden w-full lg:col-span-2 lg:block">
          <ContactForm />
        </div>
        <div className="w-full lg:hidden">
          <ContactInfo {...contactInfo} icons={contactIcons}>
            <ContactForm />
          </ContactInfo>
        </div>
      </div>
    </section>
  );
}

export default ContactUsLoadingSkeleton;
