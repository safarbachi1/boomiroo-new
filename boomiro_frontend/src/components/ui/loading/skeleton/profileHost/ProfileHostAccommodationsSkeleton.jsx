import { AccommodationCardSkeleton, ProfileUserResponsiveFavoritesCard } from '..';
import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostAccommodationsSkeleton() {
  return (
    <div className="flex-center mt-[16px]">
      <div className="w-[90%]">
        {/* Title */}
        <div className="flex-between mt-[16px]">
          <CustomSkeleton className="h-[16px] w-[80px] rounded-full" />
          <CustomSkeleton className="h-[16px] w-[80px] rounded-full" />
        </div>

        {/* Cards in desktop */}
        <div className="3xl:grid-cols-3 my-[32px] hidden grid-cols-1 justify-items-center gap-3 md:grid md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <AccommodationCardSkeleton key={index} />
          ))}
        </div>

        {/* Cards in smaller sizes */}
        <div className="mt-[16px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 md:hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProfileUserResponsiveFavoritesCard key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProfileHostAccommodationsSkeleton;
