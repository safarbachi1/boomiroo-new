import { ProfileConversationChat } from '@/components/layout/profileHost';
import { getSingleChat } from '@/lib/server/actions/chat';
import { getToken } from '@/lib/server/actions/cookies';

async function ProfileHostConversationSinglePage({ params }) {
  const token = await getToken();
  const { getChatRes, getChatErr } = await getSingleChat(token, params.id);

  if (getChatErr) {
    console.log('Error getting chat details');
  }

  return (
    <section className="flex-center mb-[64px] w-full flex-col gap-[24px] lg:mb-0">
      <ProfileConversationChat chat={getChatRes} userType="boombaan" />
    </section>
  );
}

export default ProfileHostConversationSinglePage;
