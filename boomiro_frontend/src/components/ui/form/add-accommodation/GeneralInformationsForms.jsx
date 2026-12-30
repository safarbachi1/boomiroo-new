'use client';

import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import Icon from '@/components/ui/icon';
import dynamic from 'next/dynamic';

// Dynamic import برای SelectMap
const SelectMap = dynamic(() => import('@/components/ui/map').then(mod => mod.SelectMap), {
  ssr: false,
});

import Navbar from '@/components/ui/navbar';
import { Input } from '@/components/ui/shadcn/input';
import {
  ArrowCircleLeft,
  ArrowCircleLeftV2,
  BookIcon,
  BuildingIcon,
  BuildingsIcon,
  CardIcon,
  CardIconV3,
  CardIconV4,
  ClipboardIcon,
  DocumentIcon,
  DocumentIconV2,
  DocumentIconV3,
  GalleryIcon,
  GalleryPlusIcon,
  GpsIcon,
  InfoCircleIcon,
  PictureIcon,
  SettingIcon,
  TextDocumentIcon,
  WarningIcon,
} from '@/icons';
import Image from 'next/image';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/shadcn/select';
import Link from 'next/link';
import { AddAccommodationSelect, CustomSelect } from '@/components/ui/select';
import { InfoBox } from '@/components/ui/box';
import { getAllCities, getAllProvinces, getAllVillages } from '@/lib/server/actions/general';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { DotsLoading } from '../../loading';
import { getToken } from '@/lib/server/actions/cookies';
import { CustomInput } from '../../input';

function GeneralInformationsForms({
  selectedCity,
  setSelectedCity,
  selectedProvince,
  accommodationName,
  address,
  direction,
  setSelectedProvince,
  selectedVillage,
  setSelectedVillage,
  setAccommodationName,
  setAddress,
  setDirection,
}) {
  // DATA FOR SELECT ITEMS
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [villages, setVilages] = useState([]);

  // LOADING STATES
  const [provincesLoading, setProvincesLoading] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [villagesLoading, setVillagesLoading] = useState(false);

  const fetchProvinces = async () => {
    setProvincesLoading(true);
    const { provinceRes, provinceErr } = await getAllProvinces();
    if (provinceRes) {
      setProvinces(provinceRes);
      console.log('provinces :', provinceRes);
    }
    if (provinceErr) {
      toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
    }

    setProvincesLoading(false);
  };

  const fetchCities = async id => {
    setCitiesLoading(true);
    const { citiesRes, citiesErr } = await getAllCities(id);
    if (citiesRes) {
      setCities(citiesRes);
    } else if (citiesErr) {
      toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
    }
    setCitiesLoading(false);
  };
  const fetchVillages = async id => {
    setVillagesLoading(true);
    const token = await getToken();

    const { villagesRes, villagesErr } = await getAllVillages(token, id);
    if (villagesRes) {
      setVilages(villagesRes.data);
      console.log('vilages Res :', villagesRes);
    } else if (villagesErr) {
      toast.error(
        typeof villagesErr.message === 'string'
          ? villagesErr.message
          : JSON.stringify(villagesErr.message),
      );
    }
    setVillagesLoading(false);
  };

  const handleChangeData = (str, setSelectState) => {
    const province = JSON.parse(str);

    // now you can store different parts
    setSelectState(str); // ✅ کل object به صورت string
    setDirection([province.latitude, province.longitude]);
  };

  useEffect(() => {
    fetchProvinces();
  }, []);

  useEffect(() => {
    if (selectedProvince) {
      const parsedData = JSON.parse(selectedProvince);
      fetchCities(parsedData?.id);
    }
    if (selectedCity) {
      const parsedData = JSON.parse(selectedCity);
      fetchVillages(parsedData?.id);
    }
  }, [selectedProvince, selectedCity]);

  return (
    <>
      <div className="grid w-full grid-cols-1 lg:grid-cols-2">
        <div className="grid w-full grid-cols-1 gap-[11px]">
          <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
            نام اقامتگاه <span className="text-error-500 font-extrabold">*</span>
          </p>
          <CustomInput
            placeholder="نام اقامتگاه خود را وارد کنید..."
            value={accommodationName}
            onChange={e => setAccommodationName(e.target.value)}
          />
        </div>
      </div>
      <div className="grid w-full grid-cols-1 gap-[24px] md:grid-cols-2 lg:grid-cols-3">
        <CustomSelect
          variant="base"
          title={
            <span>
              انتخاب استان <span className="text-error-500 font-extrabold">*</span>
            </span>
          }
          placeholder="انتخاب استان"
          value={selectedProvince}
          onValueChange={e => handleChangeData(e, setSelectedProvince)}
          items={
            provincesLoading ? (
              <SelectItem value="loading">
                <DotsLoading />
              </SelectItem>
            ) : (
              provinces.map((item, index) => (
                <SelectItem key={index} value={JSON.stringify(item)}>
                  {item.name}
                </SelectItem>
              ))
            )
          }
        />
        <CustomSelect
          variant="base"
          title={
            <span>
              انتخاب شهر <span className="text-error-500 font-extrabold">*</span>
            </span>
          }
          placeholder="انتخاب شهر"
          disabled={!selectedProvince}
          value={selectedCity}
          onValueChange={e => handleChangeData(e, setSelectedCity)}
          items={
            citiesLoading ? (
              <SelectItem value="loading">
                <DotsLoading />
              </SelectItem>
            ) : (
              cities.map((item, index) => (
                <SelectItem key={index} value={JSON.stringify(item)}>
                  {item.name}
                </SelectItem>
              ))
            )
          }
        />
        <CustomSelect
          variant="base"
          title="انتخاب روستا"
          disabled={!selectedCity}
          value={selectedVillage}
          onValueChange={e => handleChangeData(e, setSelectedVillage)}
          placeholder="انتخاب روستا"
          items={
            villagesLoading ? (
              <SelectItem value="loading">
                <DotsLoading />
              </SelectItem>
            ) : villages?.length ? (
              villages.map((item, index) => (
                <SelectItem key={index} value={JSON.stringify(item)}>
                  {item.name}
                </SelectItem>
              ))
            ) : (
              <SelectItem value="not-found">موردی یافت نشد!</SelectItem>
            )
          }
        />
      </div>
      <div className="grid w-full grid-cols-1 gap-[11px]">
        <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
          موقعیت مکانی <span className="text-error-500 font-extrabold">*</span>
        </p>
        <div className="flex-start h-[48px] w-full rounded-[8px] border border-[#D7D7D7] bg-white px-[20px] py-[8px] transition-all duration-100 hover:shadow-sm">
          <div className="flex-start w-auto gap-[8px] pl-[5px] whitespace-nowrap">
            <Icon name={GpsIcon} />
            <p className="truncate text-[16px] text-[#111928]">آدرس: </p>
          </div>
          <Input
            className="border-0 pr-0 shadow-none placeholder:text-[#0c0c0c] focus-visible:border-0 focus-visible:ring-0"
            value={address}
            onChange={e => setAddress(e.target.value)}
          />
        </div>
      </div>
      <SelectMap coords={direction} />
    </>
  );
}

export default GeneralInformationsForms;
