'use client';

import ExactLocationMapWrapper from '@/components/ui/map/ExactLocationMapWrapper';
import Icon from '@/components/ui/icon';
import { LocationIcon, LocationYellowIconFill } from '@/icons';

function toCoord(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function navigationLinks(lat, lng) {
  return [
    {
      id: 'neshan',
      label: 'مسیریابی نشان',
      href: `https://neshan.org/maps/@${lat},${lng},16z`,
      logo: '/assets/img/nav/neshan.svg',
    },
    {
      id: 'balad',
      label: 'مسیریابی بلد',
      href: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=16`,
      logo: '/assets/img/nav/balad.png',
    },
    {
      id: 'google',
      label: 'مسیریابی گوگل‌مپ',
      href: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      logo: '/assets/img/nav/google-maps.png',
    },
  ];
}

function ReservationDirections({ lat, lng, address, name }) {
  const latitude = toCoord(lat);
  const longitude = toCoord(lng);

  if (latitude == null || longitude == null) return null;

  const apps = navigationLinks(latitude, longitude);

  return (
    <section className="mt-[16px] mb-[24px] w-full rounded-[24px] bg-white p-[14px] shadow-[0_8px_28px_rgba(31,42,55,0.08)] md:mt-[24px] md:rounded-[28px] md:p-[20px]">
      <div className="flex flex-col gap-[16px] lg:flex-row-reverse lg:items-stretch lg:gap-[22px]">
        {/* Map first on mobile so layout stays clean; on desktop map goes left via row-reverse */}
        <div className="relative h-[220px] w-full shrink-0 overflow-hidden rounded-[16px] md:h-[260px] lg:h-[280px] lg:w-[42%] lg:max-w-[420px]">
          <ExactLocationMapWrapper lat={latitude} lng={longitude} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-[14px]">
          <div className="flex min-w-0 flex-col gap-[8px]">
            <div className="flex min-w-0 items-center gap-[8px]">
              <span className="flex shrink-0 items-center justify-center [&_svg]:h-[22px] [&_svg]:w-[22px]">
                <Icon name={LocationYellowIconFill} />
              </span>
              <h3 className="text-txt-900 min-w-0 flex-1 break-words text-right text-[17px] leading-[1.5] font-[700] md:text-[20px]">
                موقعیت دقیق اقامتگاه
              </h3>
            </div>

            {name ? (
              <p className="text-txt-900 min-w-0 break-words text-right text-[14px] leading-[1.6] font-[700] md:text-[16px]">
                {name}
              </p>
            ) : null}

            {address ? (
              <div className="flex min-w-0 items-start gap-[6px]">
                <span className="icon-txt-400 mt-[3px] flex shrink-0 [&_svg]:h-[14px] [&_svg]:w-[14px]">
                  <Icon name={LocationIcon} />
                </span>
                <p className="text-txt-500 min-w-0 flex-1 break-words text-right text-[13px] leading-[1.8] md:text-[14px]">
                  {address}
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-[12px]">
            <div className="relative flex h-[1px] w-full items-center bg-[#E8EDF5]">
              <span className="bg-brand-primary absolute left-1/2 h-[3px] w-[28px] -translate-x-1/2 rounded-full" />
            </div>

            <p className="text-txt-400 text-right text-[12px] leading-[1.7] md:text-[13px]">
              برای مسیریابی، یکی از گزینه‌های زیر را انتخاب کنید
            </p>

            <div className="flex w-full flex-col gap-[10px] md:flex-row md:flex-wrap">
              {apps.map(app => (
                <a
                  key={app.id}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex !h-[56px] !min-h-[56px] w-full flex-none items-center justify-center gap-[10px] rounded-[14px] border border-[#EEF1F6] bg-white px-[14px] text-[14px] leading-none font-[700] text-[#1F2A37] shadow-[0_4px_14px_rgba(31,42,55,0.06)] md:!h-[48px] md:!min-h-[48px] md:min-w-[148px] md:flex-1"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={app.logo}
                    alt=""
                    width={24}
                    height={24}
                    className="!h-[24px] !w-[24px] shrink-0 object-contain"
                  />
                  <span className="whitespace-nowrap">{app.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReservationDirections;
