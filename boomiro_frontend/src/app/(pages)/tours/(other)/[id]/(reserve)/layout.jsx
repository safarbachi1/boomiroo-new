import { Container } from '@/components/layout/container';
import { ReservationHero } from '@/components/ui/hero';

function ToursReservationLayout({ children }) {
  return (
    <Container>
      <ReservationHero />
      {children}
    </Container>
  );
}

export default ToursReservationLayout;
