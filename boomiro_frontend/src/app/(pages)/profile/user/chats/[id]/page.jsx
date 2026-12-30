import { ProfileConversationChat } from '@/components/layout/profileHost';
import { SectionBox } from '@/components/ui/box';
import { MessagesIcon } from '@/icons';
import { getSingleChat } from '@/lib/server/actions/chat';
import { getToken, getUser } from '@/lib/server/actions/cookies';

async function ProfileUserChatSingle({ params }) {
  const cookieUser = await getUser();
  const userInfo = JSON.parse(cookieUser.value);
  const token = await getToken();
  const { getChatRes, getChatErr } = await getSingleChat(token, params.id);

  if (getChatErr) {
    console.log('Error getting chat details');
  }

  return (
    <SectionBox variant="profile" title={`گفتگوی شماره ${params.id}`} titleIcon={MessagesIcon}>
      <div className="mt-[16px] overflow-hidden rounded-[8px] border-2 border-[#E0E6F2]">
        <ProfileConversationChat chat={getChatRes} userInfo={userInfo} userType="traveler" />
      </div>
    </SectionBox>
  );
}

export default ProfileUserChatSingle;
