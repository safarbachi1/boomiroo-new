'use client';

import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import Link from 'next/link';
function MoreAccommodations({ relatedAccommodations, hostName }) {
  console.log('RELATED :', relatedAccommodations);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
  });

  if (!relatedAccommodations?.length) return;
  return (
    <section
      className="mt-[44px] flex h-full w-full flex-col items-start justify-center gap-[22px] rounded-[12px] border border-[#E0E6F2] bg-white"
      id="more-accommodations"
    >
      <div className="flex-center h-[65px] w-full rounded-[8px] bg-[#FFF1BF] p-[20px]">
        <p className="flex-center gap-[6px] text-center text-[16px] font-[600] text-nowrap text-[#4A1F00]">
          سایر اقامتگاه های {hostName}
          <span className="flex-center bg-brand-secondary h-[33px] rounded-[32px] p-[8px] text-center text-[16px] font-[600] text-[#FFFDF2]">
            ({relatedAccommodations?.length} اقامتگاه )
          </span>
        </p>
      </div>
      <div className="more-accommodations-slider flex-center relative h-full w-full pb-[16px]">
        <div className="embla flex-start" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container">
              {relatedAccommodations.map((item, index) => (
                <div key={index} className="embla__slide">
                  <Link href={`/accommodations/${item?.id}`}>
                    <div className="flex-center w-full max-w-[300px] rounded-[12px] border border-[#E0E6F2] bg-[#F9FBFC] p-[16px] select-none lg:max-h-[103px]">
                      <div className="flex-between w-full flex-col gap-[6px] lg:flex-row">
                        <div className="min-h-[70px] w-full rounded-[8px] lg:w-[100px]">
                          <Image
                            alt="more-accommodations-img"
                            width={100}
                            height={70}
                            src={item?.main_image}
                            className="h-full w-full rounded-[8px] object-cover"
                          />
                        </div>
                        <div className="flex flex-col items-start justify-start gap-[4px] text-nowrap">
                          <h2 className="text-txt-900 self-stretch text-right text-[16px] font-[600]">
                            {item?.name}
                          </h2>
                          <p className="text-txt-900 self-stretch text-right text-[12px]">
                            {item?.rooms_count} اتاقه . {item?.land_area} متر .تا {item?.max_capacity} مهمان
                          </p>
                          <p className="text-txt-900 self-stretch text-right text-[12px]">
                            هر شب از {Number(item?.price).toLocaleString('fa-IR')} تومان
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MoreAccommodations;
