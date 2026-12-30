import { ProfileHostAccommodations } from '@/components/layout/profileHost';
import { getHostAccommodations } from '@/lib/server/actions/profileHost';
import { getToken } from '@/lib/server/actions/cookies';

async function ProfileHostAccommodationsPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;

  let accommResponse = {};

  if (!page) {
    const token = await getToken();
    const { accommRes, accommErr } = await getHostAccommodations(token, 1);
    if (accommRes) {
      accommResponse = accommRes;
    } else if (accommErr) {
      console.log('Profile Host Accommodations Error: ', accommErr);
    }
  }

  console.log(accommResponse);

  return <ProfileHostAccommodations initialAccomms={accommResponse} />;
}

export default ProfileHostAccommodationsPage;
