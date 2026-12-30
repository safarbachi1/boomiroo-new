'use client';

import CustomSkeleton from '../../CustomSkeleton';

const MapSkeleton = () => {
  return (
    <div className="relative h-full w-full">
      {/* Skeleton for the map area */}
      <CustomSkeleton className="h-full w-full rounded-md" />
      <div className="center-body">
        <div className="loader-shape-3"></div>
      </div>
    </div>
  );
};

export default MapSkeleton;
