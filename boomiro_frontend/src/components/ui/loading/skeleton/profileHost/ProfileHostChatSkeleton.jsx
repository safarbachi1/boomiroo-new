import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostChatSkeleton() {
  return (
    <div className="bg-back-200 w-full overflow-auto rounded-[8px]">
      <div className="flex-between rounded-[8px] bg-white p-[11px_12px]">
        <div className="flex-start gap-[6px]">
          <CustomSkeleton className="h-[55px] w-[55px] rounded-full" />
          <CustomSkeleton className="h-[14px] w-[80px]" />
        </div>
        <CustomSkeleton className="h-[20px] w-[60px] rounded" />
      </div>
      <div className="flex max-h-[400px] min-h-[280px] flex-col gap-[10px] overflow-auto p-[18px_12px]">
        <div className="flex items-center gap-[4px]">
          <CustomSkeleton className="h-[55px] w-[55px] rounded-full" />
          <CustomSkeleton className="h-[30px] w-[120px] rounded-full" />
        </div>
        <div className="flex flex-row-reverse items-center gap-[4px] self-end">
          <CustomSkeleton className="h-[55px] w-[55px] rounded-full" />
          <CustomSkeleton className="h-[30px] w-[100px] rounded-full" />
        </div>
        <div className="flex items-center gap-[4px]">
          <CustomSkeleton className="h-[55px] w-[55px] rounded-full" />
          <CustomSkeleton className="h-[30px] w-[150px] rounded-full" />
        </div>
        <div className="flex flex-row-reverse items-center gap-[4px] self-end">
          <CustomSkeleton className="h-[55px] w-[55px] rounded-full" />
          <CustomSkeleton className="h-[30px] w-[80px] rounded-full" />
        </div>
      </div>
      <div className="flex-between gap-[12px] rounded-[8px] bg-white p-[12px_15px]">
        <div className="flex-start gap-[20px]">
          <CustomSkeleton className="h-[32px] w-[32px] rounded-full" />
          <CustomSkeleton className="h-[20px] w-[20px] rounded-full" />
        </div>
        <CustomSkeleton className="h-[32px] w-full rounded-full" />
        <CustomSkeleton className="h-[16px] w-[16px] rounded-full" />
      </div>
    </div>
  );
}

export default ProfileHostChatSkeleton;
