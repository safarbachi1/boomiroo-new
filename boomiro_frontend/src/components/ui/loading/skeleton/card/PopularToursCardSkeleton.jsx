export default function PopularToursCardSkeleton() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[12px] bg-gray-100">
      <div className="animate-pulse">
        <div className="h-full w-full bg-gray-200"></div>
        <div className="absolute right-4 bottom-4">
          <div className="h-8 w-32 rounded-md bg-gray-200"></div>
          <div className="mt-2 h-5 w-40 rounded-md bg-gray-200"></div>
        </div>
      </div>
    </div>
  );
}
