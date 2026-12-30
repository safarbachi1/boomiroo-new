import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostIncomeChartSkeleton() {
  return (
    <div className="flex items-end gap-[16px] border-b border-l border-gray-400">
      <CustomSkeleton className="h-[80px] w-[48px] rounded-none bg-gray-300" />
      <CustomSkeleton className="h-[120px] w-[48px] rounded-none bg-gray-300" />
      <CustomSkeleton className="h-[40px] w-[48px] rounded-none bg-gray-300" />
      <CustomSkeleton className="h-[80px] w-[48px] rounded-none bg-gray-300" />
      <CustomSkeleton className="h-[60px] w-[48px] rounded-none bg-gray-300" />
      <CustomSkeleton className="h-[200px] w-[48px] rounded-none bg-gray-300" />
      <CustomSkeleton className="h-[180px] w-[48px] rounded-none bg-gray-300" />
    </div>
  );
}

export default ProfileHostIncomeChartSkeleton;
