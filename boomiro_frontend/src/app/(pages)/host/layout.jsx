import '../../globals.css';
import Navbar from '@/components/ui/navbar';
import Footer from '@/components/layout/footer';

export const metadata = {
  title: 'بومبان شوید - کسب درآمد از اقامتگاه | بومیرو',
  description:
    'با بومیرو بومبان شوید و از اقامتگاه خود درآمد کسب کنید. +۲۵۰۰ بومبان فعال، میانگین درآمد ۱۵ میلیون تومان، پشتیبانی ۲۴ ساعته و بیمه کامل.',
  icons: {
    icon: '/logo2.png',
  },
};

export default function BoombanLayout({ children }) {
  return (
    <div className="scrollbar-hide flex w-full flex-col items-center">
      <Navbar />
      <div className="w-full">{children}</div>
      <Footer />
    </div>
  );
}
