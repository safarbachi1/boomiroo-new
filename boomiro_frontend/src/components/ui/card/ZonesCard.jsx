'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

function ZonesCard({ src, zone, id }) {
  const router = useRouter();
  const handleClickZone = () => {
    // Handle both single ID and array of IDs
    const zoneParam = Array.isArray(id) ? `[${id.join(',')}]` : `[${id}]`;
    router.push(`/accommodations?zone_type=${zoneParam}`);
  };
  return (
    <div
      className="flex-center cursor-pointer flex-col gap-[8px] transition-all duration-300 select-none hover:-translate-y-3 lg:gap-[13px]"
      onClick={handleClickZone}
    >
      <div className="flex-center masked-icon h-[120px] w-[126px] sm:h-[173px] sm:w-[184px]">
        <Image
          src={src}
          alt={zone}
          height={188}
          width={203}
          className="h-[105px] w-[114px] sm:h-[153px] sm:w-[166px]"
        />
      </div>
      <p className="text-txt-900 text-center text-[20px] font-[600] lg:text-[24px] lg:font-[700]">
        {zone}
      </p>
    </div>
  );
}

export default ZonesCard;
