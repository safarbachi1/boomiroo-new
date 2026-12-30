import { getToken } from '@/lib/server/actions/cookies';
import { getUserComments } from '@/lib/server/actions/profile';
import { ProfileComments } from '@/components/layout/profileUser';

async function ProfileCommentsPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;
  const activeTab = searchParams?.tab;

  let comments = {};

  if (!page && !activeTab) {
    const token = await getToken();
    const { commentRes, commentErr } = await getUserComments(token, 'passenger', 1, 1, 1);
    if (commentRes) {
      comments = commentRes;
    } else if (commentErr) {
      console.log('Error Fetch User Comments: ', commentErr);
    }
  }

  return <ProfileComments initialComments={comments} isInHostProfile={false} />;
}

export default ProfileCommentsPage;
