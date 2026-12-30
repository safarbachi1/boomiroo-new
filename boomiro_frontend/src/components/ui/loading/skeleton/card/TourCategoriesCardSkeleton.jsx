function TourCategoriesCardSkeleton() {
  return (
    <div className="flex h-[148px] w-full items-center gap-1 rounded-xl border border-[#F9FBFC] bg-white p-1 xl:max-w-[392px]">
      {/* Image placeholder */}
      <div className="h-[140px] w-[145px] animate-pulse overflow-hidden rounded-lg bg-gray-200" />

      {/* Content placeholder */}
      <div className="h-full flex-1 space-y-6 px-3 py-6 lg:space-y-2 xl:space-y-6">
        {/* Title placeholder */}
        <div className="h-6 w-3/4 animate-pulse rounded-md bg-gray-200" />

        <div className="sm:flex sm:items-center sm:justify-between lg:flex-col lg:items-stretch lg:gap-1 xl:flex-row xl:items-center">
          {/* "Starting from" text placeholder */}
          <div className="h-4 w-24 animate-pulse rounded-md bg-gray-200" />

          {/* Price and icon placeholder */}
          <div className="mt-2 flex items-center gap-2 sm:mt-0">
            <div className="h-5 w-16 animate-pulse rounded-md bg-gray-200" />
            <div className="h-5 w-5 animate-pulse rounded-full bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default TourCategoriesCardSkeleton;
