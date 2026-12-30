import { getToken } from '@/lib/server/actions/cookies';
import { getUserFavorites } from '@/lib/server/actions/profile';
import { ProfileFavorites } from '@/components/layout/profileUser';

async function ProfileFavoritesPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;
  const activeTab = searchParams?.tab;

  let favoriteResponse = {};

  if (!page && !activeTab) {
    const token = await getToken();
    const { favoriteRes, favoriteErr } = await getUserFavorites(token, 1, 1, 1);
    if (favoriteRes) {
      favoriteResponse = favoriteRes;
    } else if (favoriteErr) {
      console.log('Error fetching initial favorites');
    }
  }

  return <ProfileFavorites initialFavorites={favoriteResponse} />;
}

export default ProfileFavoritesPage;
