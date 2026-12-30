'use client';

import Icon from '@/components/ui/icon';
import { CustomInput } from '@/components/ui/input';
import { AddAccommodationSelect, CustomSelect } from '@/components/ui/select';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { ArrowCircleLeftV2, ArrowCircleRightV2, InfoCircleIcon } from '@/icons';
import Image from 'next/image';
import Link from 'next/link';
import { SelectItem } from '@/components/ui/shadcn/select';
import { InfoBox } from '@/components/ui/box';
import { CustomTimePicker } from '../../timepicker';
import { useEffect, useState } from 'react';
import {
  getAccomAreas,
  getAccomPermits,
  getAccomSpaces,
  getAccomTypes,
} from '@/lib/server/actions/general';
import { getToken } from '@/lib/server/actions/cookies';
import { DotsLoading } from '../../loading';
import { PassengerDatepicker } from '../../datepicker';

function AdditionalInformationsForms({
  aboutAccom,
  setAboutAccom,
  selectedAccomType,
  setSelectedAccomType,
  selectedAccomSpace,
  setSelectedAccomSpace,
  selectedAccomZone,
  setSelectedAccomZone,
  accomLicense,
  setAccomLicense,
  licenseNumber,
  setLicenseNumber,
  licenseDate,
  setLicenseDate,
  ownershipType,
  setOwnershipType,
  parkingNumber,
  setParkingNumber,
  enterTime,
  setEnterTime,
  exitTime,
  setExitTime,
  enterPlaceholder,
  exitPlaceholder,
}) {
  const [showLicenseFields, setShowLicenseFields] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [accomTypes, setAccomTypes] = useState([]);
  const [accomSpaces, setAccomSpaces] = useState([]);
  const [accomAreaTypes, setAccomAreaTypes] = useState([]);
  const [accomPermits, setAccomPermits] = useState([]);

  const fetchData = async () => {
    const token = await getToken();
    setIsLoading(true);
    const [
      { accomTypesRes, accomTypesErr },
      { accomSpacesRes, accomSpacesErr },
      { accomAreasRes, accomAreasErr },
      { accomPermitsRes, accomPermitsErr },
    ] = await Promise.all([
      getAccomTypes(token),
      getAccomSpaces(token),
      getAccomAreas(token),
      getAccomPermits(token),
    ]);

    console.log('accomRes :', accomAreasRes);

    if (accomTypesRes) {
      setAccomTypes(accomTypesRes.data);
    }
    if (accomSpacesRes) {
      setAccomSpaces(accomSpacesRes?.data);
    }
    if (accomAreasRes) {
      setAccomAreaTypes(accomAreasRes?.data);
    }
    if (accomPermitsRes) {
      setAccomPermits(accomPermitsRes?.data);
    }

    setIsLoading(false);
    console.log('accomres :', accomTypesRes);
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (accomLicense && accomLicense !== 'no_permit') {
      setShowLicenseFields(true);
    } else {
      setShowLicenseFields(false);
    }
  }, [accomLicense]);

  return (
    <>
      <div className="flex w-full flex-col justify-center gap-[16px]">
        <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
          درباره اقامتگاه <span className="text-error-500 font-extrabold">*</span>
        </p>
        <Textarea
          value={aboutAccom ?? ''}
          onChange={e => setAboutAccom(e.target.value)}
          className="h-[133px] w-full resize-none !text-[16px] text-[#0c0c0c]"
        />
      </div>
      <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
        <CustomSelect
          items={
            isLoading ? (
              <SelectItem value="loading">
                <DotsLoading />
              </SelectItem>
            ) : (
              accomTypes?.map((item, index) => (
                <SelectItem key={index} value={item.key}>
                  {item.label}
                </SelectItem>
              ))
            )
          }
          variant="base"
          title={
            <span>
              نوع اقامتگاه <span className="text-error-500 font-extrabold">*</span>
            </span>
          }
          value={selectedAccomType}
          onValueChange={val => setSelectedAccomType(val)}
        />
        <CustomSelect
          items={
            isLoading ? (
              <SelectItem value="loading">
                <DotsLoading />
              </SelectItem>
            ) : (
              accomSpaces?.map((item, index) => (
                <SelectItem key={index} value={item.key}>
                  {item.label}
                </SelectItem>
              ))
            )
          }
          variant="base"
          title={
            <span>
              فضای اقامتگاه
              <span className="text-error-500 font-extrabold">*</span>
            </span>
          }
          value={selectedAccomSpace}
          onValueChange={val => setSelectedAccomSpace(val)}
        />
      </div>
      <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
        <CustomSelect
          items={
            isLoading ? (
              <SelectItem value="loading">
                <DotsLoading />
              </SelectItem>
            ) : (
              accomAreaTypes?.map((item, index) => (
                <SelectItem key={index} value={String(item.key)}>
                  {item.label}
                </SelectItem>
              ))
            )
          }
          variant="base"
          title={
            <span>
              منطقه اقامتگاه <span className="text-error-500 font-extrabold">*</span>
            </span>
          }
          value={selectedAccomZone}
          onValueChange={val => setSelectedAccomZone(val)}
        />
        <CustomSelect
          items={
            isLoading ? (
              <SelectItem value="loading">
                <DotsLoading />
              </SelectItem>
            ) : (
              accomPermits?.map((item, index) => (
                <SelectItem key={index} value={item.key}>
                  {item.label}
                </SelectItem>
              ))
            )
          }
          variant="base"
          title={
            <span>
              مجوز اقامتگاه <span className="text-error-500 font-extrabold">*</span>
            </span>
          }
          value={accomLicense}
          onValueChange={val => setAccomLicense(val)}
        />
      </div>
      {showLicenseFields && (
        <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
          <div className="grid w-full grid-cols-1 gap-[11px]">
            <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
              شماره مجوز <span className="text-error-500 font-extrabold">*</span>
            </p>
            <CustomInput
              placeholder="شماره مجوز خود را وارد کنید..."
              value={licenseNumber}
              onChange={e => setLicenseNumber(e.target.value)}
              type="number"
            />
          </div>
          <div className="w/full grid grid-cols-1 gap-[11px]">
            <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
              تاریخ اعتبار مجوز <span className="text-error-500 font-extrabold">*</span>
            </p>
            <PassengerDatepicker
              placeholder="تاریخ اعتبار مجوز خود را وارد کنید..."
              datepickerClassName="md:text-[14px]"
              className="datepicker-full"
              date={licenseDate}
              setDate={setLicenseDate}
            />
          </div>
        </div>
      )}

      <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
        <CustomSelect
          items={[
            { label: 'مالک', value: 'owner' },
            { label: 'مستاجر', value: 'tenant' },
            { label: 'نماینده یا وکیل مالک', value: 'representative' },
          ].map((item, index) => (
            <SelectItem key={index} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
          variant="base"
          title={
            <span>
              نوع مالکیت
              <span className="text-error-500 font-extrabold">*</span>
            </span>
          }
          value={ownershipType}
          onValueChange={val => setOwnershipType(val)}
        />
        <div className="grid w-full grid-cols-1 gap-[11px]">
          <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
            تعداد پارکینگ <span className="text-error-500 font-extrabold">*</span>
          </p>
          <CustomInput
            placeholder="تعداد پارکینگ را وارد کنید..."
            value={parkingNumber}
            onChange={e => setParkingNumber(e.target.value)}
            type="number"
          />
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2">
        <div className="grid w-full grid-cols-1 gap-[11px]">
          <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
            ساعت ورود
            <span className="text-error-500 font-extrabold">*</span>
          </p>
          <CustomTimePicker
            placeholder={
              enterPlaceholder ? `ساعت ${enterPlaceholder}` : 'ساعت ورود را وارد کنید...'
            }
            time={enterTime}
            setTime={setEnterTime}
            hideSeconds
          />
        </div>
        <div className="grid w-full grid-cols-1 gap-[11px]">
          <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
            ساعت خروج
            <span className="text-error-500 font-extrabold">*</span>
          </p>
          <CustomTimePicker
            placeholder={exitPlaceholder ? `ساعت ${exitPlaceholder}` : 'ساعت خروج را وارد کنید...'}
            time={exitTime}
            setTime={setExitTime}
            hideSeconds
          />
        </div>
      </div>
    </>
  );
}

export default AdditionalInformationsForms;
