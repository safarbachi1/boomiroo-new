import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import Navbar from '@/components/ui/navbar';
import React from 'react';

export const metadata = {
  title: 'درباره ما',
  description: `...`,
  icons: {
    icon: '/logo2.png',
  },
};

export default function ContactUsLayout({ children }) {
  return (
    <div className="w-full overflow-hidden">
      <Navbar />
      <Container className='!px-[20px]'>
        <CustomBreadcrumb />
        <div className="pb-4 lg:pb-20">{children}</div>
      </Container>
      <Footer />
    </div>
  );
}
