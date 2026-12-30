'use client';

import { InfoBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { CounterInput, CustomInput } from '@/components/ui/input';
import { CustomSelect } from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';
import { ArrowCircleLeftV2, ArrowCircleRightV2, PlusCircleIcon, TrashIcon } from '@/icons';
import Link from 'next/link';
import { Textarea } from '../../shadcn/textarea';
import { DottedDropzone } from '../../dropzone';
import { Checkbox } from '../../shadcn/checkbox';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../shadcn/accordion';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getFacilities } from '@/lib/server/actions/general';
import { getToken } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';
import { DotsLoading } from '../../loading';

function RoomsForms({ rooms, setRooms }) {
  const [facilities, setFacilities] = useState([]);
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false);

  const seasons = [
    {
      key: 'spring',
      image: '/assets/img/background/spring.png',
      title: 'بهار',
    },
    {
      key: 'summer',
      image: '/assets/img/background/summer.png',
      title: 'تابستان',
    },
    {
      key: 'autumn',
      image: '/assets/img/background/autumn.png',
      title: 'پاییز',
    },
    {
      key: 'winter',
      image: '/assets/img/background/winter.png',
      title: 'زمستان',
    },
  ];

  const careItems = [
    { id: 'change_pillowcase', label: 'تعویض روبالشتی و روتختی برای میهمان جدید' },
    { id: 'change_sheets', label: 'تعویض ملحفه برای هر میهمان جدید' },
    { id: 'toilet_paper', label: 'شارژ کاغذ توالت' },
    { id: 'dish_soap', label: 'مایع ظرفشویی' },
    { id: 'hand_soap', label: 'شارژ مایع دستشویی یا صابون' },
    { id: 'disinfectant', label: 'مواد ضدعفونی کننده' },
  ];

  const essentialItems = [
    { id: 'fire_extinguisher', label: 'کپسول آتش نشانی' },
    { id: 'gas_valve', label: 'شیر گاز' },
    { id: 'emergency_exit', label: 'خروجی های اضطراری' },
    { id: 'fire_alarm', label: 'سیستم اعلام حریق' },
    { id: 'first_aid', label: 'کیت کمک های اولیه' },
    { id: 'pool_life_ring', label: 'حلقه نجات استخر' },
    { id: 'safety_guide', label: 'راهنمای ایمنی' },
    { id: 'emergency_contacts', label: 'شماره تماس های ضروری' },
  ];

  // Fetch facilities from API
  const fetchFacilities = async () => {
    setIsLoadingFacilities(true);
    const token = await getToken();
    const { facilitiesRes, facilitiesErr } = await getFacilities(token);
    if (facilitiesRes) {
      setFacilities(facilitiesRes.data);
    } else if (facilitiesErr) {
      toast.error(facilitiesErr?.message || 'خطا در بارگذاری امکانات');
    }
    setIsLoadingFacilities(false);
  };

  useEffect(() => {
    fetchFacilities();
  }, []);

  // Log rooms state whenever it changes
  useEffect(() => {
    console.log('=== ROOMS STATE UPDATED ===');
    rooms.forEach((room, index) => {
      console.log(`Room ${index + 1} (${room.name || 'Unnamed'}):`, {
        id: room.id,
        name: room.name,
        extra_person_rate: room.extra_person_rate,
        min_capacity: room.min_capacity,
        max_capacity: room.max_capacity,
        seasonal_prices: room.seasonal_prices,
        images: room.images,
        imagesCount: room.images?.length || 0,
      });
    });
    console.log('Full rooms state:', rooms);
  }, [rooms]);

  const handleAddRoom = () => {
    const newRoom = {
      id: Date.now(),
      name: '',
      min_capacity: 1,
      max_capacity: 1,
      similar_count: 1,
      extra_person_rate: '',
      description: '',
      images: [],
      facilities: [],
      other_facilities: '',
      hygiene_items: [],
      other_hygiene_items: '',
      emergency_items: [],
      other_emergency_items: '',
      seasonal_prices: {
        spring: { weekday: '', weekend: '', peak: '' },
        summer: { weekday: '', weekend: '', peak: '' },
        autumn: { weekday: '', weekend: '', peak: '' },
        winter: { weekday: '', weekend: '', peak: '' },
      },
    };
    setRooms(prevRooms => [...prevRooms, newRoom]);
  };

  const handleRemoveRoom = roomId => {
    setRooms(prevRooms => {
      if (prevRooms.length > 1) {
        return prevRooms.filter(room => room.id !== roomId);
      }
      return prevRooms;
    });
  };

  const handleRoomChange = (roomId, field, value) => {
    console.log(`handleRoomChange called: roomId=${roomId}, field=${field}, value=${value}`);
    setRooms(prevRooms =>
      prevRooms.map(room => (room.id === roomId ? { ...room, [field]: value } : room)),
    );
  };

  const handleSeasonalPriceChange = (roomId, season, priceType, value) => {
    console.log('===== handleSeasonalPriceChange Debug =====');
    console.log('Room ID:', roomId);
    console.log('Season:', season);
    console.log('Price Type:', priceType);
    console.log('Value (raw):', value);

    setRooms(prevRooms => {
      const newRooms = prevRooms.map(room => {
        if (room.id === roomId) {
          console.log('Found matching room:', room.name);
          console.log('BEFORE Update - Full room:', room);
          console.log('BEFORE Update - extra_person_rate:', room.extra_person_rate);

          // Ensure seasonal_prices structure exists
          const currentSeasonalPrices = room.seasonal_prices || {
            spring: { weekday: '', weekend: '', peak: '' },
            summer: { weekday: '', weekend: '', peak: '' },
            autumn: { weekday: '', weekend: '', peak: '' },
            winter: { weekday: '', weekend: '', peak: '' },
          };

          console.log('Current full seasonal_prices:', currentSeasonalPrices);
          console.log('Current season prices:', currentSeasonalPrices[season]);
          console.log('Old value:', currentSeasonalPrices[season]?.[priceType]);
          console.log('New value:', value);

          const updatedRoom = {
            ...room,
            seasonal_prices: {
              ...currentSeasonalPrices,
              [season]: {
                ...currentSeasonalPrices[season],
                [priceType]: value,
              },
            },
          };

          console.log('AFTER Update - Updated room:', updatedRoom);
          console.log('AFTER Update - extra_person_rate:', updatedRoom.extra_person_rate);
          console.log('AFTER Update - seasonal_prices:', updatedRoom.seasonal_prices);
          return updatedRoom;
        }
        return room;
      });

      console.log('NEW ROOMS ARRAY BEING SET:', newRooms);
      newRooms.forEach((r, i) => {
        console.log(`  Room ${i}: extra_person_rate = ${r.extra_person_rate}`);
      });

      return newRooms;
    });

    console.log('===========================================');
  };

  const handleFacilityToggle = (roomId, facilityId) => {
    setRooms(prevRooms =>
      prevRooms.map(room => {
        if (room.id === roomId) {
          const facilities = room.facilities || [];
          const newFacilities = facilities.includes(facilityId)
            ? facilities.filter(id => id !== facilityId)
            : [...facilities, facilityId];
          return { ...room, facilities: newFacilities };
        }
        return room;
      }),
    );
  };

  const handleHygieneItemToggle = (roomId, itemId) => {
    setRooms(prevRooms =>
      prevRooms.map(room => {
        if (room.id === roomId) {
          const items = room.hygiene_items || [];
          const newItems = items.includes(itemId)
            ? items.filter(id => id !== itemId)
            : [...items, itemId];
          return { ...room, hygiene_items: newItems };
        }
        return room;
      }),
    );
  };

  const handleEmergencyItemToggle = (roomId, itemId) => {
    setRooms(prevRooms =>
      prevRooms.map(room => {
        if (room.id === roomId) {
          const items = room.emergency_items || [];
          const newItems = items.includes(itemId)
            ? items.filter(id => id !== itemId)
            : [...items, itemId];
          return { ...room, emergency_items: newItems };
        }
        return room;
      }),
    );
  };

  const handleImageChange = (roomId, updaterOrFiles) => {
    console.log('=== handleImageChange called ===');
    console.log('Room ID:', roomId);
    console.log('updaterOrFiles type:', typeof updaterOrFiles);
    console.log('updaterOrFiles value:', updaterOrFiles);

    setRooms(prevRooms =>
      prevRooms.map(room => {
        if (room.id === roomId) {
          console.log(`Processing room ${room.name} (ID: ${room.id})`);
          console.log('Current images:', room.images);

          // If updaterOrFiles is a function (from DottedDropzone), call it with current images
          const newImages =
            typeof updaterOrFiles === 'function'
              ? updaterOrFiles(room.images || [])
              : updaterOrFiles;

          console.log('New images after update:', newImages);
          console.log('New images length:', newImages?.length);

          return { ...room, images: newImages };
        }
        return room;
      }),
    );
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <p className="text-right text-[20px] font-[700] text-[#0c0c0c]">اتاق‌ها</p>
        <button
          type="button"
          onClick={handleAddRoom}
          className="bg-brand-primary hover:bg-brand-primary/80 flex items-center gap-[8px] rounded-[8px] px-[16px] py-[8px] text-[14px] text-white transition-all"
        >
          <Icon name={PlusCircleIcon} className="icon-30 icon-white" />
          افزودن اتاق
        </button>
      </div>

      <Accordion type="single" collapsible className="grid w-full grid-cols-1 gap-[24px]">
        {rooms.map((room, roomIndex) => (
          <AccordionItem
            value={`room-${room.id}`}
            key={room.id}
            className="rounded-[12px] border border-[#E0E6F2] bg-[#fafafa] p-[16px]"
          >
            <AccordionTrigger className="hover:no-underline">
              <div className="flex w-full items-center justify-between pr-2">
                <p className="text-[16px] font-[600] text-[#0c0c0c]">
                  {room.name || `اتاق ${roomIndex + 1}`}
                </p>
                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      handleRemoveRoom(room.id);
                    }}
                    className="flex items-center gap-[4px] text-[14px] text-red-600 transition-all hover:text-red-800"
                  >
                    <Icon name={TrashIcon} className="h-[18px] w-[18px]" />
                    حذف
                  </button>
                )}
              </div>
            </AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
              {/* Basic Room Info */}
              <div className="grid grid-cols-2 gap-[24px]">
                <div className="grid w-full grid-cols-1 gap-[11px]">
                  <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
                    نام اتاق یا سوییت <span className="text-error-500 font-extrabold">*</span>
                  </p>
                  <CustomInput
                    placeholder="نام اتاق یا سوییت را وارد کنید..."
                    value={room.name}
                    onChange={e => handleRoomChange(room.id, 'name', e.target.value)}
                  />
                </div>
                <CounterInput
                  title="حداقل ظرفیت"
                  value={room.min_capacity}
                  min={1}
                  onChange={value => handleRoomChange(room.id, 'min_capacity', value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-[24px]">
                <CounterInput
                  title="حداکثر ظرفیت"
                  value={room.max_capacity}
                  min={room.min_capacity}
                  max={20}
                  onChange={value => handleRoomChange(room.id, 'max_capacity', value)}
                  required
                />
                <CounterInput
                  title="تعداد اتاق های مشابه"
                  value={room.similar_count}
                  min={1}
                  onChange={value => handleRoomChange(room.id, 'similar_count', value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-[11px] md:w-1/2">
                <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
                  نرخ نفر اضافه <span className="text-error-500 font-extrabold">*</span>
                </p>
                <CustomInput
                  inputClassName="pl-10"
                  variant="with-text"
                  type="number"
                  text="تومان"
                  textClassName="text-[#0C0C0C] text-[16px]"
                  value={room.extra_person_rate}
                  onChange={e => handleRoomChange(room.id, 'extra_person_rate', e.target.value)}
                />
              </div>

              {/* Description */}
              <div className="grid grid-cols-1 gap-[20px]">
                <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
                  توضیحات کلی درباره اتاق
                </p>
                <Textarea
                  className="h-[100px] w-full resize-none !text-[16px] text-[#0c0c0c]"
                  value={room.description}
                  onChange={e => handleRoomChange(room.id, 'description', e.target.value)}
                />
              </div>

              {/* Room Images */}
              <div className="grid grid-cols-1 gap-[20px]">
                <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
                  عکس های اتاق
                </p>
                <div className="grid w-full grid-cols-2 items-center justify-center gap-[40px] lg:grid-cols-3">
                  {Array.from({ length: 3 }).map((item, index) => (
                    <DottedDropzone
                      key={index}
                      index={index}
                      files={room.images || []}
                      setFiles={files => handleImageChange(room.id, files)}
                      className={`h-[119px] ${index === 0 ? 'col-span-2 lg:col-span-1' : ''}`}
                    />
                  ))}
                </div>
              </div>

              {/* Room Facilities */}
              <div className="grid grid-cols-1 gap-[13px]">
                <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
                  انتخاب امکانات اتاق
                </p>
                {isLoadingFacilities ? (
                  <div className="flex-center p-8">
                    <DotsLoading />
                  </div>
                ) : (
                  <>
                    {facilities.map((group, groupIndex) => (
                      <div key={groupIndex} className="grid grid-cols-1 gap-[10px]">
                        <p className="text-brand-primary text-[16px] font-[600]">
                          {group.group_name}
                        </p>
                        <div className="border-back-900 flex-start w-full flex-wrap items-start justify-start gap-x-[16px] gap-y-[24px] rounded-[8px] border bg-white px-[10px] py-[13px] lg:px-[17px]">
                          {group.facilities.map((facility, facilityIndex) => (
                            <div
                              key={facilityIndex}
                              className="flex-start w-auto gap-[4px] text-nowrap"
                            >
                              <Checkbox
                                className="data-[state=checked]:bg-[#4E46B4]"
                                checked={room.facilities?.includes(facility.id)}
                                onCheckedChange={() => handleFacilityToggle(room.id, facility.id)}
                              />
                              <p className="text-[14px] font-[600] text-[#0c0c0c]">
                                {facility.name}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* Seasonal Prices */}
              <div className="grid grid-cols-1 gap-[13px]">
                <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
                  قیمت های فصلی <span className="text-error-500 font-extrabold">*</span>
                </p>
                <Accordion type="single" collapsible className="grid w-full grid-cols-1 gap-[24px]">
                  {seasons.map((season, index) => (
                    <AccordionItem
                      value={`${season.key}-${room.id}`}
                      key={index}
                      className="border-0"
                    >
                      <AccordionTrigger
                        className="bg-brand-primary flex h-[64px] items-center justify-between rounded-[8px] p-[4px_16px]"
                        iconClassName="text-white w-[24px] h-[24px]"
                      >
                        <div className="flex-start gap-[12px]">
                          <div className="flex-center masked-icon h-[60px] w-[60px]">
                            <Image
                              src={season.image}
                              alt={`${season.title} background`}
                              height={60}
                              width={60}
                              className="h-full w-full"
                            />
                          </div>
                          <p className="text-[16px] font-[600] text-white">فصل {season.title}</p>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="mt-[32px] grid grid-cols-1 items-center justify-center gap-x-[26px] gap-y-[24px] lg:grid-cols-2">
                        <div className="grid grid-cols-1 items-end justify-center gap-[10px]">
                          <p className="text-[18px] font-[600] text-[#0c0c0c]">
                            وسط هفته <span className="text-error-500 font-extrabold">*</span>
                          </p>
                          <CustomInput
                            inputClassName="pl-10"
                            variant="with-text"
                            type="number"
                            text="تومان"
                            textClassName="text-[#0C0C0C] text-[16px]"
                            value={room.seasonal_prices?.[season.key]?.weekday || ''}
                            onChange={e =>
                              handleSeasonalPriceChange(
                                room.id,
                                season.key,
                                'weekday',
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 items-end justify-center gap-[10px]">
                          <p className="text-[18px] font-[600] text-[#0c0c0c]">
                            آخر هفته و تعطیلات عادی{' '}
                            <span className="text-error-500 font-extrabold">*</span>
                          </p>
                          <CustomInput
                            inputClassName="pl-10"
                            variant="with-text"
                            type="number"
                            text="تومان"
                            textClassName="text-[#0C0C0C] text-[16px]"
                            value={room.seasonal_prices?.[season.key]?.weekend || ''}
                            onChange={e =>
                              handleSeasonalPriceChange(
                                room.id,
                                season.key,
                                'weekend',
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div className="grid grid-cols-1 items-end justify-center gap-[10px]">
                          <p className="text-[18px] font-[600] text-[#0c0c0c]">
                            ایام پیک <span className="text-error-500 font-extrabold">*</span>
                          </p>
                          <CustomInput
                            inputClassName="pl-10"
                            variant="with-text"
                            type="number"
                            text="تومان"
                            textClassName="text-[#0C0C0C] text-[16px]"
                            value={room.seasonal_prices?.[season.key]?.peak || ''}
                            onChange={e =>
                              handleSeasonalPriceChange(room.id, season.key, 'peak', e.target.value)
                            }
                          />
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
}

export default RoomsForms;
