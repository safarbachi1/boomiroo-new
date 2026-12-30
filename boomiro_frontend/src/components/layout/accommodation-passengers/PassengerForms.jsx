'use client';

import { getToken } from '@/lib/server/actions/cookies';
import {
  sendPassengersInformations,
  sendReserveInfoAccommodations,
  sendTourPassengerInformations,
} from '@/lib/server/actions/reservation';
import { usePublicStore } from '@/app/store/publicStore';
import { ReserveActions } from '@/components/ui/actions';
import PassengerDatepicker from '@/components/ui/datepicker/PassengerDatepicker';
import { Input } from '@/components/ui/shadcn/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/shadcn/select';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useState } from 'react';
import toast from 'react-hot-toast';
import moment from 'jalali-moment';
import { CustomInput } from '@/components/ui/input';

function PassengerForms({ type }) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const roomId = searchParams.get('room');
  const pathname = usePathname();
  const passengersInfo = usePublicStore(state => state.reserveInfo);
  const people = [];

  for (let i = 0; i < passengersInfo.input.adults_count; i++) {
    people.push({ index: i + 1, type: 'بزرگسال' });
  }
  for (let i = 0; i < passengersInfo.input.babys_count; i++) {
    people.push({
      index: passengersInfo.input.adults_count + i + 1,
      type: 'خردسال',
    });
  }

  const initialPassengers = people.map(() => ({
    full_name: '',
    gender: '',
    national_code: '',
    birth_date: null,
  }));

  const [passengerForms, setPassengerForms] = useState(initialPassengers);
  const [loading, setLoading] = useState(false);

  const updatePassengerField = (index, field, value) => {
    const updated = [...passengerForms];
    updated[index][field] = value;
    setPassengerForms(updated);
  };

  const isValidIranianNationalCode = input => {
    if (!/^\d{10}$/.test(input)) return false;
    const check = +input[9];
    const sum = input
      .split('')
      .slice(0, 9)
      .reduce((acc, digit, i) => acc + +digit * (10 - i), 0);
    const remainder = sum % 11;
    return (remainder < 2 && check === remainder) || (remainder >= 2 && check === 11 - remainder);
  };

  return (
    <>
      <section className="border-back-200 mt-[24px] flex h-full w-full flex-col gap-[24px] rounded-[32px] border bg-white p-[32px]">
        <p className="self-right text-txt-900 text-right text-[20px] font-[600]">
          {passengersInfo?.accommodation?.room
            ? passengersInfo?.accommodation?.room.name
            : passengersInfo?.accommodation?.name}
        </p>
        {people.map((item, index) => (
          <Fragment key={index}>
            <div className="flex w-full gap-[24px]">
              <span className="flex-start self-stretch rounded-[4px] bg-[#DFFBFA]">
                <p className="text-brand-primary self-stretch text-right text-[12px]">
                  مشخصات مهمان | {item.type}
                </p>
              </span>
            </div>

            <div className="flex-start border-b-input w-full flex-col gap-[12px] border-b pb-[15px] last:border-0 lg:flex-row lg:border-b-0 lg:pb-0">
              <CustomInput
                placeholder="نام و نام خانوادگی"
                inputClassName="text-[14px] md:text-[16px] placeholder:text-txt-900 w-full placeholder:text-[14px] md:placeholder:text-[16px] lg:placeholder:text-[16px] lg:!text-[16px]"
                value={passengerForms[index].full_name}
                onChange={e => updatePassengerField(index, 'full_name', e.target.value)}
              />

              {/* Must change  # Refactor */}
              <Select
                value={passengerForms[index].gender}
                onValueChange={val => updatePassengerField(index, 'gender', val)}
              >
                <SelectTrigger className="!h-[48px] w-full !text-[16px] text-[#0c0c0c] transition-all duration-100 hover:shadow-sm focus-visible:ring-0 data-[placeholder]:!text-[16px] data-[placeholder]:text-[#0c0c0c]">
                  <button className="text-txt-900 text-[14px] md:text-[16px]">
                    {passengerForms[index].gender === '1'
                      ? 'مرد'
                      : passengerForms[index].gender === '0'
                        ? 'زن'
                        : 'جنسیت'}
                  </button>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1" key="male">
                    مرد
                  </SelectItem>
                  <SelectItem value="0" key="female">
                    زن
                  </SelectItem>
                </SelectContent>
              </Select>

              <CustomInput
                placeholder="کدملی"
                inputClassName="text-[14px] md:text-[16px] placeholder:text-txt-900 w-full placeholder:text-[14px] md:placeholder:text-[16px] lg:placeholder:text-[16px] lg:!text-[16px]"
                value={passengerForms[index].national_code}
                onChange={e => updatePassengerField(index, 'national_code', e.target.value)}
              />

              <PassengerDatepicker
                placeholder="تاریخ تولد"
                withChildren={true}
                className="datepicker-container-full w-full"
                datepickerClassName="h-full"
                date={passengerForms[index].birth_date}
                setDate={date => updatePassengerField(index, 'birth_date', date)}
              />
            </div>
          </Fragment>
        ))}
      </section>
      <ReserveActions
        status="passengers"
        loading={loading}
        onCancel={() => router.back()}
        onConfirm={async () => {
          const today = moment();

          // ✅ اول تک به تک مسافرها رو چک می‌کنیم
          for (let i = 0; i < passengerForms.length; i++) {
            const p = passengerForms[i];

            if (!p.full_name.trim()) {
              toast.error(`نام مسافر شماره ${i + 1} وارد نشده است.`);
              return;
            }

            if (!p.gender) {
              toast.error(`جنسیت مسافر شماره ${i + 1} انتخاب نشده است.`);
              return;
            }

            if (!p.national_code || !isValidIranianNationalCode(p.national_code)) {
              toast.error(`کدملی نامعتبر برای مسافر شماره ${i + 1}`);
              return;
            }

            if (!p.birth_date) {
              toast.error(`تاریخ تولد مسافر شماره ${i + 1} وارد نشده است.`);
              return;
            }

            // ✅ محاسبه سن
            const birthDate = moment(p.birth_date.toDate());
            if (birthDate.isAfter(today)) {
              toast.error(`تاریخ تولد مسافر شماره ${i + 1} نمی‌تواند در آینده باشد.`);
              return;
            }

            const age = today.diff(birthDate, 'years');
            if (people[i].type === 'بزرگسال' && age < 18) {
              toast.error(`سن مسافر شماره ${i + 1} باید حداقل ۱۸ سال باشد.`);
              return;
            }
            if (people[i].type === 'خردسال' && age >= 5) {
              toast.error(`سن مسافر شماره ${i + 1} نباید بیشتر از ۵ سال باشد.`);
              return;
            }
          }

          // ✅ چک کردن کدملی تکراری
          const codes = passengerForms.map(p => p.national_code);
          const duplicates = codes.filter((c, idx) => codes.indexOf(c) !== idx);
          if (duplicates.length > 0) {
            const duplicateCode = duplicates[0];
            const duplicateIndexes = codes
              .map((code, idx) => (code === duplicateCode ? idx + 1 : null))
              .filter(idx => idx !== null);
            toast.error(
              `کدملی ${duplicateCode} برای مسافران شماره ${duplicateIndexes.join(' و ')} تکراری است.`,
            );
            return;
          }

          // ✅ آماده‌سازی دیتا برای ارسال
          const token = await getToken();
          const guests = passengerForms.map(p => ({
            ...p,
            birth_date: p.birth_date?.toDate
              ? moment(p.birth_date.toDate()).format('YYYY/MM/DD')
              : null,
          }));

          setLoading(true);

          if (type === 'accommodation') {
            const { accomRes, accomErr } = await sendPassengersInformations(
              {
                checkin: passengersInfo.input.checkin,
                checkout: passengersInfo.input.checkout,
                accommodation_id: params.id,
                room_id: roomId,
                guests,
              },
              token,
            );

            setLoading(false);

            if (accomRes) {
              toast.success(accomRes.message);
              const newUrl = pathname.replace('/passengers', '/confirm');
              router.push(`${newUrl}?res_code=${accomRes.reservation_id}`);
            } else {
              console.log('ERROR :', accomErr);
              toast.error(accomErr);
            }
          } else if (type === 'tour') {
            const { tourRes, tourErr } = await sendTourPassengerInformations(
              {
                tour_id: params.id,
                guests,
              },
              token,
            );

            setLoading(false);

            if (tourRes) {
              toast.success(tourRes.message);
              const newUrl = pathname.replace('/passengers', '/confirm');
              router.push(`${newUrl}?res_code=${tourRes.reservation_id}`);
            } else {
              toast.error(tourErr);
            }
          }
        }}
      />
    </>
  );
}

export default PassengerForms;
