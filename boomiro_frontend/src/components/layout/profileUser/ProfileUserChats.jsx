import { SectionBox } from '@/components/ui/box';
import { ConversationsCard } from '@/components/ui/card';
import { MessagesIcon } from '@/icons';

function ProfileUserChats({ chats }) {
  return (
    <SectionBox title="گفتگوهای من" titleIcon={MessagesIcon} variant="profile">
      {chats?.length ? (
        <div className="mt-[16px] grid w-full grid-cols-1 gap-[16px] px-[6px] lg:grid-cols-2">
          {chats?.map(conversation => (
            <ConversationsCard
              isInProfileUser={true}
              conversation={conversation}
              key={conversation?.id}
            />
          ))}
        </div>
      ) : (
        <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
          هیچ گفت‌و‌گویی یافت نشد!
        </p>
      )}
    </SectionBox>
  );
}

export default ProfileUserChats;
