import { Container } from '@/components/layout/container';
import { ReservationHero } from '@/components/ui/hero';
import Navbar from '@/components/ui/navbar';
import Image from 'next/image';
import Icon from '@/components/ui/icon';
import {
  CalendarIconV3,
  DocumentIcon,
  DoorIcon,
  LocationIcon,
  LocationYellowIcon,
  LocationYellowIconFill,
  LocationYellowIconV2,
  MoonIcon,
  UsersFillIcon,
} from '@/icons';
import Footer from '@/components/layout/footer';
import http from '@/app/api/axiosInstance';
import { getToken } from '@/lib/server/actions/cookies';
import { PreviewGallery } from '@/components/ui/gallery';
import moment from 'jalali-moment';
import { notFound } from 'next/navigation';

const layoutPattern = [
  'col-span-2 row-span-2',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
];

async function AccommodationReservePreviewPage({ params, searchParams }) {
  searchParams = await searchParams;
  const resCode = searchParams.res_code;
  const token = await getToken();

  let previewInfo = [];
  try {
    const response = await http({
      url: `/Tour/reservation/${resCode}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data) {
      previewInfo = response.data.data;
    }
  } catch (err) {
    console.log('Error fetching preview', err);
    notFound();
  }

  // if (previewInfoErr) notFound();
  function chunkArray(array, size) {
    if (!Array.isArray(array)) {
      return [];
    }
    const chunks = [];

    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
  const tourChunks = chunkArray(previewInfo.tour.accommodation.images, 1);

  return (
    <>
      <div className="border-back-200 mt-[24px] flex h-full w-full flex-col items-center rounded-[32px] border bg-white p-[20px]">
        <PreviewGallery images={previewInfo?.tour?.images} />

        <div className="mt-[14px] flex w-full flex-col items-start justify-start gap-[18px]">
          <h2 className="text-txt-900 text-[32px] font-[700]">{`${previewInfo?.tour?.name}`}</h2>
          <div>
            <div className="flex items-start justify-start gap-[6px]">
              <Icon name={DocumentIcon} className="icon-15-24 icon-secondary" />
              <p className="text-txt-500 flex-center text-right text-[18px]">
                {previewInfo?.tour?.description}
              </p>
            </div>

            <div className="flex-start mt-[10px] gap-[16px]">
              <div className="flex-start gap-[4px]">
                <Icon name={CalendarIconV3} md className="icon-txt-500" />
                <p className="self-stretch text-right text-[16px] text-[#505050]">
                  {moment(previewInfo?.departure_at, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')} -{' '}
                  {moment(previewInfo?.return_at, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}
                </p>
              </div>
              <div className="flex-start gap-[4px]">
                <Icon name={UsersFillIcon} md className="icon-txt-500" />
                <p className="self-stretch text-right text-[16px] text-[#505050]">
                  {previewInfo?.guests_count} نفر
                </p>
              </div>
            </div>
            <div className="mt-[15px] flex flex-col items-start justify-start gap-[10px]">
              <p className="text-txt-500 text-[16px] font-[700]">مشخصات اقامتگاه:</p>
              <p className="text-txt-500 text-[14px]">
                نام اقامتگاه :{' '}
                <span className="text-brand-primary font-[600]">
                  {previewInfo?.tour?.accommodation?.name}
                </span>
              </p>
              <p className="text-txt-500 text-[14px]">
                نوع اقامتگاه :{' '}
                <span className="text-brand-primary font-[600]">
                  {previewInfo?.tour?.accommodation?.type_fa}
                </span>
              </p>
              <div className="grid h-[179px] w-full grid-cols-4 grid-rows-2 gap-x-[12px] gap-y-[8px]">
                {tourChunks.map((item, indx) => {
                  const { id, url } = item[0];

                  return (
                    <div
                      key={id}
                      className={`${layoutPattern[indx]} relative h-full w-full overflow-hidden rounded-md`}
                    >
                      <Image
                        src={url}
                        fill
                        sizes="100%"
                        alt="12"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default AccommodationReservePreviewPage;
