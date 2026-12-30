import Icon from '@/components/ui/icon';
import { ToomanIcon } from '@/icons';
import Image from 'next/image';
import Link from 'next/link';

export default function TourCategoriesCard({ tourDetail }) {
  const { title, base_price, main_image, id } = tourDetail;

  const formatNumber = num => Number(num).toLocaleString('fa-IR');

  return (
    <Link className="h-full w-full" prefetch href={`/tours/${id}`}>
      <div className="flex h-[148px] w-full items-center gap-1 rounded-xl border border-[#F9FBFC] hover:shadow-sm transition-all duration-200 bg-white p-1 xl:max-w-[392px]">
        <div className="h-[140px] w-[145px] overflow-hidden rounded-lg">
          <Image
            src={main_image}
            alt="title"
            width={145}
            height={140}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex h-full flex-1 flex-col px-2 py-4">
          <p className="text-txt-900 font-semibold tracking-wide lg:text-base">{title}</p>
          <div className="mt-auto sm:flex sm:items-center sm:justify-between lg:flex-col lg:items-stretch xl:flex-row xl:items-center">
            <p className="text-txt-500 text-[14px] font-normal">قیمت</p>
            <div className="flex-end mt-auto gap-2">
              <p className="text-brand-primary font-semibold">{formatNumber(base_price)}</p>
              <span>
                <Icon name={ToomanIcon} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
