import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostRatingSkeleton() {
  return (
    <>
      <div className="flex-start border-txt-200 gap-[32px] border-b pb-[17px]">
        <CustomSkeleton className="h-[20px] w-[100px] rounded" />
        <CustomSkeleton className="h-[20px] w-[120px] rounded" />
      </div>

      {/* List of points skeleton */}
      <div className="mt-[24px] mb-[80px] grid grid-cols-2 gap-y-[32px]">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="flex flex-col items-start gap-[10px]" key={index}>
            {/* Title */}
            <CustomSkeleton className="h-[18px] w-[60%] rounded-sm" />
            {/* Description */}
            <CustomSkeleton className="h-[14px] w-[80%] rounded-sm" />
            {/* Slider */}
            <div className="flex w-full items-center gap-2">
              <CustomSkeleton className="h-[14px] w-[80%] rounded-sm" />
              <CustomSkeleton className="h-[14px] w-[30px] rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default ProfileHostRatingSkeleton;
