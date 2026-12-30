import Icon from '@/components/ui/icon';
import {
  LocationYellowIconFill,
  StarIcon,
  BookIcon,
  CalendarIconV2,
  CommentsIcon,
  DocumentIconV2,
  DocumentNormalIcon,
  EarthIcon,
  GalleryIcon,
  RoomIcon,
} from '@/icons';
import {
  AboutHost,
  AccomCalendar,
  AccomComments,
  CancellationPolicy,
  Facilities,
  Informations,
  Introductions,
  MoreAccommodations,
  Rooms,
  Rules,
  Spaces,
} from '@/components/layout/accommodation-single';
import { Gallery } from '@/components/ui/gallery';
import http from '@/app/api/axiosInstance';
import { ReservationBox, SectionBox, SectionButtons } from '@/components/ui/box';
import AccomSingleMapWrapper from '@/components/ui/map/AccomSingleMapWrapper';
import { AddToFavoriteButton, ShareButton } from '@/components/ui/button';
import MoreAccommodationsSlider from '@/components/ui/slider';
import { fetchComments } from '@/lib/server/actions/comments';
import { notFound } from 'next/navigation';
import { getToken } from '@/lib/server/actions/cookies';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import { generateAccommodationMetadata } from '@/lib/seo/metadata';
import { generateAccommodationStructuredData } from '@/lib/seo/structured-data';
import DiscountSlider from '@/components/ui/slider/DiscountSlider';

// Generate metadata for SEO
export async function generateMetadata({ params }) {
  params = await params;
  const id = params.id;

  try {
    const token = await getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    const response = await http({
      url: `/accommodations/${id}`,
      method: 'GET',
      headers,
    });

    if (response.data?.data) {
      const accomInfo = response.data.data;
      return generateAccommodationMetadata({ accommodation: accomInfo });
    }
  } catch (error) {
    console.error('Error generating accommodation metadata:', error);
  }

  // Fallback metadata
  return generateAccommodationMetadata({ accommodation: { name: 'اقامتگاه روستایی', id } });
}

