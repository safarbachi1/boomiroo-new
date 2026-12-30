import { getToken } from '@/lib/server/actions/cookies';
import { getUserReservations } from '@/lib/server/actions/profile';
import { ManageReservationLayout } from '@/components/layout/profileUser';

async function ManageReservationPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;
  const activeTab = searchParams?.tab;

  let initialResponse = {};

  const token = await getToken();
  if (!page && !activeTab) {
    const { reservationRes, reservationErr } = await getUserReservations(token, 1, 1);
    if (reservationRes) {
      initialResponse = reservationRes;
    } else if (reservationErr) {
      console.log('Error User Reservations');
    }
  }

  return <ManageReservationLayout initialReservations={initialResponse} />;
}

export default ManageReservationPage;
