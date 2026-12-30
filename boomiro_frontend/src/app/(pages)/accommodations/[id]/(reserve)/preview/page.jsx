import Icon from '@/components/ui/icon';
import {
  CalendarIconV3,
  DoorIcon,
  LocationYellowIconV2,
  MoonIcon,
  UsersFillIcon,
} from '@/icons';
import http from '@/app/api/axiosInstance';
import { getToken } from '@/lib/server/actions/cookies';
import { PreviewGallery } from '@/components/ui/gallery';
import moment from 'jalali-moment';
import { notFound } from 'next/navigation';
import ReservationDirections from '@/components/layout/accommodation-reserve/ReservationDirections';
import { getAccommodationsSingle } from '@/lib/server/actions/accommodations';

export const dynamic = 'force-dynamic';

async function AccommodationReservePreviewPage({ params, searchParams }) {
  searchParams = await searchParams;
  params = await params;
  const resCode = searchParams?.res_code;
  const accommodationId = params?.id;

  if (!accommodationId) notFound();

  const token = await getToken();

  let previewInfo = null;
  if (resCode && token) {
    try {
      const response = await http({
        url: `/accommodation/reservation/${resCode}`,
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      previewInfo = response?.data?.data ?? null;
    } catch (err) {
      console.log('[preview] reservation fetch failed, falling back to accommodation', {
        resCode,
        status: err?.response?.status,
        message: err?.message,
      });
    }
  }

  const { accomSingleRes } = await getAccommodationsSingle(accommodationId);

  if (!previewInfo && !accomSingleRes) notFound();

  const accommodation = previewInfo?.accommodation || accomSingleRes || {};
  const room = previewInfo?.room || accommodation?.room;
  const latitude = accommodation?.latitude ?? accomSingleRes?.latitude;
  const longitude = accommodation?.longitude ?? accomSingleRes?.longitude;
  const address = accommodation?.address || accomSingleRes?.address;
  const name = accommodation?.name || accomSingleRes?.name;
  const images = accommodation?.images || accomSingleRes?.images;
  const guestsCount = previewInfo?.guests_count;
  const checkin = previewInfo?.checkin;
  const checkout = previewInfo?.checkout;

  const pickAddressFields = (obj, label) => {
    if (!obj || typeof obj !== 'object') return { source: label, empty: true };
    const keys = Object.keys(obj);
    const addressLike = keys.filter(k =>
      /address|location|province|city|region|street|alley|plaque|postal|zip|lat|lng|long|geo|area|village|district|محله|آدرس/i.test(
        k,
      ),
    );
    const picked = {};
    for (const k of addressLike) picked[k] = obj[k];
    return {
      source: label,
      allKeys: keys,
      addressLikeKeys: addressLike,
      addressFields: picked,
      address: obj.address,
      exact_address: obj.exact_address,
      full_address: obj.full_address,
      location_address: obj.location_address,
      province: obj.province ?? obj.province_name,
      city: obj.city ?? obj.city_name,
      latitude: obj.latitude,
      longitude: obj.longitude,
    };
  };

  console.log('[preview] raw payloads', {
    resCode,
    accommodationId,
    hasPreviewInfo: Boolean(previewInfo),
    hasAccomSingle: Boolean(accomSingleRes),
    previewTopKeys: previewInfo ? Object.keys(previewInfo) : [],
    previewAccommodation: pickAddressFields(previewInfo?.accommodation, 'preview.accommodation'),
    previewRootAddressish: pickAddressFields(previewInfo, 'preview.root'),
    accomSingle: pickAddressFields(accomSingleRes, 'accomSingle'),
  });

  console.log('[preview] resolved display address', {
    chosenAddress: address,
    chosenFrom:
      previewInfo?.accommodation?.address != null
        ? 'preview.accommodation.address'
        : accomSingleRes?.address != null
          ? 'accomSingle.address'
          : 'none',
    name,
    latitude,
    longitude,
    roomName: room?.name,
  });

  // Full dump (truncated) to inspect any nested address we might miss
  try {
    console.log(
      '[preview] previewInfo JSON',
      JSON.stringify(previewInfo, null, 2)?.slice(0, 8000),
    );
    console.log(
      '[preview] accomSingleRes JSON',
      JSON.stringify(accomSingleRes, null, 2)?.slice(0, 8000),
    );
  } catch (e) {
    console.log('[preview] JSON stringify failed', e?.message);
  }

  const nights =
    checkin && checkout
      ? Math.max(
          0,
          Number((new Date(checkout) - new Date(checkin)) / (1000 * 60 * 60 * 24)),
        )
      : null;

  const metaItems = [
    checkin && checkout
      ? {
          key: 'dates',
          icon: CalendarIconV3,
          text: `${moment(checkin, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')} - ${moment(checkout, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}`,
        }
      : null,
    guestsCount != null
      ? { key: 'guests', icon: UsersFillIcon, text: `${guestsCount} نفر` }
      : null,
    nights != null ? { key: 'nights', icon: MoonIcon, text: `${nights} شب` } : null,
    room?.name
      ? {
          key: 'room',
          icon: DoorIcon,
          text: `${room.name}${room?.max_capacity != null ? ` ${room.max_capacity}` : ''}`,
        }
      : null,
  ].filter(Boolean);

  return (
    <>
      <div className="border-back-200 mt-[16px] flex w-full flex-col items-stretch rounded-[24px] border bg-white p-[14px] md:mt-[24px] md:rounded-[32px] md:p-[20px]">
        <PreviewGallery images={images} />

        <div className="mt-[14px] flex w-full min-w-0 flex-col items-stretch gap-[12px] md:gap-[18px]">
          <h2 className="text-txt-900 w-full break-words text-right text-[20px] leading-[1.6] font-[700] md:text-[28px] lg:text-[32px]">
            {`${name || ''}${room?.name ? ` (${room.name})` : ''}`}
          </h2>

          {address ? (
            <div className="flex w-full min-w-0 items-start gap-[6px]">
              <Icon name={LocationYellowIconV2} className="icon-15-24 mt-[2px] shrink-0" />
              <p className="text-txt-500 min-w-0 flex-1 break-words text-right text-[14px] leading-[1.8] md:text-[18px]">
                {address}
              </p>
            </div>
          ) : null}

          {metaItems.length > 0 ? (
            <ul className="m-0 flex w-full list-none flex-col gap-[10px] p-0 sm:flex-row sm:flex-wrap sm:gap-x-[16px] sm:gap-y-[10px]">
              {metaItems.map(item => (
                <li key={item.key} className="flex min-w-0 items-center gap-[6px]">
                  <Icon name={item.icon} className="icon-txt-500 shrink-0" sm />
                  <span className="min-w-0 break-words text-right text-[14px] leading-[1.6] text-[#505050] md:text-[16px]">
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <ReservationDirections lat={latitude} lng={longitude} address={address} name={name} />
    </>
  );
}

export default AccommodationReservePreviewPage;
