import { ProfileHostConversationCardSkeleton } from '..';

function ProfileHostConversationsSkeleton() {
  return (
    <div className="mt-[16px] w-full">
      <div className="grid w-full grid-cols-1 gap-[16px]">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="rounded-[8px] border-b border-[#D3DBE0] p-[8px]" key={index}>
            <ProfileHostConversationCardSkeleton key={index} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProfileHostConversationsSkeleton;
