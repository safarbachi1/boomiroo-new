import PassengerForms from '@/components/layout/accommodation-passengers/PassengerForms';
import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import { ReservationBreadcrumb } from '@/components/ui/breadcrumb';
import { AccommodationReservationCard } from '@/components/ui/card';
import { ReservationHero } from '@/components/ui/hero';
import { AccommodationsPassengersSkeleton } from '@/components/ui/loading/skeleton';
import Navbar from '@/components/ui/navbar';

async function AccommodationReservePassengersPage() {
  return (
    <>
      <AccommodationReservationCard />
      <PassengerForms type="accommodation" />
    </>
  );
}

export default AccommodationReservePassengersPage;
