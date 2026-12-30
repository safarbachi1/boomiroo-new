import CustomSkeleton from '../../CustomSkeleton';

function HeroSkeleton() {
  return (
    <div className="quick-access-texture bg-white px-4 py-20 text-center">
      <div className="mx-auto max-w-3xl">
        <CustomSkeleton className="mx-auto mb-4 h-12 w-3/4" />
        <CustomSkeleton className="mx-auto mb-8 h-6 w-1/2" />
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <CustomSkeleton className="h-10 w-28 rounded-full" />
          <CustomSkeleton className="h-10 w-32 rounded-full" />
          <CustomSkeleton className="h-10 w-24 rounded-full" />
          <CustomSkeleton className="h-10 w-36 rounded-full" />
        </div>
      </div>
    </div>
  );
}
export default HeroSkeleton;
