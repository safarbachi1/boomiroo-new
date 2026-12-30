import { notFound, redirect } from 'next/navigation';
import { getLastVisitedPage, getToken, getUser } from '@/lib/server/actions/cookies';

async function ProfilePage() {
  const user = await getUser();
  const token = await getToken();
  if (!user.value || !token) notFound();

  const lastVisited = await getLastVisitedPage();
  redirect(lastVisited || '/profile/user');
}

export default ProfilePage;
