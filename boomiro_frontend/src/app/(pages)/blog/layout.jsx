import Footer from '@/components/layout/footer';
import Navbar from '@/components/ui/navbar';

export const metadata = {
  title: 'بلاگ بومیرو',
  description: 'روایت‌هایی از جاهایی که می‌شود در آن‌ها ماند.',
  icons: {
    icon: '/logo2.png',
  },
};

export default function BlogLayout({ children }) {
  return (
    <div className="bg-white">
      <Navbar />
      <main className="w-full">{children}</main>
      <Footer />
    </div>
  );
}