async function AccommodationsSinglePage({ params, searchParams }) {
  params = await params;
  searchParams = await searchParams;
  const page = searchParams.page;
  const id = params.id;

  // States SSR
  let accomInfo = [];

  const accomButtons = [
    { title: 'تصاویر', icon: GalleryIcon, value: 'images' },
    // {
    //   title: "معرفی",
    //   icon: TextDocumentIcon,
    //   value: "introductions",
    // },
    { title: 'مشخصات', icon: BookIcon, value: 'informations' },
    accomInfo?.rooms ? { title: 'اتاق در دسترس', icon: RoomIcon, value: 'rooms' } : null,
    {
      title: 'فضای اقامتگاه و اتاق',
      icon: DocumentIconV2,
      value: 'spaces',
    },
    { title: 'تقویم', icon: CalendarIconV2, value: 'accom-calendar' },
    { title: 'موقعیت', icon: EarthIcon, value: 'location' },
    // accomInfo?.type !== "ecolodge"
    //   ? { title: "امکانات", icon: UserFillIcon, value: "facilities" }
    //   : null,
    // { title: "قوانین", icon: DocumentNormalIcon, value: "rules" },
    {
      title: 'سیاست لغو رزرو',
      icon: DocumentNormalIcon,
      value: 'cancellation-policy',
    },
    {
      title: 'بومبان',
      icon: DocumentNormalIcon,
      value: 'about-host',
    },
    {
      title: 'نظرات',
      icon: CommentsIcon,
      value: 'accommodations-comments',
    },
  ].filter(Boolean); // فیلتر کردن مقدار null

  // Requests
  const { commentsRes } = await fetchComments('accommodations', Number(id), page);
  const token = await getToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
  try {
    const response = await http({
      url: `/accommodations/${id}`,
      method: 'GET',
      headers,
    });

    if (response.data?.data) {
      accomInfo = response.data.data;
    } else {
      notFound();
    }
  } catch (err) {
    console.log('Error Fetching Accommodations Single Info :', err);
    notFound();
  }
  console.log('ACCOM INFO :', accomInfo);

  // Generate structured data for accommodation
  const accommodationStructuredData = generateAccommodationStructuredData(accomInfo);

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(accommodationStructuredData),
        }}
      />

      <section className="flex-center mx-auto w-full overflow-x-clip pb-[20px]">
        <div className="wrapper flex w-full flex-col justify-center px-[20px] md:mt-[10px]">
          <CustomBreadcrumb />
          {/* Title and Description  */}
          <div className="hidden w-full flex-col justify-center text-nowrap md:flex">
            {/* Title  */}
            <p className="self-stretch text-right text-[24px] font-[600] text-[#000]">
              {accomInfo?.name}
            </p>
            {/* Description  */}
            <div className="flex w-full items-center justify-between">
              <div className="flex-start gap-[26px]">
                <div className="flex-center gap-[4px]">
                  <Icon name={LocationYellowIconFill} />
                  <p className="self-stretch text-right text-[16px] text-[#000]">
                    {accomInfo?.address}
                  </p>
                </div>
                <div className="flex-center gap-[6px]">
                  {accomInfo?.rate != 0 ? (
                    <span className="flex-center gap-[4px]">
                      <Icon name={StarIcon} />
                      <p className="text-center text-[12px] text-[#101828]">{accomInfo?.rate}</p>
                    </span>
                  ) : null}
                  <p className="self-stretch text-right text-[16px] text-[#000]">
                    ({commentsRes?.data.length} نظر ثبت شده)
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-[12px]">
                <AddToFavoriteButton
                  type="accommodations"
                  id={params.id}
                  isFavorited={accomInfo?.is_favorited}
                />
                <ShareButton text="اشتراک گذاری" />
              </div>
            </div>
          </div>
          {/* Gallery  */}
          <Gallery
            id={params.id}
            type="accommodations"
            isFavorited={accomInfo?.is_favorited}
            mainImage={accomInfo?.mainImage}
            images={accomInfo?.images}
          />
          <div className="mt-[24px] flex w-full flex-col justify-start text-nowrap md:hidden">
            {/* Title  */}
            <p className="self-stretch text-right text-[24px] font-[600] text-[#000]">
              {accomInfo?.name}
            </p>
            {/* Description */}
            <div className="flex w-full flex-col items-start justify-start gap-[10px]">
              <div className="flex-start gap-[26px]">
                <div className="flex-center gap-[4px]">
                  <Icon name={LocationYellowIconFill} />
                  <p className="self-stretch text-right text-[16px] text-[#000]">
                    {accomInfo?.address}
                  </p>
                </div>
                <div className="flex-center gap-[6px]">
                  {accomInfo?.rate != 0 ? (
                    <span className="flex-center gap-[4px]">
                      <Icon name={StarIcon} />
                      <p className="text-center text-[12px] text-[#101828]">{accomInfo?.rate}</p>
                    </span>
                  ) : null}
                  <p className="self-stretch text-right text-[16px] text-[#000]">
                    ({accomInfo?.comment?.length} نظر ثبت شده)
                  </p>
                </div>
              </div>
            </div>
          </div>
          {/* Sections  */}
          <SectionButtons buttons={accomButtons} />

          <div className="mt-[10px] flex h-full w-full items-start justify-center gap-[24px]">
            <div className="w-full md:w-[65%]">
              <Introductions
                reservationsCount={accomInfo?.reservations_count}
                name={accomInfo?.name}
                hostName={accomInfo?.boombaan?.full_name}
                avatar={accomInfo?.boombaan?.avatar}
                text={accomInfo?.description}
              />
              <Informations
                standardCapacity={accomInfo?.standard_capacity}
                maxCapacity={accomInfo?.max_capacity}
                landArea={accomInfo?.land_area}
                roomsCount={accomInfo?.rooms?.length}
                checkinTime={accomInfo?.check_in_time}
                checkoutTime={accomInfo?.check_out_time}
                parkingCount={accomInfo?.parking_count}
                type={accomInfo?.type_fa}
                areaType={accomInfo?.area_type_fa}
              />

              {/* Discount Rules Section */}
              {accomInfo?.discount_rules && accomInfo?.discount_rules.length > 0 && (
                <SectionBox
                  id="discounts"
                  title="تخفیف‌ها"
                  contentClassName="flex h-full w-full items-center justify-start pt-6 pr-6"
                  className="mt-[25px]"
                >
                  <DiscountSlider discountRules={accomInfo.discount_rules} />
                </SectionBox>
              )}

              <Rooms rooms={accomInfo?.rooms} />
              <MoreAccommodations
                hostName={accomInfo?.boombaan?.full_name}
                relatedAccommodations={accomInfo?.related_accommodations}
              />
              <Spaces spaces={accomInfo?.sleeping_spaces} />
              <AccomCalendar extraPrice={accomInfo?.extra_price} />
              {/* ------------------------------------------------------------ */}
              {/* Map Section  */}
              <SectionBox
                id="location"
                title="موقعیت اقامتگاه"
                contentClassName="flex h-full w-full items-center justify-start"
                className="mt-[25px]"
              >
                <div className="flex-center h-full w-full">
                  <AccomSingleMapWrapper lat={accomInfo?.latitude} lng={accomInfo?.longitude} />
                </div>
              </SectionBox>
              {/* ------------------------------------------------------------ */}

              <Facilities type={accomInfo?.type} facilities={accomInfo?.facilities} />

              <Rules rules={accomInfo?.rules} />

              {/* Cancellation Policy */}
              <CancellationPolicy
                cancelPolicy={accomInfo?.cancel_policy}
                cancelPolicyLabel={accomInfo?.cancel_policy_label}
                cancelPolicyDescription={accomInfo?.cancel_policy_description}
              />

              {/* Features  */}
              <AboutHost
                name={accomInfo?.boombaan?.full_name}
                avatar={accomInfo?.boombaan?.avatar}
                registeredAt={accomInfo?.boombaan?.registered_at}
                rate={accomInfo?.boombaan?.reservation_acceptance_rate}
                timeAvg={accomInfo?.boombaan?.response_time_avg}
                active={accomInfo?.boombaan?.active_accommodations_count}
                bio={accomInfo?.boombaan?.biography}
              />
              <AccomComments initialComments={commentsRes} />
            </div>
            <div className="fixed bottom-2 flex w-full items-center justify-center md:sticky md:top-18 md:w-[35%]">
              <ReservationBox
                price={accomInfo?.price}
                finalPrice={accomInfo?.final_price}
                discount={accomInfo?.discounts[0]?.value}
                type={accomInfo?.type}
                max={accomInfo?.max_capacity}
                receiverId={accomInfo?.boombaan?.id}
              />
            </div>
          </div>
          <MoreAccommodationsSlider
            accommodations={accomInfo?.same_city_accommodations}
            title={accomInfo?.city?.name}
          />
        </div>
      </section>
    </>
  );
}

export default AccommodationsSinglePage;