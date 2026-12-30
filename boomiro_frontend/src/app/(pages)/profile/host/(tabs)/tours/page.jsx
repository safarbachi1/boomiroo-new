import { ProfileHostTours } from '@/components/layout/profileHost';
import { getHostTours } from '@/lib/server/actions/profileHost';
import { getToken } from '@/lib/server/actions/cookies';

async function ProfileHostToursPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;

  let toursResponse = {};

  if (!page) {
    const token = await getToken();
    const { toursRes, toursErr } = await getHostTours(token, 1);
    if (toursRes) {
      toursResponse = toursRes;
    } else if (toursErr) {
      console.log('Profile Host Tours Error: ', toursErr);
    }
  }

  console.log(toursResponse);

  return <ProfileHostTours initialTours={toursResponse} />;
}

export default ProfileHostToursPage;
