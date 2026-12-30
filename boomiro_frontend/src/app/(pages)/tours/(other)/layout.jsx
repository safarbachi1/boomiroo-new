import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import Navbar from '@/components/ui/navbar';

function OtherPagesLayout({ children }) {
  return (
    <Container className='px-[20px]'>
      <CustomBreadcrumb />
      {children}
    </Container>
  );
}

export default OtherPagesLayout;
