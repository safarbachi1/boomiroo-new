import { cn } from '@/lib/utils';
import { Skeleton } from '../../../shadcn/skeleton';

function TourBannerSkeleton({ className }) {
  return (
    <div
      className={cn(
        'relative h-[160px] w-full overflow-hidden rounded-4xl md:h-[254px]',
        className,
      )}
    >
      <Skeleton className="h-full w-full bg-gray-200" />
    </div>
  );
}

export default TourBannerSkeleton;
