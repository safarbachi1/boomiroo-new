function BlogLoading() {
  return (
    <div className="bg-white pb-[64px]">
      <div className="mx-auto w-full max-w-[1120px] px-[20px] md:px-[32px]">
        <div className="flex flex-col gap-[20px] pt-[28px] lg:flex-row lg:items-end lg:justify-between lg:pt-[40px]">
          <div className="h-[38px] w-[220px] animate-pulse rounded-[10px] bg-[#F0F4F3]" />
          <div className="h-[48px] w-full animate-pulse rounded-[16px] bg-[#F0F4F3] lg:w-[340px]" />
        </div>

        <div className="mt-[20px] flex gap-[10px] overflow-hidden">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-[92px] w-[132px] shrink-0 animate-pulse rounded-[14px] bg-[#F0F4F3]"
            />
          ))}
        </div>

        <div className="mt-[28px] h-[320px] w-full animate-pulse rounded-[20px] bg-[#F0F4F3]" />

        <div className="mt-[16px] grid grid-cols-1 gap-[20px] md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-[320px] w-full animate-pulse rounded-[16px] bg-[#F0F4F3]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default BlogLoading;
