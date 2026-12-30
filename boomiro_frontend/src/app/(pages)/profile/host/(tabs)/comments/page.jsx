import { ProfileComments } from '@/components/layout/profileUser';
import { getHostComments } from '@/lib/server/actions/profileHost';
import { getActiveRole, getToken } from '@/lib/server/actions/cookies';

async function ProfileHostCommentsPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;
  const activeTab = searchParams?.tab;
  const activeRole = await getActiveRole();
  let comments = {};

  if (!page && !activeTab) {
    const token = await getToken();
    const { commentRes, commentErr } = await getHostComments(token, activeRole, 1, 1, 1);
    if (commentRes) {
      comments = commentRes;
    } else if (commentErr) {
      console.log('Error Fetch User Comments: ', commentErr);
    }
  }

  return (
    <section className="flex-center w-full flex-col gap-[24px]">
      <ProfileComments initialComments={comments} isInHostProfile={true} />
    </section>
  );
}

export default ProfileHostCommentsPage;
