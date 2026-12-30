import {
  AccommodationOffers,
  Accommodations,
  HomeDiscounts,
  QuickReserve,
  SubscribersComments,
} from '@/components/layout/home';
import NewsMag from '@/components/layout/home/NewsMag';

export default function HomeBelowFold({ homeInfoData }) {
  return (
    <>
      {homeInfoData?.featured_tours?.length > 0 ? (
        <AccommodationOffers
          offers={homeInfoData.featured_tours}
          title="پیشنهادهای یک سفر رویایی و دلپذیر"
        />
      ) : null}

      <div className="wrapper flex-center w-full flex-col overflow-hidden">
        {homeInfoData?.south_accommodations?.length > 0 ? (
          <Accommodations from="جنوب" accommodations={homeInfoData.south_accommodations} />
        ) : null}
        {homeInfoData?.instant_bookings?.length > 0 ? (
          <QuickReserve quickReserves={homeInfoData.instant_bookings} />
        ) : null}
      </div>

      {homeInfoData?.amazing_discounts?.length > 0 ? (
        <HomeDiscounts
          discounts={homeInfoData.amazing_discounts}
          title="تخفیف های سفر انگیز"
          className="bg-brand-primary"
        />
      ) : null}

      <div className="wrapper flex-center w-full flex-col overflow-hidden">
        {homeInfoData?.companion_reviews?.length > 0 ? (
          <SubscribersComments comments={homeInfoData.companion_reviews} />
        ) : null}
        {homeInfoData?.latest_posts?.length > 0 ? (
          <NewsMag posts={homeInfoData.latest_posts} />
        ) : null}
      </div>
    </>
  );
}
