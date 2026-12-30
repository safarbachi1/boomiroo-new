'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CustomPopover, RangePopover, TimeSelectionPopover } from '../popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '../shadcn/tooltip';
import { Slider } from '../shadcn/slider';
import { Checkbox } from '../shadcn/checkbox';
import Icon from '../icon';
import { SearchIcon, TrashIcon } from '@/icons';
import { ThreeLines } from '@/icons';
import {
  removeUrlKeys,
  updateMinMaxPriceInUrl,
  updateUrlParamsArrayValue,
  updateUrlParamsSingleValue,
} from '@/lib/client/updateParams';
import { CustomDrawer } from '../drawer';
import { RadioCheckbox } from '../checkbox/RadioCheckBox';

const filtersDataStatic = {
  user_ratings: [
    { value: '9', label: 'عالی (۹+)' },
    { value: '8', label: 'بسیار خوب (۸+)' },
    { value: '7', label: 'خوب (۷+)' },
  ],
  time_slots: [
    { id: 'morning', label: '00:00 تا 10:00 صبح' },
    { id: 'evening', label: '10:00 تا 16:00 ظهر' },
    { id: 'night', label: '16:00 تا 24:00 شب' },
  ],
};

const isFilterActive = selectedValues => {
  return selectedValues && selectedValues.length > 0;
};

