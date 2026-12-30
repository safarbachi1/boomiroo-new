import http from '@/app/api/axiosInstance';
import FAQ from '@components/ui/faq';
import Icon from '@/components/ui/icon';
import { PhoneIcon } from '@/icons';
import { AnimateOnScroll } from '@/components/ui/animation';
import { FaqHero } from '@/components/ui/hero';
import { generateStaticPageMetadata } from '@/lib/seo/metadata';
import { generateFAQStructuredData } from '@/lib/seo/structured-data';
import { PAGE_TYPES } from '@/lib/seo/constants';

export const metadata = generateStaticPageMetadata(PAGE_TYPES.FAQ);

export default async function FAQPage() {
  let faqs = [];

  // Try to fetch FAQs from API
  try {
    const response = await http({
      url: `/faqs`,
      method: 'GET',
    });
    if (response.data) {
      faqs = response.data;
    } else {
      faqs = response.data;
    }
  } catch (err) {
    console.error('Error fetching FAQs:', err);
  }

  // Generate FAQ structured data
  const faqStructuredData = faqs.length > 0 ? generateFAQStructuredData(faqs) : null;

  return (
    <>
      {/* Structured Data for FAQ */}
      {faqStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqStructuredData),
          }}
        />
      )}
      
      <section className="w-full">
        {/* Hero Section */}
        <FaqHero />
      <div className="mx-auto max-w-7xl px-4 py-16">
        {/* Main FAQ Section */}
        <AnimateOnScroll animationClass="animate-fade-in-up">
          <div className="w-full">
            <div className="rounded-2xl border border-green-200/50 bg-white/70 p-8 shadow-xl backdrop-blur-sm">
              <FAQ faqs={faqs} variant="shadowed" className="mt-0" />
            </div>
          </div>
        </AnimateOnScroll>

        {/* Stats Section */}
        <AnimateOnScroll animationClass="animate-fade-in-up animate-delay-200">
          <div className="my-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="text-brand-primary transform rounded-2xl bg-white p-8 text-center shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <div className="mb-2 text-4xl font-bold">۲۵+</div>
              <div className="text-txt-500">سوال متداول</div>
            </div>
            <div className="text-brand-primary transform rounded-2xl bg-white p-8 text-center shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <div className="mb-2 text-4xl font-bold">۲۴/۷</div>
              <div className="text-txt-500">پشتیبانی آنلاین</div>
            </div>
            <div className="text-brand-primary transform rounded-2xl bg-white p-8 text-center shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
              <div className="mb-2 text-4xl font-bold">۹۸%</div>
              <div className="text-txt-500">رضایت کاربران</div>
            </div>
          </div>
        </AnimateOnScroll>

        {/* Contact Support Section */}
        <AnimateOnScroll animationClass="animate-fade-in-up animate-delay-400">
          <div className="text-txt-900 border-brand-primary rounded-3xl border-2 border-dashed bg-gradient-to-r p-12 shadow-2xl home-texture">
            <div className="mx-auto max-w-3xl text-center">
              <h3 className="mb-4 text-3xl font-bold">هنوز پاسخ سوالتان را پیدا نکردید؟</h3>
              <p className="text-brand-primary mb-8 text-xl leading-relaxed font-[600]">
                تیم متخصص پشتیبانی ما ۲۴ ساعته آماده پاسخگویی به سوالات شما است
              </p>
              <div className="flex flex-col justify-center gap-6 sm:flex-row">
                <a
                  href="tel:021-12345678"
                  className="bg-brand-primary transform rounded-xl px-8 py-4 font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  تماس با پشتیبانی
                </a>
                <span className="border-brand-primary text-brand-primary flex items-center justify-center gap-[4px] rounded-xl border bg-white px-8 py-4 font-semibold backdrop-blur-sm transition-all duration-200 hover:bg-white/90">
                  <Icon name={PhoneIcon} className="icon-primary icon-24" />
                  09108106415 - 02191080814
                </span>
              </div>
            </div>
          </div>
        </AnimateOnScroll>
      </div>   
      </section>
    </>
  );
}
