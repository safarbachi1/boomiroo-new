import CustomSkeleton from '../../CustomSkeleton';
import { cn } from '@/lib/utils';

function BannerSkeleton({ className }) {
  return (
    <div
      className={cn(
        'relative w-[calc(100%+40px)] overflow-hidden rounded-[12px] -mx-[20px] aspect-[16/9] min-h-[180px] sm:mx-0 sm:aspect-auto sm:h-[148px] sm:min-h-0 sm:w-full sm:rounded-[16px]',
        className,
      )}
    >
      <CustomSkeleton className="h-full w-full rounded-[inherit]" />
    </div>
  );
}

export default BannerSkeleton;
