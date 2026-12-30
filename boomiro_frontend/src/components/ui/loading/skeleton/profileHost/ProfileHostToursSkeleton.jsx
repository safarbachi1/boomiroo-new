import { TourCardSkeleton } from "..";

function ProfileHostToursSkeleton() {
  return (
    <section className="flex-center w-full">
      <div className="flex-center w-full flex-col gap-[25px]">
        <div className="flex-between w-full">
          <div className="h-[24px] w-[80px] animate-pulse rounded bg-gray-200"></div>
          <div className="h-[32px] w-[100px] animate-pulse rounded-[8px] bg-gray-200"></div>
        </div>
        <div className="w-full">
          <div className="3xl:grid-cols-3 grid w-full grid-cols-1 items-center justify-center gap-[10px] pb-[15px] sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <TourCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProfileHostToursSkeleton;
