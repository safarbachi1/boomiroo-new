import { ConversationsCard } from '@/components/ui/card';
import { getChats } from '@/lib/server/actions/chat';
import { getToken } from '@/lib/server/actions/cookies';

async function ProfileHostConversationsPage() {
  const token = await getToken();
  const { getChatRes, getChatErr } = await getChats(token);

  if (getChatErr) {
    console.log('Error getting chats');
  }

  return (
    <section className="flex-center w-full flex-col gap-[24px]">
      <div className="flex-center w-[90%] flex-col">
        {getChatRes?.length ? (
          <div className="bg-back-200 grid w-full grid-cols-1 gap-[15px] rounded-[8px] p-[19px_12px]">
            {getChatRes?.map(conversation => (
              <ConversationsCard conversation={conversation} key={conversation.id} />
            ))}
          </div>
        ) : (
          <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
            هیچ گفت‌و‌گویی یافت نشد!
          </p>
        )}
      </div>
    </section>
  );
}

export default ProfileHostConversationsPage;
