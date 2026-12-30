'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
// Shadcn imports
import { Slider } from '@/components/ui/shadcn/slider';
import { Checkbox } from '@/components/ui/shadcn/checkbox';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/shadcn/tooltip';

// Ui Component imports
import { CustomDrawer } from '@/components/ui/drawer';
import { CounterPopover, CustomPopover, RangePopover } from '@/components/ui/popover';
import { CustomDatepicker } from '@/components/ui/datepicker';

// Icon component import
import Icon from '@/components/ui/icon';
//  Icons import
import { SearchIcon, TrashIcon } from '@/icons';
import { usePublicStore } from '@/app/store/publicStore';
import { convertToGregorian } from '@/lib/client/convertors';
import {
  updateMinMaxPriceInUrl,
  updateUrlParamsArrayValue,
  updateUrlParamsOnlyValue,
  updateUrlParamsSingleValue,
  updateUrlParamswithIndexValues,
} from '@/lib/client/updateParams';
import moment from 'jalali-moment';

const isFilterActive = selectedValues => {
  return selectedValues && selectedValues.length > 0;
};

function AccommodationsLandingFilters({ count, filtersData }) {
  const searchParams = useSearchParams();
  const minFromUrl = Number(searchParams.get('min_price'));
  const maxFromUrl = Number(searchParams.get('max_price'));
  const membersFromUrl = searchParams.get('min_capacity') === 'all' ? 'all' : Number(searchParams.get('min_capacity'));
  const checkinFromUrl = searchParams.get('check_in');
  const checkoutFromUrl = searchParams.get('check_out');
  const checkinPersianFormat = checkinFromUrl
    ? moment(checkinFromUrl, 'YYYY/MM/DD')
        .locale('fa')
        .format('jYYYY/jMM/jDD')
        .toString()
        .replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])
    : undefined;
  const checkoutPersianFormat = checkoutFromUrl
    ? moment(checkoutFromUrl, 'YYYY/MM/DD')
        .locale('fa')
        .format('jYYYY/jMM/jDD')
        .toString()
        .replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])
    : undefined;
  const initialDate =
    checkinPersianFormat && checkoutPersianFormat
      ? [checkinPersianFormat, checkoutPersianFormat]
      : [];
  const initialMin = minFromUrl || filtersData?.price_range?.min;
  const initialMax = maxFromUrl || filtersData?.price_range?.max;
  const initialMembers = membersFromUrl === 'all' ? 0 : (membersFromUrl || 0);
  const [range, setRange] = useState([initialMin, initialMax]);
  const [isDragging, setIsDragging] = useState(false);
  const [open, setOpen] = useState(false);
  const setNumData = usePublicStore(state => state.setNumData);
  const [spaceType, setSpaceType] = useState([]);
  const [minMaxPrice, setMinMaxPrice] = useState({
    min: minFromUrl ?? 0,
    max: maxFromUrl || 0,
  });
  const [rooms, setRooms] = useState(0);
  const [types, setTypes] = useState([]);
  const [zones, setZones] = useState([]);
  const [adultsCount, setAdultsCount] = useState(initialMembers);
  const [date, setDate] = useState(initialDate);

  // Checked States :
  const handleApplyFilters = () => {
    if (minMaxPrice?.min || minMaxPrice?.max) {
      updateMinMaxPriceInUrl(range[0], range[1]);
    }
    if (spaceType?.length) {
      spaceType.map(i => updateUrlParamswithIndexValues(i, true));
    }
    if (rooms) {
      updateUrlParamsSingleValue('rooms', rooms, true);
    }
    if (types?.length) {
      types.map(i => updateUrlParamsOnlyValue(i, true));
    }
    if (zones?.length) {
      zones.map(i => updateUrlParamsArrayValue('zone_type', i, true));
    }
    setOpen(false);
  };
  const clearAllUrlParams = () => {
    const pathname = window.location.pathname;
    window.history.pushState({}, '', pathname);
    setOpen(false);
  };

  useEffect(() => {
    setNumData(count);
  }, [count]);

  const formatNumber = num => Number(num).toLocaleString('fa-IR');
  // CHECK FUNCTIONS

  // ROOMS
  const selectedSpaceTypes = Array.from(searchParams.entries())
    .filter(([key]) => key.startsWith('class['))
    .map(([, val]) => val);
  const selectedRoom = Number(searchParams.get('rooms'));

  // ZONES
  const key = 'zone_type';

  const currentZoneTypes = (() => {
    try {
      return JSON.parse(searchParams.get(key) || '[]');
    } catch {
      return [];
    }
  })();

  // CHECK KEYS
  const hasSelectedRoom = !!selectedRoom;
  const hasSelectedSpaceType = selectedSpaceTypes.length > 0;
  const hasSelectedType = filtersData?.types?.some(option => searchParams.has(option.key));
  const hasSelectedZoneType = currentZoneTypes.length > 0;

  return (
    <div className="flex w-full flex-col items-start justify-start bg-gray-100">
      <section className="flex-start w-full px-[5px] sm:px-[20px]">
        <div className="flex w-[60%] items-center justify-start gap-[4px] py-[5px]">
          <CustomDatepicker
            placeholder="تاریخ سفر"
            date={date}
            setDate={setDate}
            updateParams={() => {
              if (date?.length) {
                const start = date[0];
                const end = date[1];
                const checkIn = convertToGregorian(
                  Number(start.year),
                  Number(start.month),
                  Number(start.day),
                );
                const checkout = convertToGregorian(
                  Number(end.year),
                  Number(end.month),
                  Number(end.day),
                );
                updateUrlParamsSingleValue('check_in', checkIn, true);
                updateUrlParamsSingleValue('check_out', checkout, true);
              }
            }}
          />
          <CounterPopover
            placeholder={membersFromUrl === 'all' ? 'بیش از 4 نفر' : 'تعداد نفرات'}
            adultsCount={adultsCount}
            setAdultsCount={setAdultsCount}
            adultsTitle="تعداد نفرات"
            isAllSelected={membersFromUrl === 'all'}
            onApplyCounts={() => {
              if (adultsCount > 1) {
                updateUrlParamsSingleValue('min_capacity', Number(adultsCount), true);
              }
            }}
            onDeleteCounts={() => {
              const currentParams = new URLSearchParams(window.location.search);
              currentParams.delete('min_capacity');
              const newUrl = `${window.location.pathname}?${currentParams.toString()}`;
              window.history.pushState({}, '', newUrl);
            }}
          />

          <RangePopover
            triggerClassName="hidden lg:block h-[36px]"
            placeholder="قیمت"
            from={filtersData?.price_range?.min}
            to={filtersData?.price_range?.max}
            onPriceChange={updateMinMaxPriceInUrl}
          />
          <CustomDrawer
            placeholder="سایر فیلترها"
            triggerClassName="lg:hidden"
            titleClassName="hidden"
            title="سایر فیلترها"
            open={open}
            setOpen={setOpen}
          >
            <div className="flex flex-col items-center justify-center gap-[15px] px-[20px]">
              <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
                <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
                <h2 className="w-full text-right text-[16px] font-bold">قیمت</h2>
                <div className="flex-center relative mt-[10px] w-full flex-col gap-[7px]">
                  <Tooltip open={isDragging}>
                    <TooltipTrigger asChild>
                      <div className="w-full">
                        <Slider
                          value={range}
                          min={filtersData?.price_range?.min}
                          max={filtersData?.price_range?.max}
                          onValueChange={val => setRange(val)}
                          onPointerDown={() => setIsDragging(true)}
                          onPointerUp={() => {
                            setIsDragging(false);
                            setMinMaxPrice({ min: range[0], max: range[1] });
                          }}
                          className="w-full"
                        />
                      </div>
                    </TooltipTrigger>

                    <TooltipContent side="top" align="center" className="flex gap-4 px-3">
                      <span>{formatNumber(range[0])}</span>
                      <span>{formatNumber(range[1])}</span>
                    </TooltipContent>
                  </Tooltip>

                  <div className="flex-between mt-4 w-full px-2">
                    <p className="text-txt-900 text-right text-[12px] whitespace-nowrap">
                      از {formatNumber(filtersData?.price_range?.min)}
                    </p>
                    <p className="text-txt-900 text-right text-[12px] whitespace-nowrap">
                      تا {formatNumber(filtersData?.price_range?.max)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
                <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
                <h2 className="w-full text-right text-[16px] font-bold">نوع اجاره</h2>
                <div className="grid h-full w-full grid-cols-2 justify-items-center gap-[10px] self-center">
                  {filtersData?.space_types?.length ? (
                    filtersData?.space_types.map((option, index) => {
                      const value = option.key;
                      const isChecked = selectedSpaceTypes.includes(value);

                      return (
                        <div
                          key={index}
                          className="flex w-full items-start justify-center rounded-[8px] border border-dotted border-[#cdcdcd] bg-white p-[8px_4px_8px_0px] whitespace-nowrap shadow-[rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0.1)_0px_1px_3px_0px,_rgba(0,0,0,0.06)_0px_1px_2px_0px]"
                          style={{
                            borderWidth: '2px',
                            borderStyle: 'dotted',
                            borderSpacing: '10px',
                          }}
                        >
                          <div className="flex w-[90%] items-start justify-between space-x-2">
                            <label
                              htmlFor={value}
                              className="text-txt-900 w-full text-right text-[12px]"
                            >
                              {option.label}
                            </label>
                            <Checkbox
                              id={value}
                              checked={isChecked}
                              onCheckedChange={checked =>
                                setSpaceType(prevState =>
                                  prevState?.includes(value)
                                    ? prevState.filter(i => i !== value)
                                    : [...prevState, value],
                                )
                              }
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex-center text-txt-900 text-right text-[12px]">
                      موردی یافت نشد!
                    </div>
                  )}
                </div>
              </div>
              <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
                <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
                <h2 className="w-full text-right text-[16px] font-bold">تعداد اتاق</h2>
                <div className="grid h-full w-full grid-cols-2 gap-[10px]">
                  {[
                    { label: '1 اتاق', key: '1' },
                    { label: '2 اتاق', key: '2' },
                    { label: '3 اتاق', key: '3' },
                    { label: '4 اتاق', key: '4' },
                    { label: 'بیش از 4 اتاق', key: '5' },
                  ].map((option, index) => {
                    const value = option.key;
                    const isChecked = selectedRoom === Number(value);

                    return (
                      <div
                        key={index}
                        className="flex w-full items-start justify-center rounded-[8px] border border-dotted border-[#cdcdcd] bg-white p-[8px_4px_8px_0px] whitespace-nowrap shadow-[rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0.1)_0px_1px_3px_0px,_rgba(0,0,0,0.06)_0px_1px_2px_0px]"
                        style={{
                          borderWidth: '2px',
                          borderStyle: 'dotted',
                          borderSpacing: '10px',
                        }}
                      >
                        <div className="flex w-[90%] items-center justify-between space-x-2">
                          <label
                            htmlFor={option.label}
                            className="text-txt-900 cursor-pointer text-right text-[12px] font-normal"
                          >
                            {option.label}
                          </label>
                          <Checkbox
                            id={option.label}
                            checked={isChecked}
                            onCheckedChange={checked =>
                              setRooms(prevState => (prevState === value ? null : value))
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
                <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
                <h2 className="w-full text-right text-[16px] font-bold">نوع اقامتگاه</h2>
                <div className="grid h-full w-full grid-cols-2 justify-items-center gap-[10px]">
                  {filtersData?.types?.length ? (
                    filtersData.types.map((option, index) => {
                      const value = option.key;
                      const isChecked = searchParams.has(value);

                      return (
                        <div
                          key={index}
                          className="flex w-full items-start justify-center rounded-[8px] border border-dotted border-[#cdcdcd] bg-white p-[8px_4px_8px_0px] whitespace-nowrap shadow-[rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0.1)_0px_1px_3px_0px,_rgba(0,0,0,0.06)_0px_1px_2px_0px]"
                          style={{
                            borderWidth: '2px',
                            borderStyle: 'dotted',
                            borderSpacing: '10px',
                          }}
                        >
                          <div className="flex w-[90%] items-center justify-between space-x-2">
                            <label htmlFor={value} className="text-txt-900 text-right text-[12px]">
                              {option.label}
                            </label>
                            <Checkbox
                              id={value}
                              checked={isChecked}
                              onCheckedChange={checked =>
                                setTypes(prevState =>
                                  prevState?.includes(value)
                                    ? prevState?.filter(i => i !== value)
                                    : [...prevState, value],
                                )
                              }
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex-center text-txt-900 text-right text-[12px]">
                      موردی یافت نشد!
                    </div>
                  )}
                </div>
              </div>
              <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
                <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
                <h2 className="w-full text-right text-[16px] font-bold">منطقه</h2>
                <div className="grid h-full w-full grid-cols-2 gap-[10px]">
                  {filtersData?.area_types?.length ? (
                    filtersData?.area_types.map((option, index) => {
                      const value = option.id;
                      const isChecked = currentZoneTypes.includes(value);

                      return (
                        <div
                          key={index}
                          className="flex w-full items-start justify-center rounded-[8px] border border-dotted border-[#cdcdcd] bg-white p-[8px_4px_8px_0px] whitespace-nowrap shadow-[rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0.1)_0px_1px_3px_0px,_rgba(0,0,0,0.06)_0px_1px_2px_0px]"
                          style={{
                            borderWidth: '2px',
                            borderStyle: 'dotted',
                            borderSpacing: '10px',
                          }}
                        >
                          <div className="flex w-[90%] items-center justify-between space-x-2">
                            <label
                              htmlFor={option.label}
                              className="text-txt-900 text-right text-[12px]"
                            >
                              {option.label}
                            </label>
                            <Checkbox
                              id={option.label}
                              onCheckedChange={checked =>
                                setZones(prevState =>
                                  prevState?.includes(value)
                                    ? prevState?.filter(i => i !== value)
                                    : [...prevState, value],
                                )
                              }
                              checked={isChecked}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex-center text-txt-900 text-right text-[12px]">
                      موردی یافت نشد!
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-end w-full gap-[15px] pb-[15px]">
                <button
                  onClick={clearAllUrlParams}
                  className="flex-center h-[32px] w-[85px] cursor-pointer gap-[5px] rounded-[4px] border border-dotted border-black"
                  style={{
                    borderWidth: '2px',
                    borderStyle: 'dotted',
                    borderSpacing: '10px',
                  }}
                >
                  <span className="flex-between w-[80%]">
                    <Icon name={TrashIcon} className="location-icon-searchbar icon-txt-500" />
                    <p className="text-txt-500 text-center text-[14px] text-nowrap">پاک کردن</p>
                  </span>
                </button>
                <button
                  className="bg-brand-primary flex-center h-[32px] w-[70px] cursor-pointer gap-[5px] rounded-[4px]"
                  onClick={handleApplyFilters}
                >
                  <span className="flex w-[80%] items-center justify-between">
                    <p className="text-center text-[14px] text-white">اعمال</p>
                    <Icon name={SearchIcon} className="icon-white location-icon-searchbar" />
                  </span>
                </button>
              </div>
            </div>
          </CustomDrawer>

          <CustomPopover
            placeholder="نوع اجاره"
            triggerClassName="hidden lg:block h-[36px]"
            whenActiveClassName={
              hasSelectedSpaceType ? 'text-brand-primary border-brand-primary icon-primary' : ''
            }
          >
            <div className="flex h-full w-full flex-col items-start gap-[10px]">
              {filtersData?.space_types?.length ? (
                filtersData?.space_types.map((option, index) => {
                  const value = option.key;
                  const isChecked = selectedSpaceTypes.includes(value);

                  return (
                    <div key={index} className="flex-between w-full text-nowrap">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={value}
                          checked={isChecked}
                          onCheckedChange={checked =>
                            updateUrlParamswithIndexValues(value, checked)
                          }
                        />
                        <label htmlFor={value} className="text-txt-900 text-right text-[12px]">
                          {option.label}
                        </label>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex-center text-txt-900 text-right text-[12px]">
                  موردی یافت نشد!
                </div>
              )}
            </div>
          </CustomPopover>

          <CustomPopover
            placeholder="تعداد اتاق"
            triggerClassName="hidden lg:block h-[36px]"
            whenActiveClassName={
              hasSelectedRoom ? 'text-brand-primary border-brand-primary icon-primary' : ''
            }
          >
            <div className="flex h-full w-full flex-col items-start gap-[10px]">
              {[
                { label: '1 اتاق', key: '1' },
                { label: '2 اتاق', key: '2' },
                { label: '3 اتاق', key: '3' },
                { label: '4 اتاق', key: '4' },
                { label: 'بیش از 4 اتاق', key: '5' },
              ].map((option, index) => {
                const value = option.key;
                const isChecked = selectedRoom === Number(value);

                return (
                  <div key={index} className="flex-between w-full pb-1">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={option.label}
                        checked={isChecked}
                        onCheckedChange={checked =>
                          updateUrlParamsSingleValue('rooms', value, checked)
                        }
                      />
                      <label
                        htmlFor={option.label}
                        className="text-txt-900 cursor-pointer text-right text-[12px] font-normal"
                      >
                        {option.label}
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </CustomPopover>

          {/* <CustomPopover placeholder="تعداد تخت">
          <div className="flex h-full w-full flex-col items-start gap-[10px]">
            {[
              { label: "4 تخت", key: "4" },
              { label: "3 تخت", key: "3" },
              { label: "2 تخت", key: "2" },
            ].map((option, index) => {
              const value = option.key;
              const isChecked = searchParams.get("beds") === value;
              return (
                <div key={index} className="flex-between w-full">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={value}
                      checked={isChecked}
                      onCheckedChange={(checked) =>
                        updateUrlParamsSingleValue("beds", value, checked)
                      }
                    />
                    <label
                      htmlFor={value}
                      className="text-txt-900 text-right text-[12px]"
                    >
                      {option.label}
                    </label>
                  </div>
                  {option.count != null ? (
                    <p className="text-txt-900 text-right text-[12px]">
                      ({option.count})
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </CustomPopover> */}

          <CustomPopover
            placeholder="نوع اقامتگاه"
            triggerClassName="hidden lg:block h-[36px]"
            whenActiveClassName={
              hasSelectedType ? 'text-brand-primary border-brand-primary icon-primary' : ''
            }
          >
            <div className="flex h-full w-full flex-col items-start gap-[10px]">
              {filtersData?.types?.length ? (
                filtersData.types.map((option, index) => {
                  const value = option.key;
                  const isChecked = searchParams.has(value);

                  return (
                    <div key={index} className="flex-between w-full">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={value}
                          checked={isChecked}
                          onCheckedChange={checked => updateUrlParamsOnlyValue(value, checked)}
                        />
                        <label htmlFor={value} className="text-txt-900 text-right text-[12px]">
                          {option.label}
                        </label>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex-center text-txt-900 text-right text-[12px]">
                  موردی یافت نشد!
                </div>
              )}
            </div>
          </CustomPopover>

          <CustomPopover
            placeholder="منطقه"
            triggerClassName="hidden lg:block h-[36px]"
            whenActiveClassName={
              hasSelectedZoneType ? 'text-brand-primary border-brand-primary icon-primary' : ''
            }
          >
            <div className="flex h-full w-full flex-col items-start gap-[10px]">
              {filtersData?.area_types?.length ? (
                filtersData?.area_types.map((option, index) => {
                  const value = option.id;
                  const isChecked = currentZoneTypes.includes(value);

                  return (
                    <div key={index} className="flex-between w-full">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={option.label}
                          onCheckedChange={checked =>
                            updateUrlParamsArrayValue(key, value, checked)
                          }
                          checked={isChecked}
                        />
                        <label
                          htmlFor={option.label}
                          className="text-txt-900 text-right text-[12px]"
                        >
                          {option.label}
                        </label>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex-center text-txt-900 text-right text-[12px]">
                  موردی یافت نشد!
                </div>
              )}
            </div>
          </CustomPopover>

          {/* <CustomPopover placeholder="امتیاز">
          <div className="flex h-full w-full flex-col items-start gap-[10px]">
            {[
              { label: "پنج ستاره", key: "1_star" },
              { label: "چهار ستاره", key: "2_star" },
              { label: "سه ستاره", key: "3_star" },
              { label: "دو ستاره", key: "4_star" },
              { label: "یک ستاره", key: "5_star" },
            ].map((option, index) => {
              const value = option.key;
              const isChecked = searchParams.get(value) === "1";

              return (
                <div key={index} className="flex-between w-full">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={value}
                      onCheckedChange={(checked) =>
                        updateExplicitParam(value, checked)
                      }
                      checked={isChecked}
                    />
                    <label
                      htmlFor={value}
                      className="text-txt-900 text-right text-[12px]"
                    >
                      {option.label}
                    </label>
                  </div>
                  {option.count != null ? (
                    <p className="text-txt-900 text-right text-[12px]">
                      ({option.count})
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </CustomPopover> */}
          {/* <FloatingSelect
            options={[
              { value: "personal", label: "Personal" },
              { value: "work", label: "Work" },
              { value: "education", label: "Education" },
            ]}
            label="نام شهر یا اقامتگاه"
            className="h-[32px] w-[25%] sm:h-[40px]"
            triggerClassName="rounded-[32px]"
            placeholder="نام شهر یا اقامتگاه"
            placeholderIcon={SearchBlackIcon}
          /> */}

          {/* <button
            className="flex-center bg-brand-primary min-h-[32px] min-w-[44px] cursor-pointer rounded-[8px] lg:min-h-[40px] lg:min-w-[50px]"
            onClick={handleSubmitSearch}
          >
            <Icon name={SearchIcon} />
          </button> */}
        </div>
      </section>
    </div>
  );
}

export default AccommodationsLandingFilters;
