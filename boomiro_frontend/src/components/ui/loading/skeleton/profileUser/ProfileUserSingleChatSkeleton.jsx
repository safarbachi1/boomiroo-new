import { SectionBox } from '@/components/ui/box';
import { MessagesIcon } from '@/icons';
import { ProfileHostChatSkeleton } from '..';

function ProfileUserSingleChatSkeleton() {
  return (
    <SectionBox variant="profile" title="گفتگوهای من" titleIcon={MessagesIcon}>
      <div className="mt-[16px] rounded-[8px] border border-[#D3DBE0]">
        <ProfileHostChatSkeleton />
      </div>
    </SectionBox>
  );
}

export default ProfileUserSingleChatSkeleton;
