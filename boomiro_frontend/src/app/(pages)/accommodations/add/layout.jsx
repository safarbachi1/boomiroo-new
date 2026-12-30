import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import Navbar from '@/components/ui/navbar';

import { getPathname } from '@/lib/server/getPathname';
export const metadata = {
  title: 'ثبت اقامتگاه',
  description: `...`, // your Persian description
  icons: {
    icon: '/logo2.png',
  },
};
async function AddAccommodationLayout({ children }) {
  const pathname = await getPathname();

  return (
    <>
      <Navbar />
      <div className="home-texture-responsive pt-4 pb-[64px] sm:py-8 px-[24px] lg:px-0">
        <div className="mx-auto flex w-full lg:w-[90%]">
          <div className="flex w-full flex-col items-center gap-[24px]">{children}</div>
        </div>
      </div>
    </>
  );
}

export default AddAccommodationLayout;
