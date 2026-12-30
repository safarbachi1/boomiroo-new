import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostConversationCardSkeleton() {
  return (
    <div className="flex-between w-full py-[8px] last:border-0">
      <div className="flex-center gap-[8px]">
        <CustomSkeleton className="h-[55px] w-[55px] rounded-full" />
        <CustomSkeleton className="h-[14px] w-[120px] rounded" />
      </div>
      <CustomSkeleton className="h-[32px] w-[18%] rounded-[8px]" />
    </div>
  );
}

export default ProfileHostConversationCardSkeleton;