function ToursSearchLandingHeroSearchbar({ filtersData }) {
  const { min_price, max_price, included_services, transport_types, accommodation_types } =
    filtersData;

  const searchParams = useSearchParams();

  const paramsObj = {};

  for (const [k, v] of searchParams.entries()) {
    paramsObj[k] = v;
  }

  const getValuesFromUrl = param => {
    const paramValue = searchParams.get(param);
    if (!paramValue) return [];

    if (paramValue.startsWith('[') && paramValue.endsWith(']')) {
      try {
        const parsed = JSON.parse(paramValue);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    return paramValue.split(',');
  };

  const [openDrawer, setOpenDrawer] = useState(false);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);

  const [priceRange, setPriceRange] = useState([
    Number(searchParams.get('min_price')) || min_price,
    Number(searchParams.get('max_price')) || max_price,
  ]);

  const [minMaxPrice, setMinMaxPrice] = useState({ min: 0, max: 0 });

  const [selectedAccommodation, setSelectedAccommodation] = useState(
    getValuesFromUrl('accommodation_type'),
  );
  const [selectedRatings, setSelectedRatings] = useState(getValuesFromUrl('user_ratings'));
  const [selectedServices, setSelectedServices] = useState(getValuesFromUrl('included_services'));
  const [selectedTransport, setSelectedTransport] = useState(getValuesFromUrl('transport_type'));
  const [departureTimes, setDepartureTimes] = useState(getValuesFromUrl('departure'));
  const [returnTimes, setReturnTimes] = useState(getValuesFromUrl('return'));

  const handleApplyFilters = () => {
    const defaultMin = min_price;
    const defaultMax = max_price;
    const currentMin = priceRange[0];
    const currentMax = priceRange[1];

    if (currentMin > defaultMin || currentMax < defaultMax) {
      updateMinMaxPriceInUrl(currentMin, currentMax);
    } else {
      removeUrlKeys(['min_price', 'max_price']);
    }

    const selectedStarValue = selectedAccommodation[0];
    if (selectedStarValue) {
      updateUrlParamsSingleValue('accommodation_type', selectedStarValue, true);
    } else {
      removeUrlKeys(['accommodation_type']);
    }

    const selectedRatingValue = selectedRatings[0];
    if (selectedRatingValue) {
      updateUrlParamsSingleValue('user_ratings', selectedRatingValue, true);
    } else {
      removeUrlKeys(['user_ratings']);
    }

    const selectedTransportValue = selectedTransport[0];
    if (selectedTransportValue) {
      updateUrlParamsSingleValue('transport_type', selectedTransportValue, true);
    } else {
      removeUrlKeys(['transport_type']);
    }

    included_services.forEach(option => {
      const isChecked = selectedServices.includes(option);
      updateUrlParamsArrayValue('included_services', option, isChecked);
    });

    setOpenDrawer(false);
  };

  // update search key values
  useEffect(() => {
    setPriceRange([
      Number(searchParams.get('min_price')) || min_price,
      Number(searchParams.get('max_price')) || max_price,
    ]);
    setSelectedAccommodation(getValuesFromUrl('accommodation_type'));
    setSelectedRatings(getValuesFromUrl('user_ratings'));
    setSelectedServices(getValuesFromUrl('included_services'));
    setSelectedTransport(getValuesFromUrl('transport_type'));
    setDepartureTimes(getValuesFromUrl('departure'));
    setReturnTimes(getValuesFromUrl('return'));
  }, [searchParams]);

  // clear all filters
  const handleClearAllFilters = () => {
    window.history.pushState({}, '', window.location.pathname);
    setPriceRange([min_price, max_price]);
    setSelectedAccommodation([]);
    setSelectedRatings([]);
    setSelectedServices([]);
    setSelectedTransport([]);
    setDepartureTimes([]);
    setReturnTimes([]);
    setOpenDrawer(false);
  };

  const formatNumber = num => Number(num).toLocaleString('fa-IR');

  const getDynamicPlaceholder = type => {
    switch (type) {
      case 'departure':
        return getSelectedLabels(departureTimes, filtersDataStatic.time_slots) || 'ساعت رفت';
      case 'return':
        return getSelectedLabels(returnTimes, filtersDataStatic.time_slots) || 'ساعت برگشت';
      case 'accommodation':
        return getSelectedLabels(selectedAccommodation, accommodation_types) || 'نوع اقامتگاه';
      case 'rating':
        return (
          getSelectedLabels(selectedRatings, filtersDataStatic.user_ratings) || 'امتیاز کاربران'
        );
      case 'services':
        if (selectedServices.length === 0) return 'امکانات';
        if (selectedServices.length === 1) {
          return selectedServices[0];
        }
        return `${selectedServices.length} امکانات`;
      case 'transport':
        return getSelectedLabels(selectedTransport, transport_types) || 'نوع حمل و نقل';
      default:
        return '';
    }
  };

  function getSelectedLabels(selectedValues, options) {
    if (!selectedValues || selectedValues.length === 0) return null;

    const selectedOption = options.find(
      opt =>
        opt.value === selectedValues[0] ||
        opt.key === selectedValues[0] ||
        opt.id === selectedValues[0],
    );

    return selectedOption?.label || selectedValues[0];
  }

  return (
    <div className="relative z-[2] mx-auto mt-[-28px] flex w-fit items-center gap-2 rounded-[80px] bg-white px-2 py-2 shadow md:mt-[-43.5px] md:px-[20px] md:py-[16px]">
      <RangePopover
        placeholder="قیمت"
        from={min_price}
        to={max_price}
        onPriceChange={updateMinMaxPriceInUrl}
        triggerClassName={'h-[32px] md:h-[45px] hidden md:!flex'}
      />

      {/* departure time slot */}
      <CustomPopover
        placeholder={getDynamicPlaceholder('departure')}
        triggerClassName="h-[32px] md:h-[45px]"
        whenActiveClassName={
          isFilterActive(departureTimes) && '!border-brand-primary [&>p]:!text-brand-primary'
        }
      >
        <div className="space-y-[10px]">
          {filtersDataStatic.time_slots?.length ? (
            filtersDataStatic.time_slots.map(slot => {
              const value = slot.id;
              const isChecked = searchParams.get('departure') === value;

              return (
                <div key={slot.id} className="flex items-center gap-2">
                  <RadioCheckbox
                    id={`departure-${slot.id}`}
                    checked={isChecked}
                    onCheckedChange={() => {
                      if (isChecked) {
                        removeUrlKeys(['departure']);
                      } else {
                        updateUrlParamsSingleValue('departure', value, true);
                      }
                    }}
                  />
                  <label htmlFor={`departure-${slot.id}`}>{slot.label}</label>
                </div>
              );
            })
          ) : (
            <div className="flex-center text-txt-900 text-right text-[12px]">موردی یافت نشد!</div>
          )}
        </div>
      </CustomPopover>

      {/* return time slot */}
      <CustomPopover
        placeholder={getDynamicPlaceholder('return')}
        triggerClassName="h-[32px] md:h-[45px]"
        whenActiveClassName={
          isFilterActive(returnTimes) && '!border-brand-primary [&>p]:!text-brand-primary'
        }
      >
        <div className="space-y-[10px]">
          {filtersDataStatic.time_slots?.length ? (
            filtersDataStatic.time_slots.map(slot => {
              const value = slot.id;
              const isChecked = searchParams.get('return') === value;

              return (
                <div key={slot.id} className="flex items-center gap-2">
                  <RadioCheckbox
                    id={`return-${slot.id}`}
                    checked={isChecked}
                    onCheckedChange={checked =>
                      updateUrlParamsSingleValue('return', value, checked)
                    }
                  />
                  <label htmlFor={`return-${slot.id}`}>{slot.label}</label>
                </div>
              );
            })
          ) : (
            <div className="flex-center text-txt-900 text-right text-[12px]">موردی یافت نشد!</div>
          )}
        </div>
      </CustomPopover>

      {/* accommodation_types */}
      <CustomPopover
        placeholder={getDynamicPlaceholder('accommodation')}
        triggerClassName="h-[45px] hidden lg:!flex"
        whenActiveClassName={
          isFilterActive(selectedAccommodation) && '!border-brand-primary [&>p]:!text-brand-primary'
        }
      >
        <div className="space-y-[10px]">
          {accommodation_types?.length ? (
            accommodation_types.map(accommodation => {
              const value = accommodation.key;
              const isChecked = searchParams.get('accommodation_type') === value;

              return (
                <div key={value} className="flex items-center gap-2">
                  <RadioCheckbox
                    id={`accommodation-${value}`}
                    checked={isChecked}
                    onCheckedChange={checked => {
                      updateUrlParamsSingleValue('accommodation_type', value, checked);
                    }}
                  />
                  <label htmlFor={`accommodation-${value}`}>{accommodation.label}</label>
                </div>
              );
            })
          ) : (
            <div className="flex-center text-txt-900 text-right text-[12px]">موردی یافت نشد!</div>
          )}
        </div>
      </CustomPopover>

      {/* user rating */}
      <CustomPopover
        placeholder={getDynamicPlaceholder('rating')}
        triggerClassName="h-[45px] hidden xl:!flex"
        whenActiveClassName={
          isFilterActive(selectedRatings) && '!border-brand-primary [&>p]:!text-brand-primary'
        }
      >
        <div className="space-y-[10px]">
          {filtersDataStatic.user_ratings?.length ? (
            filtersDataStatic.user_ratings.map(option => {
              const value = option.value;
              const isChecked = searchParams.get('user_ratings') === value;

              return (
                <div key={option.value} className="flex items-center gap-2">
                  <RadioCheckbox
                    id={`rating-${value}`}
                    checked={isChecked}
                    onCheckedChange={checked =>
                      updateUrlParamsSingleValue('user_ratings', value, checked)
                    }
                  />
                  <label htmlFor={`rating-${value}`}>{option.label}</label>
                </div>
              );
            })
          ) : (
            <div className="flex-center text-txt-900 text-right text-[12px]">موردی یافت نشد!</div>
          )}
        </div>
      </CustomPopover>

      {/* included_services */}
      <CustomPopover
        placeholder={getDynamicPlaceholder('services')}
        triggerClassName="h-[45px] hidden lg:!flex"
        whenActiveClassName={
          isFilterActive(selectedServices) && '!border-brand-primary [&>p]:!text-brand-primary'
        }
      >
        <div className="space-y-[10px]">
          {included_services?.length ? (
            included_services.map(facility => {
              const value = facility;
              const key = 'included_services';

              const currentServicesTypes = (() => {
                try {
                  return JSON.parse(searchParams.get(key) || '[]');
                } catch {
                  return [];
                }
              })();

              const isChecked = currentServicesTypes.includes(value);

              return (
                <div key={`facility-${facility}`} className="flex items-center gap-2">
                  <Checkbox
                    id={`facility-${facility}`}
                    checked={isChecked}
                    onCheckedChange={checked => updateUrlParamsArrayValue(key, value, checked)}
                  />
                  <label htmlFor={`facility-${facility}`}>{facility}</label>
                </div>
              );
            })
          ) : (
            <div className="flex-center text-txt-900 text-right text-[12px]">موردی یافت نشد!</div>
          )}
        </div>
      </CustomPopover>

      {/* transport types */}
      <CustomPopover
        placeholder={getDynamicPlaceholder('transport')}
        triggerClassName="h-[45px] hidden lg:!flex"
        whenActiveClassName={
          isFilterActive(selectedTransport) && '!border-brand-primary [&>p]:!text-brand-primary'
        }
      >
        <div className="space-y-[10px]">
          {transport_types?.length ? (
            transport_types?.map((transport, index) => {
              const value = transport.key;

              const isChecked = searchParams.get('transport_type') === `${value}`;

              return (
                <div key={index} className="flex items-center gap-2">
                  <RadioCheckbox
                    id={`transport-${transport.key}`}
                    checked={isChecked}
                    onCheckedChange={checked =>
                      updateUrlParamsSingleValue('transport_type', value, checked)
                    }
                  />
                  <label htmlFor={`transport-${transport.key}`}>{transport.label}</label>
                </div>
              );
            })
          ) : (
            <div className="flex-center text-txt-900 text-right text-[12px]">موردی یافت نشد!</div>
          )}
        </div>
      </CustomPopover>

      {/* mobile drawer filters */}
      <CustomDrawer
        icon={<Icon name={ThreeLines} className="icon-txt-500 m-auto" />}
        placeholder="سایر فیلترها"
        triggerClassName="md:!h-[45px] md:!w-[45px] !h-[32px] !w-[32px] p-0 lg:hidden shadow"
        titleClassName="hidden"
        title="سایر فیلترها"
        open={openDrawer}
        setOpen={setOpenDrawer}
      >
        <div className="flex h-full flex-col items-center gap-[15px] p-5">
          {/* min_price and max_price */}
          <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
            <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
            <h2 className="w-full text-right text-[16px] font-bold">قیمت</h2>
            <div className="flex-center relative mt-[10px] w-full flex-col gap-[7px]">
              <Tooltip open={isDraggingSlider}>
                <TooltipTrigger asChild>
                  <div className="w-full">
                    <Slider
                      value={priceRange}
                      min={min_price}
                      max={max_price}
                      step={100000}
                      onValueChange={val => setPriceRange(val)}
                      onPointerDown={() => setIsDraggingSlider(true)}
                      onPointerUp={() => {
                        setIsDraggingSlider(false);
                        setMinMaxPrice({
                          min: priceRange[0],
                          max: priceRange[1],
                        });
                      }}
                      className="w-full"
                    />
                  </div>
                </TooltipTrigger>

                <TooltipContent side="top" align="center" className="flex gap-4 px-3">
                  <span>{formatNumber(priceRange[0])}</span>
                  <span>{formatNumber(priceRange[1])}</span>
                </TooltipContent>
              </Tooltip>

              <div className="flex-between mt-4 w-full px-2">
                <p className="text-txt-900 text-right text-[12px] whitespace-nowrap">
                  از {formatNumber(min_price)}
                </p>
                <p className="text-txt-900 text-right text-[12px] whitespace-nowrap">
                  تا {formatNumber(max_price)}
                </p>
              </div>
            </div>
          </div>
          {/*  accommodation_types */}
          <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
            <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
            <h2 className="w-full text-right text-[16px] font-bold">نوع اقامتگاه</h2>
            <div className="grid h-full w-full grid-cols-2 justify-items-center gap-[10px] self-center">
              {accommodation_types?.length ? (
                accommodation_types.map((option, index) => {
                  const value = option.key;
                  const isChecked = selectedAccommodation?.includes(value);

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
                        <RadioCheckbox
                          id={value}
                          checked={isChecked}
                          onCheckedChange={() =>
                            setSelectedAccommodation(prevState =>
                              prevState?.includes(value) ? [] : [value],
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
          {/* user rating */}
          <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
            <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
            <h2 className="w-full text-right text-[16px] font-bold">امتیاز کاربران</h2>
            <div className="grid h-full w-full grid-cols-2 justify-items-center gap-[10px] self-center">
              {filtersDataStatic?.user_ratings?.length ? (
                filtersDataStatic?.user_ratings.map((option, index) => {
                  const value = option.value;
                  const isChecked = selectedRatings?.includes(value);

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
                        <RadioCheckbox
                          id={value}
                          checked={isChecked}
                          onCheckedChange={() =>
                            setSelectedRatings(prevState =>
                              prevState?.includes(value) ? [] : [value],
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
          {/* included_services */}
          <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
            <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
            <h2 className="w-full text-right text-[16px] font-bold">امکانات</h2>
            <div className="grid h-full w-full grid-cols-2 justify-items-center gap-[10px] self-center">
              {included_services?.length ? (
                included_services.map(service => {
                  const value = service;
                  const isChecked = selectedServices?.includes(value);

                  return (
                    <div
                      key={`service-${service}`}
                      className="flex w-full items-start justify-center rounded-[8px] border border-dotted border-[#cdcdcd] bg-white p-[8px_4px_8px_0px] whitespace-nowrap shadow-[rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0.1)_0px_1px_3px_0px,_rgba(0,0,0,0.06)_0px_1px_2px_0px]"
                      style={{
                        borderWidth: '2px',
                        borderStyle: 'dotted',
                        borderSpacing: '10px',
                      }}
                    >
                      <div className="flex w-[90%] items-start justify-between space-x-2">
                        <label
                          htmlFor={`service-${service}`}
                          className="text-txt-900 w-full text-right text-[12px]"
                        >
                          {service}
                        </label>
                        <Checkbox
                          id={`service-${service}`}
                          checked={isChecked}
                          onCheckedChange={() =>
                            setSelectedServices(prevState =>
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
          {/* transport_types */}
          <div className="border-input relative flex w-full flex-col items-center gap-[10px] border-b pb-[10px]">
            <div className="bg-brand-primary absolute top-0 right-[-16px] bottom-0 !h-[25px] !w-[7px] rounded-[8px_0px_0px_8px]" />
            <h2 className="w-full text-right text-[16px] font-bold">نوع حمل و نقل</h2>
            <div className="grid h-full w-full grid-cols-2 justify-items-center gap-[10px] self-center">
              {transport_types?.length ? (
                transport_types?.map(transport => {
                  const value = transport.key;
                  const isChecked = selectedTransport?.includes(value);

                  return (
                    <div
                      key={`transport-${transport.key}`}
                      className="flex w-full items-start justify-center rounded-[8px] border border-dotted border-[#cdcdcd] bg-white p-[8px_4px_8px_0px] whitespace-nowrap shadow-[rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0)_0px_0px_0px_0px,_rgba(0,0,0,0.1)_0px_1px_3px_0px,_rgba(0,0,0,0.06)_0px_1px_2px_0px]"
                      style={{
                        borderWidth: '2px',
                        borderStyle: 'dotted',
                        borderSpacing: '10px',
                      }}
                    >
                      <div className="flex w-[90%] items-start justify-between space-x-2">
                        <label
                          htmlFor={`transport-${transport.key}`}
                          className="text-txt-900 w-full text-right text-[12px]"
                        >
                          {transport.label}
                        </label>
                        <RadioCheckbox
                          id={`transport-${transport.key}`}
                          checked={isChecked}
                          onCheckedChange={() =>
                            setSelectedTransport(prevState =>
                              prevState?.includes(value) ? [] : [value],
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

          {/* دکمه‌های اعمال و پاک کردن */}
          <div className="flex-end mt-auto w-full gap-[15px] pb-[15px]">
            <button
              onClick={handleClearAllFilters}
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
    </div>
  );
}

export default ToursSearchLandingHeroSearchbar;
