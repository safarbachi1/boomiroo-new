import { Skeleton } from '../shadcn/skeleton';

function CustomSkeleton({ className }) {
  return <Skeleton className={`bg-[#dcdcdc] ${className}`} />;
}

export default CustomSkeleton;
