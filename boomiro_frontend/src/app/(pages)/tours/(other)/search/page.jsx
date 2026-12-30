import http from '@/app/api/axiosInstance';
import { ToursSearchContent } from '@/components/layout/tours-search';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import { TourSearchHero } from '@/components/ui/hero';
import { getBanner } from '@/lib/server/actions/general';
import { redirect } from 'next/navigation';

export default async function ToursSearchPage({ searchParams }) {
  searchParams = await searchParams;

  if (!searchParams || Object.keys(searchParams).length === 0) {
    redirect('/tours');
  }

  let filtersData = [];
  let initialToursData = [];

  // hero section banner
  const { bannerRes } = await getBanner('accommodation', 'landing');

  // dynamic filters for searchbar
  try {
    const filtersResponse = await http({
      url: `/tours/fields`,
      method: 'GET',
    });
    if (filtersResponse.data) {
      filtersData = filtersResponse.data;
    }
  } catch (err) {
    console.error('Error fetching tour fields :', err);
  }

  // initial contents after search
  const queryString = await searchParams;

  try {
    const contentResponse = await http({
      url: `/tours/search`,
      method: 'POST',
      data: queryString,
    });
    if (contentResponse.data) {
      initialToursData = contentResponse.data;
    }
  } catch (err) {
    console.error('Error fetching search results:', err);
  }

  return (
    <section className="flex-center mx-auto h-full w-full flex-col">
      <TourSearchHero filtersData={filtersData} initialBanner={bannerRes} />
      <ToursSearchContent initialTours={initialToursData} />
    </section>
  );
}
