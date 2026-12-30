import { InstagramIcon2, LinkedinIcon, SMSIcon, TelegramIcon, WhatsappIcon } from '@/icons';
import { ContactForm, ContactInfo } from '@components/layout/contact_us';
import { ReusableHero } from '@components/ui/hero';
import http from '@/app/api/axiosInstance';
import { generateStaticPageMetadata } from '@/lib/seo/metadata';
import { PAGE_TYPES } from '@/lib/seo/constants';

export const metadata = generateStaticPageMetadata(PAGE_TYPES.CONTACT);

export default async function ContactUsPage() {
  let heroBanners = [];
  let contactInfo = {
    email: 'info@boomiro.com',
    phone: '02191080814',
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

  //Contact-us Hero
  try {
    const response = await http({
      url: `banners?type=boomigram&position=homepage`,
      method: 'GET',
    });
    if (response.data) {
      heroBanners = response.data;
    }
  } catch (err) {
    console.error('Error fetching story rewards :', err);
  }

  return (
    <section className="w-full">
      <div className="text-shade-black w-full">
        <ReusableHero heroBanners={heroBanners} />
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
