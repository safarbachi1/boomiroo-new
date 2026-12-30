import { ProfileUserChats } from '@/components/layout/profileUser';
import { getChats } from '@/lib/server/actions/chat';
import { getToken } from '@/lib/server/actions/cookies';

async function ProfileChatsPage() {
  const token = await getToken();
  const { getChatRes, getChatErr } = await getChats(token);

  if (getChatErr) {
    console.log('Error getting chats');
  }

  return <ProfileUserChats chats={getChatRes} />;
}

export default ProfileChatsPage;
