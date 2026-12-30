import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import Navbar from '@/components/ui/navbar';

export default function AccommodationSingleLayout({ children, params }) {
  return (
    <>
      <Navbar />

      {children}
      <Footer />
    </>
  );
}
