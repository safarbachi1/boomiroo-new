import { HomeBanner } from '@/components/ui/banner';
import {
  Accommodations,
  NewestAnnouncements,
  NewestTours,
  QuickAccess,
  Statistics,
  Zones,
} from '@/components/layout/home';
import Footer from '@/components/layout/footer';
import Header from '@/components/layout/header';
import PromoBanner from '@/components/ui/banner/PromoBanner';
import { getOptimizedHomePageData } from './cache';
import HeroImagePreload from './components/HeroImagePreload';
import HomeBelowFold from './components/HomeBelowFold';

export const metadata = {
  title: 'بومیرو - رزرو اقامتگاه و تور',
  description: 'مکان‌های تازه را با بومیرو کشف کنید. رزرو آسان اقامتگاه و تورهای گردشگری',
  keywords: 'بومیرو، رزرو اقامتگاه، تور، گردشگری، اقامتگاه بومگردی',
  openGraph: {
    title: 'بومیرو - رزرو اقامتگاه و تور',
    description: 'مکان‌های تازه را با بومیرو کشف کنید',
    type: 'website',
  },
};

export default async function OptimizedHomePage() {
  const {
    bannerRes,
    citiesRes,
    announcementsData,
    homeInfoData,
    popularAccomsData,
    footerLinks,
    searchbarData,
  } = await getOptimizedHomePageData();

  return (
    <>
      <HeroImagePreload banner={bannerRes} />
      <PromoBanner banner={homeInfoData?.advertisements_banner} />
      <Header
        banner={bannerRes}
        prefetchedSearchData={searchbarData}
        hasBanner={
          !!homeInfoData?.advertisements_banner?.image_desktop ||
          !!homeInfoData?.advertisements_banner?.image_mobile
        }
      />
      <main
        className="z-10 flex w-full flex-col items-center justify-center overflow-hidden rounded-t-[15px] !bg-white"
        id="top-main"
      >
        <div
          id="main-content"
          className="flex-center relative z-10 mt-[78vh] w-full flex-col rounded-t-[32px] !bg-white pb-4 lg:mt-[82vh] lg:pb-20"
        >
          <div className="wrapper flex-center w-full flex-col overflow-hidden pt-[10px] lg:pt-0">
            {announcementsData?.length > 0 ? (
              <NewestAnnouncements announcements={announcementsData} />
            ) : null}
            <QuickAccess accommodations={popularAccomsData || []} cities={citiesRes || []} />
            <Zones />
            <HomeBanner />
            {homeInfoData?.latest_tours?.length > 0 ? (
              <NewestTours tours={homeInfoData.latest_tours} />
            ) : null}
            {homeInfoData?.north_accommodations?.length > 0 ? (
              <Accommodations from="شمال" accommodations={homeInfoData.north_accommodations} />
            ) : null}
            {homeInfoData?.home_stats ? <Statistics stats={homeInfoData.home_stats} /> : null}
          </div>

          <HomeBelowFold homeInfoData={homeInfoData} />
        </div>
      </main>

      <Footer prefetchedData={footerLinks} />
    </>
  );
}
