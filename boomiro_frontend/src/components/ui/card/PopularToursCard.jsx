import Image from 'next/image';
import Link from 'next/link';

export default function PopularToursCard({ tourDetail }) {
  const { city_name, min_price, image, city_id } = tourDetail;

  const searchData = {
    destination_city_id: city_id,
  };
  const queryParams = new URLSearchParams(searchData).toString();

  const searchHref = `/tours/search?${queryParams}`;

  return (
    <Link prefetch href={searchHref}>
      <div className="group relative h-full w-full cursor-pointer overflow-hidden rounded-[12px]">
        <Image
          src={image}
          alt={city_name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="z-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-[105%]"
        />
        <div className="absolute inset-0 bg-black opacity-20 group-hover:opacity-7"></div>
        <div className="absolute right-4 bottom-4 text-white transition-all duration-500 group-hover:right-5 group-hover:bottom-5">
          <p className="text-3xl font-bold lg:text-2xl">{city_name}</p>
          <p className="text-base font-normal lg:text-sm">
            شروع قیمت از {Number(min_price).toLocaleString('fa-IR')} تومان
          </p>
        </div>
      </div>
    </Link>
  );
}
