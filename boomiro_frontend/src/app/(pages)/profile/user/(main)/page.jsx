import { getToken } from '@/lib/server/actions/cookies';
import { ProfileUserAccount } from '@/components/layout/profileUser';
import { getUserProfile } from '@/lib/server/actions/profile';
import { getEducationLevels } from '@/lib/server/actions/general';
import { redirect } from 'next/navigation';

async function ProfileUserLandingPage() {
  const token = await getToken();
  const { getRes, getErr } = await getUserProfile(token);

  if (getErr) {
    console.log('Get User Profile Error: ', getErr);
    redirect('/');
  }

  // Fetch education levels server-side
  const { educationLevelsRes, educationLevelsErr } = await getEducationLevels(token);

  if (educationLevelsErr) {
    console.log('Get Education Levels Error: ', educationLevelsErr);
  }

  return (
    <ProfileUserAccount user={getRes?.user} educationLevels={educationLevelsRes?.data || []} />
  );
}

export default ProfileUserLandingPage;
