import { TableBody, TableCell, TableRow } from '@/components/ui/shadcn/table';
import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostFinancialSkeleton() {
  return (
    <div className="w-full">
      {/* Tabs triggers */}
      <div className="flex-end gap-[8px]">
        <CustomSkeleton className="h-[32px] w-[140px] rounded-[8px]" />
        <CustomSkeleton className="h-[32px] w-[140px] rounded-[8px]" />
      </div>

      {/* Table skeleton */}
      <div className="mt-[16px] w-full overflow-hidden rounded-[8px] bg-[#F9F9F9] lg:mt-[32px]">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="flex-between !border-0 odd:bg-[#F9F9F9] even:bg-white">
            <div className="p-[10px] text-right text-[16px] font-[600] text-[#353535]">
              <CustomSkeleton className="h-[20px] w-[30px] rounded" />
            </div>
            <div className="p-[10px] text-center text-[14px] text-[#353535]">
              <CustomSkeleton className="h-[18px] w-[80px] rounded" />
            </div>
            <div className="p-[10px] text-center text-[14px]">
              <CustomSkeleton className="h-[18px] w-[100px] rounded" />
            </div>
            <div className="p-[10px] text-left text-[14px] text-[#353535]">
              <CustomSkeleton className="h-[18px] w-[120px] rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProfileHostFinancialSkeleton;
