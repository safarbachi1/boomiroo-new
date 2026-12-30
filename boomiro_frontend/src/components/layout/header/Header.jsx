import { HomeHero } from '@/components/ui/hero';
import Navbar from '@/components/ui/navbar';
import { AccommodationsLandingSearchbar } from '@/components/ui/searchbar';
import { getBanner } from '@/lib/server/actions/general';
import { getPathname } from '@/lib/server/getPathname';

async function Header({ hasBanner = false, banner, prefetchedSearchData = null }) {
  const pathname = await getPathname();
  const isHome = pathname === '/';
  const isAccommodationsPage = pathname === '/accommodations';

  return (
    <>
      <header
        className={`flex justify-center ${isAccommodationsPage ? 'flex-col shadow-2xl' : 'flex-row items-center'} pointer-events-none fixed ${hasBanner ? 'top-[60px]' : 'top-0'} left-0 z-0 w-full pb-[15px] select-none`}
      >
        <Navbar />
        {isHome ? <HomeHero banner={banner} prefetchedSearchData={prefetchedSearchData} /> : null}
      </header>
    </>
  );
}

export default Header;
