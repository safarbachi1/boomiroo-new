import CustomSkeleton from '../../CustomSkeleton';

function ProfileHostAccountFormsSkeleton() {
  return (
    <>
      {/* DESKTOP SIZE */}
      <div className="hidden w-full grid-cols-2 gap-[24px] p-[23px] lg:grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <CustomSkeleton key={i} className="h-[48px] w-full rounded-[8px]" />
        ))}
      </div>

      {/* -------------------------------------------------------------------------------------------- */}
      {/* MOBILE SIZE */}
      <div className="lg:hidden">
        <div className="grid w-full grid-cols-1 gap-[24px] rounded-[8px] border border-[#f3f3f3] bg-white p-[24px] shadow-[0_4px_4px_0px_rgba(0,0,0,0.15)]">
          <div className="flex-center w-full">
            <div className="grid w-[90%] grid-cols-1 gap-[24px]">
              {Array.from({ length: 5 }).map((_, i) => (
                <CustomSkeleton key={i} className="h-[56px] w-full rounded-[8px]" />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-[24px] grid w-full grid-cols-1 gap-[24px] rounded-[8px] border border-[#f3f3f3] bg-white py-[24px] shadow-[0_4px_4px_0px_rgba(0,0,0,0.15)]">
          <div className="flex-center w-full">
            <div className="grid w-[90%] grid-cols-1 gap-[24px]">
              <CustomSkeleton className="h-[56px] w-full rounded-[8px]" />
              <CustomSkeleton className="h-[56px] w-full rounded-[8px]" />
            </div>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------------------------------------------- */}
      {/* ACTION BUTTONS */}
      <div className="mt-[24px] flex w-full justify-center gap-[16px] whitespace-nowrap lg:justify-end">
        <CustomSkeleton className="h-[48px] w-[50%] rounded-[8px] lg:w-[20%]" />
        <CustomSkeleton className="h-[48px] w-[50%] rounded-[8px] lg:w-[20%]" />
      </div>
    </>
  );
}

export default ProfileHostAccountFormsSkeleton;
