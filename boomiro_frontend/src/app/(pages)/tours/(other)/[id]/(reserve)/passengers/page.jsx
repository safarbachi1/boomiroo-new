import PassengerForms from '@/components/layout/accommodation-passengers/PassengerForms';
import { Container } from '@/components/layout/container';
import {} from '@/components/ui/breadcrumb';
import TourReservationCard from '@/components/ui/card/TourReservationCard';
import { ReservationHero } from '@/components/ui/hero';
import Navbar from '@/components/ui/navbar';

async function AccommodationReservePassengersPage() {
  return (
    <>
      <TourReservationCard />
      <PassengerForms type="tour" />
    </>
  );
}

export default AccommodationReservePassengersPage;
