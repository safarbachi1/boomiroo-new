import { SectionBox } from '@/components/ui/box';
import { LikeIcon } from '@/icons';
import { ProfileUserResponsiveFavoritesCard, TourCardSkeleton } from '..';
import CustomSkeleton from '../../CustomSkeleton';

function ProfileUserFavoritesSkeleton() {
  return (
    <SectionBox title="علاقه مندی ها" titleIcon={LikeIcon} variant="profile">
      <div className="mt-[16px] rounded-[8px] border border-[#D3DBE0] bg-white p-[16px] md:rounded-none md:border-0 md:bg-none md:p-0">
        {/* Tabs in desktop */}
        <CustomSkeleton className="mt-[16px] block h-[16px] w-[30%] rounded-full md:hidden" />

        <div className="my-[16px] hidden items-center justify-start gap-[16px] md:flex">
          <CustomSkeleton className="h-[48px] w-[120px] rounded-sm" />
          <CustomSkeleton className="h-[48px] w-[120px] rounded-sm" />
          <CustomSkeleton className="h-[48px] w-[120px] rounded-sm" />
        </div>

        {/* Tabs in mobile */}
        <CustomSkeleton className="mt-[8px] block h-[32px] w-[40%] rounded-[8px] md:hidden" />

        {/* Cards in desktop */}
        <div className="3xl:grid-cols-4 mb-[32px] hidden grid-cols-1 justify-items-center gap-3 md:grid-cols-2 lg:grid xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <TourCardSkeleton key={index} />
          ))}
        </div>

        {/* Cards in smaller sizes */}
        <div className="mt-[16px] flex w-full flex-col gap-[16px] md:hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProfileUserResponsiveFavoritesCard key={index} />
          ))}
        </div>
      </div>
    </SectionBox>
  );
}

export default ProfileUserFavoritesSkeleton;
