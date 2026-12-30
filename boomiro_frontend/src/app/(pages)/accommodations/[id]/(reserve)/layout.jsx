import { Container } from '@/components/layout/container';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import { ReservationHero } from '@/components/ui/hero';

function AccommodationsReservationLayout({ children }) {
  return (
    <Container>
      <CustomBreadcrumb />
      <ReservationHero />
      {children}
    </Container>
  );
}

export default AccommodationsReservationLayout;
