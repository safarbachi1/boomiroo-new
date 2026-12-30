import Icon from '@/components/ui/icon';
import { ReservationIcon } from '@/icons';
import CustomSkeleton from '../../CustomSkeleton';

function ProfileUserReservationSingleSkeleton() {
  return (
    <div className="flex flex-col gap-[16px]">
      <div className="mt-2 px-3 sm:mt-[15px] sm:px-[15px]">
        <div className="bg-secondary-tint-100 flex-start gap-2 rounded-[8px] px-[23px] py-4">
          <div className="masked-icon flex-center h-9 w-9">
            <Icon name={ReservationIcon} className="h-4 w-4" />
          </div>
          <p className="text-lg font-[600]">مدیریت رزروها</p>
        </div>
      </div>
      <div className="flex flex-col gap-[32px] rounded-md bg-white p-[24px]">
        <CustomSkeleton className="h-[36px] w-full" />
        <div className="flex-between items-end">
          <div className="flex flex-col gap-[16px]">
            <CustomSkeleton className="h-[32px] w-[180px] rounded-sm" />
            <CustomSkeleton className="h-[32px] w-[200px] rounded-sm" />
            <CustomSkeleton className="h-[32px] w-[160px] rounded-sm" />
          </div>
          <CustomSkeleton className="h-[32px] w-[180px] rounded-sm" />
        </div>
      </div>
      <div className="flex flex-col gap-[32px] rounded-md bg-white p-[24px]">
        <CustomSkeleton className="h-[36px] w-full" />
        <div className="flex-between items-end">
          <div className="flex flex-col gap-[16px]">
            <CustomSkeleton className="h-[32px] w-[180px] rounded-sm" />
            <CustomSkeleton className="h-[32px] w-[200px] rounded-sm" />
            <CustomSkeleton className="h-[32px] w-[160px] rounded-sm" />
          </div>
          <CustomSkeleton className="h-[32px] w-[180px] rounded-sm" />
        </div>
      </div>
      <div className="flex flex-col gap-[32px] rounded-md bg-white p-[24px]">
        <CustomSkeleton className="h-[36px] w-full" />
        <div className="overflow-hidden rounded-md border border-[#E0E6F2]">
          <CustomSkeleton className="h-[36px] w-full rounded-none bg-[#F9FBFC]" />
          <CustomSkeleton className="h-[36px] w-full rounded-none" />
          <CustomSkeleton className="h-[36px] w-full rounded-none bg-[#F9FBFC]" />
          <CustomSkeleton className="h-[36px] w-full rounded-none" />
        </div>
      </div>
    </div>
  );
}

export default ProfileUserReservationSingleSkeleton;
