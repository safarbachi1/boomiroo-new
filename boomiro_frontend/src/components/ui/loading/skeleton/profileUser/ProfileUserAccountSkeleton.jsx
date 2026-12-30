import { SectionBox } from '@/components/ui/box';
import { UserIconV2 } from '@/icons';
import CustomSkeleton from '../../CustomSkeleton';

function ProfileUserAccountSkeleton() {
  return (
    <SectionBox title="حساب کاربری" titleIcon={UserIconV2} variant="profile">
      <div className="mt-6 flex flex-col gap-[24px] lg:gap-[16px]">
        {/* Gender */}
        <div className="flex gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow">
          <CustomSkeleton className="h-5 w-20" />
          <div className="flex gap-[24px]">
            <div className="flex items-center gap-2">
              <CustomSkeleton className="h-4 w-4 rounded-full" />
              <CustomSkeleton className="h-4 w-12" />
            </div>
            <div className="flex items-center gap-2">
              <CustomSkeleton className="h-4 w-4 rounded-full" />
              <CustomSkeleton className="h-4 w-12" />
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="flex flex-col gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow">
          <CustomSkeleton className="h-5 w-28" />
          <div className="grid grid-cols-1 gap-x-[24px] gap-y-[36px] lg:grid-cols-2">
            {[...Array(4)].map((_, i) => (
              <CustomSkeleton key={i} className="h-[48px] w-full rounded-md" />
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow">
          <CustomSkeleton className="h-5 w-28" />
          <div className="grid grid-cols-1 gap-x-[24px] gap-y-[36px] lg:grid-cols-2">
            {[...Array(3)].map((_, i) => (
              <CustomSkeleton key={i} className="h-[48px] w-full rounded-md" />
            ))}
          </div>
        </div>

        {/* Bank Info */}
        <div className="flex flex-col gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow">
          <CustomSkeleton className="h-5 w-28" />
          <div className="grid grid-cols-1 gap-x-[24px] gap-y-[36px] lg:grid-cols-2">
            {[...Array(2)].map((_, i) => (
              <CustomSkeleton key={i} className="h-[48px] w-full rounded-md" />
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-[8px] flex flex-col-reverse gap-4 sm:flex sm:flex-row sm:justify-between">
          <CustomSkeleton className="h-[48px] w-full rounded-md sm:!w-[180px] lg:!w-[196px]" />
          <CustomSkeleton className="h-[48px] w-full rounded-md sm:!w-[180px] lg:!w-[196px]" />
        </div>
      </div>
    </SectionBox>
  );
}

export default ProfileUserAccountSkeleton;
