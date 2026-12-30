import { AddToFavoriteButton, ShareButton } from '@/components/ui/button';
import { Gallery } from '@/components/ui/gallery';
import Icon from '@/components/ui/icon';
import {
  BookIcon,
  ClockIcon,
  CommentsIcon,
  DocumentNormalIcon,
  EarthIcon,
  GalleryIcon,
  HomeBoldIcon,
  StarIcon,
} from '@/icons';
import http from '@/app/api/axiosInstance';
import {
  TourActivities,
  TourIntroduction,
  TourMap,
  TourRequiredItems,
  TourReviews,
  TourServices,
  TourTerms,
} from '@/components/layout/tours-single';
import TourSchedule from '@/components/layout/tours-single/TourSchedule';
import TourAccommodation from '@/components/layout/tours-single/TourAccommodation';
import { SectionButtons, TourReservationBox } from '@/components/ui/box';
import { fetchComments } from '@/lib/server/actions/comments';
import { getToken } from '@/lib/server/actions/cookies';
import { generateTourMetadata } from '@/lib/seo/metadata';
import { generateTourStructuredData } from '@/lib/seo/structured-data';
const getToursButtons = (hasAccommodation) => {
  const buttons = [
    { title: 'تصاویر', icon: GalleryIcon, value: 'images' },
    { title: 'زمان‌بندی', icon: ClockIcon, value: 'schedule' },
    { title: 'مشخصات', icon: BookIcon, value: 'informations' },
    // { title: "گشت ها", value: "activities" },
    // { title: "خدمات", value: "services" },
  ];

  // فقط اگر تور اقامتگاه داشت، دکمه اقامتگاه را اضافه کن
  if (hasAccommodation) {
    buttons.push({ title: 'اقامتگاه‌', icon: HomeBoldIcon, value: 'accommodation' });
  }

  buttons.push(
    { title: 'نقشه', icon: EarthIcon, value: 'map' },
    // { title: "لوازم مورد نیاز", value: "required-items" },
    { title: 'توضیحات و شرایط', icon: DocumentNormalIcon, value: 'terms' },
    {
      title: 'نظرات',
      icon: CommentsIcon,
      value: 'reviews',
    }
  );

  return buttons;
};

// Generate metadata for SEO
export async function generateMetadata({ params }) {
  params = await params;
  const { id } = params;

  try {
    const token = await getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    const response = await http({
      url: `/tours/${id}`,
      method: 'GET',
      headers,
    });

    if (response.data?.data) {
      const tourData = response.data.data;
      return generateTourMetadata({ tour: tourData });
    }
  } catch (error) {
    console.error('Error generating tour metadata:', error);
  }

  // Fallback metadata
  return generateTourMetadata({ tour: { title: 'تور روستایی', id } });
}

export default async function ToursSinglePage({ params, searchParams }) {
  params = await params;
  const { id } = params;
  const page = searchParams.page;

  // States SSR
  let tourData = [];

  // Requests
  try {
    const token = await getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    const response = await http({
      url: `/tours/${id}`,
      method: 'GET',
      headers,
    });

    if (response.data.data) {
      tourData = response.data.data;
    }
  } catch (err) {
    console.log('Error Fetching Single Tour Info :', err);
  }
  console.log('TOUR DATA :', tourData);

  // reviews
  const { commentsRes } = await fetchComments('tours', Number(id), page);

  const {
    title,
    average_rating = 0,
    reviews = [],
    mainImage = '',
    images = [],
    class: tourClass,
    tour_leader,
    duration_days,
    nights,
    departure_at,
    return_at,
    transport_type,
    transport_detail,
    min_age,
    max_age,
    capacity,
    difficulty_level,
    difficulty_level_label,
    description = '',
    itineraries = [],
    included_services = [],
    excluded_services = [],
    accommodations = [],
    origin_city = {},
    destination_cities = [],
    required_documents = [],
    rules = '',
    cancellation_policy = '',
    base_price,
    is_favorited,
    is_expired_or_full,
  } = tourData;
  console.log('TOURDATA :', tourData);
  // Generate structured data for tour
  const tourStructuredData = generateTourStructuredData(tourData);

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(tourStructuredData),
        }}
      />

      <section className="w-full pb-[20px]">
        {/* Title and Description  */}

        <div className="hidden w-full md:block">
          <p className="text-2xl font-bold">{title}</p>
          <div className="flex items-center justify-between">
            <div className="flex w-fit items-center gap-[6px]">
              <span className="flex-center gap-[5px] whitespace-nowrap">
                {average_rating > 0 && (
                  <>
                    <p>امتیاز تور:</p>
                    <Icon name={StarIcon} />
                    <p className="text-center text-[#101828]">{average_rating}</p>
                  </>
                )}

                {reviews?.length > 0 && (
                  <p className="text-right text-[16px] text-[#000]">{`( ${reviews.length} نظر)`}</p>
                )}
              </span>
            </div>
            <div className="flex items-center gap-[6px]">
              <AddToFavoriteButton type="tours" id={Number(id)} isFavorited={is_favorited} />
              <ShareButton text="اشتراک گذاری" />
            </div>
          </div>
        </div>

        {/* Gallery */}
        <Gallery
          mainImage={mainImage}
          images={images}
          type="tours"
          id={Number(id)}
          isFavorited={is_favorited}
        />

        {/* Tour Description */}
        <TourIntroduction
          title={title}
          tourClass={tourClass}
          tourLeader={tour_leader}
          description={description}
          durationDays={duration_days}
          nights={nights}
          departureAt={departure_at}
          originCity={origin_city}
          destinationCities={destination_cities}
          accommodationType={accommodations[0]?.type_fa}
          transportType={transport_type}
          transportDetail={transport_detail}
          minAge={min_age}
          maxAge={max_age}
          capacity={capacity}
          difficultyLevel={difficulty_level}
          difficultyLevelLabel={difficulty_level_label}
        />

        {/* section buttons */}
        <SectionButtons buttons={getToursButtons(accommodations?.length > 0)} />

        <div className="relative mt-[32px] flex h-full w-full items-start justify-center gap-[24px]">
          <div className="w-full space-y-4 md:w-[65%]">
            <TourSchedule
              departureAt={departure_at}
              returnAt={return_at}
              originCityName={origin_city.name}
            />
            <div id="informations">
              <TourActivities itineraries={itineraries} />
              <TourServices
                itineraries={itineraries}
                includedServices={included_services}
                excludedServices={excluded_services}
              />
            </div>
            <TourAccommodation accommodations={accommodations} />
            <TourMap originCity={origin_city} destinationCities={destination_cities} />
            <TourRequiredItems requiredItems={required_documents} />
            <TourTerms rules={rules} cancellationPolicy={cancellation_policy} />
            <TourReviews reviews={commentsRes} />
          </div>
          <div className="fixed bottom-2 flex w-full items-center justify-center overflow-x-hidden md:sticky md:top-18 md:w-[35%]">
            <TourReservationBox
              destinationCities={destination_cities}
              title={title}
              basePrice={base_price}
              departureAt={departure_at}
              returnAt={return_at}
              durationDays={duration_days}
              rules={rules}
              cancellationPolicy={cancellation_policy}
              tourLeader={tour_leader}
              disabled={is_expired_or_full}
              receiverId={tourData?.tour_leader.id}
            />
          </div>
        </div>
      </section>
    </>
  );
}
