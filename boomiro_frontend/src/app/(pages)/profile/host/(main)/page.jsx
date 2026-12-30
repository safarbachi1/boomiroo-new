import { ProfileHostReservations } from '@/components/layout/profileHost';
import { getActiveRole, getToken } from '@/lib/server/actions/cookies';
import { getHostReservations } from '@/lib/server/actions/profileHost';

async function HostProfilePage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;
  const activeTab = searchParams?.tab;
  const activeRole = await getActiveRole();

  let reservations = {};

  if (!page && !activeTab) {
    const token = await getToken();
    const { reservationsRes, reservationsErr } = await getHostReservations(
      token,
      1,
      1,
      1,
      5,
      5,
      5,
      activeRole,
    );
    if (reservationsRes) {
      reservations = reservationsRes;
    } else if (reservationsErr) {
      console.log('Error Fetch Host Reservations: ', reservationsErr);
    }
  }

  return (
    <section className="flex-center w-full flex-col gap-[24px]">
      <ProfileHostReservations initialReservations={reservations} />
    </section>
  );
}

export default HostProfilePage;
