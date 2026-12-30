import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import Navbar from '@/components/ui/navbar';

export const metadata = {
  title: 'سوالات متداول | بومیرو',
  description: 'پاسخ سوالات متداول درباره خدمات بومیرو، رزرو تور و اقامتگاه',
};

export default function FAQLayout({ children }) {
  return (
    <div className="w-full overflow-hidden">
      <Navbar />
      <Container>
        <CustomBreadcrumb />
        <div className="pb-4 lg:pb-20">{children}</div>
      </Container>
      <Footer />
    </div>
  );
}
