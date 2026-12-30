import http from '@/app/api/axiosInstance';
import FAQ from '@/components/ui/faq';
import { PopularTours, SpecialOffers, TourCategories } from '@/components/layout/tours-landing';
import { LandingTourHero } from '@/components/ui/hero';
import { getBanner } from '@/lib/server/actions/general';
import { Container } from '@/components/layout/container';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import { getToken } from '@/lib/server/actions/cookies';
import { generateToursMetadata } from '@/lib/seo/metadata';
import { generateFAQStructuredData } from '@/lib/seo/structured-data';

export const metadata = generateToursMetadata();

export default async function LandingTourPage() {
  let tripType = [
    { type: 'domestic', originData: [], destinationData: [] },
    { type: 'international', originData: [], destinationData: [] },
  ];
  let popularDestinations = [];
  let specialOffers = [];
  let tourCategories = [];
  let faqs = [];
  const token = await getToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  // hero section banner
  const { bannerRes: domesticBannerRes } = await getBanner('tour', 'homepage', '', '', 'domestic');
  const { bannerRes: internationalBannerRes } = await getBanner(
    'tour',
    'homepage',
    '',
    '',
    'international',
  );

  // trip_types origins and destinations
  try {
    const domesticOriginsRes = await http({
      url: `/tours/origins?trip_type=domestic`,
      method: 'GET',
    });
    const domesticDestinationsRes = await http({
      url: `/tours/destinations?trip_type=domestic`,
      method: 'GET',
    });
    const internationalOriginsRes = await http({
      url: `/tours/origins?trip_type=international`,
      method: 'GET',
    });
    const internationalDestinationsRes = await http({
      url: `/tours/destinations?trip_type=international`,
      method: 'GET',
    });

    const domesticTrip = tripType.find(t => t.type === 'domestic');
    if (domesticTrip) {
      domesticTrip.originData = domesticOriginsRes.data || [];
      domesticTrip.destinationData = domesticDestinationsRes.data || [];
    }

    const internationalTrip = tripType.find(t => t.type === 'international');
    if (internationalOriginsRes || internationalDestinationsRes) {
      internationalTrip.originData = internationalOriginsRes.data;
      internationalTrip.destinationData = internationalDestinationsRes.data;
    }
  } catch (error) {
    console.log('Error fetching Popular Destinations');
  }

  // popularDestinations
  try {
    const response = await http({
      url: `/tours/popular`,
      method: 'GET',
    });
    if (response.data) {
      popularDestinations = response.data;
    }
  } catch (error) {
    console.log('Error fetching Popular Destinations', error);
  }

  // special offers
  try {
    const response = await http({
      url: `/tours/featured`,
      method: 'GET',
      headers,
    });
    if (response.data) {
      specialOffers = response.data;
    }
  } catch (error) {
    console.log('Error fetching Popular Destinations', error);
  }

  // tour categories
  try {
    const response = await http({
      url: `/tours/categories`,
      method: 'GET',
    });
    if (response.data) {
      tourCategories = response.data;
    }
  } catch (error) {
    console.log('Error fetching Popular Destinations', error);
  }

  // tour categories subsets
  if (tourCategories && tourCategories.length > 0) {
    for (const category of tourCategories) {
      try {
        const subsetResponse = await http({
          url: `/tours/by-category/${category.id}`,
          method: 'GET',
        });
        category.tours = subsetResponse.data;
      } catch (err) {
        console.error(`Error fetching tours for category ${category.id}:`, err);
      }
    }
  }

  // FAQ
  try {
    const response = await http({
      url: `/faqs?page=tour`,
      method: 'GET',
    });
    if (response.data) {
      faqs = response.data;
    }
  } catch (err) {
    console.error('Error fetching FAQ :', err);
  }

  // Generate FAQ structured data
  const faqStructuredData = faqs.length > 0 ? generateFAQStructuredData(faqs) : null;

  return (
    <>
      {/* Structured Data for FAQ */}
      {faqStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqStructuredData),
          }}
        />
      )}
      
      <Container className="border-b-input mb-[10px] border-b p-[20px]">
        <CustomBreadcrumb className="mb-0 border-0 py-0" />
      </Container>
      <LandingTourHero
        tripTypes={tripType}
        domesticBanner={domesticBannerRes}
        internationalBanner={internationalBannerRes}
      />
      <Container>
        <section className="mx-auto h-full w-full flex-col">
          <PopularTours popularTours={popularDestinations} />
          <SpecialOffers specialTours={specialOffers?.data} />
          <TourCategories tourCategories={tourCategories} />
          <FAQ faqs={faqs} variant="basic" />
        </section>
      </Container>
    </>
  );
}
