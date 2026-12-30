export default function TourCardSkeleton() {
  return (
    <div className="flex h-[450px] w-full min-w-[293px] flex-col items-center rounded-[16px] border border-[#D3DBE0] bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] select-none">
      {/* Image Section Skeleton */}
      <div className="relative h-[256px] w-full animate-pulse rounded-[16px] bg-gray-200">
        {/* Like Button Skeleton */}
        <div className="absolute top-1 right-2 h-[24px] w-[24px] animate-pulse rounded-full bg-gray-300" />

        {/* Badges Skeleton */}
        <div className="absolute right-2 bottom-1 flex w-full flex-col justify-start gap-[4px]">
          <div className="flex justify-start gap-[4px]">
            <div className="animate-pulse rounded-[6px] bg-gray-300 px-[8px] py-[4px]">
              <div className="h-[24px] w-[60px] rounded bg-gray-400" />
            </div>
          </div>
          <div className="flex justify-start gap-[4px]">
            <div className="animate-pulse rounded-[6px] bg-gray-300 px-[8px] py-[4px]">
              <div className="h-[24px] w-[90px] rounded bg-gray-400" />
            </div>
            <div className="animate-pulse rounded-[6px] bg-gray-300 px-[8px] py-[4px]">
              <div className="h-[24px] w-[90px] rounded bg-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Content Section Skeleton */}
      <div className="mt-[12px] flex w-full flex-col justify-start gap-[14px] px-[12px]">
        {/* Title Skeleton */}
        <div className="h-[22px] w-[80%] animate-pulse rounded bg-gray-200" />

        {/* Date and Duration Info Skeleton */}
        <div className="flex w-full justify-start gap-[16px]">
          <div className="flex items-center justify-start gap-[4px]">
            <div className="h-[16px] w-[16px] animate-pulse rounded bg-gray-300" />
            <div className="h-[14px] w-[80px] animate-pulse rounded bg-gray-200" />
          </div>
          <div className="flex items-center justify-start gap-[4px]">
            <div className="h-[16px] w-[16px] animate-pulse rounded bg-gray-300" />
            <div className="h-[14px] w-[70px] animate-pulse rounded bg-gray-200" />
          </div>
        </div>

        {/* Tour Guide Info Skeleton */}
        <div className="flex w-full justify-start gap-[16px]">
          <div className="flex items-center justify-start gap-[4px]">
            <div className="h-[16px] w-[16px] animate-pulse rounded bg-gray-300" />
            <div className="h-[14px] w-[140px] animate-pulse rounded bg-gray-200" />
          </div>
        </div>

        {/* Price Section Skeleton */}
        <div className="flex w-full animate-pulse flex-col justify-start gap-[8px] rounded-[8px] bg-gray-100 px-[12px] py-[7px]">
          <div className="flex w-full items-center justify-between gap-[24px]">
            <div className="h-[14px] w-[80px] animate-pulse rounded bg-gray-200" />
            <div className="flex flex-col items-end gap-[4px]">
              <div className="h-[12px] w-[70px] animate-pulse rounded bg-gray-200" />
              <div className="flex items-center gap-[4px]">
                <div className="h-[16px] w-[90px] animate-pulse rounded bg-gray-300" />
                <div className="h-[16px] w-[16px] animate-pulse rounded bg-gray-300" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
