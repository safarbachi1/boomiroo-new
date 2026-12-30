import { SectionBox } from '@/components/ui/box';
import { MessagesIcon } from '@/icons';
import { ProfileHostConversationCardSkeleton } from '..';

function ProfileUserChatsSkeleton() {
  return (
    <SectionBox variant="profile" title="گفتگوهای من" titleIcon={MessagesIcon}>
      <div className="mt-[16px] grid grid-cols-1 gap-[16px] lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            className="rounded-[8px] bg-white p-[8px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.15)]"
            key={index}
          >
            <ProfileHostConversationCardSkeleton key={index} />
          </div>
        ))}
      </div>
    </SectionBox>
  );
}

export default ProfileUserChatsSkeleton;
