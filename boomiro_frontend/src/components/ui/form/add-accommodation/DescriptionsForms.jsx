import { InfoBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { CounterInput, CustomInput } from '@/components/ui/input';
import { CustomSelect } from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';
import { ArrowCircleLeftV2, ArrowCircleRightV2, PlusCircleIcon, TrashIcon } from '@/icons';
import { getToken } from '@/lib/server/actions/cookies';
import { getSleepingSpaceTypes } from '@/lib/server/actions/general';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { DotsLoading } from '../../loading';

function DescriptionsForms({
  standardCapacity,
  setStandardCapacity,
  maxCapacity,
  setMaxCapacity,
  bedrooms,
  setBedrooms,
  landArea,
  setLandArea,
  area,
  setArea,
  selectedAccomType,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [sleepingSpaceTypes, setSleepingSpaceTypes] = useState([]);

  const fetchSleepingSpaceTypes = async () => {
    setIsLoading(true);
    const token = await getToken();
    const { sleepingSpaceTypesRes, sleepingSpaceTypesErr } = await getSleepingSpaceTypes(token);
    if (sleepingSpaceTypesRes) {
      setSleepingSpaceTypes(sleepingSpaceTypesRes.data);
    } else if (sleepingSpaceTypesErr) {
      toast.error(sleepingSpaceTypesErr?.message || sleepingSpaceTypesErr);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchSleepingSpaceTypes();
  }, []);

  const handleAddBedroom = () => {
    setBedrooms([...bedrooms, { room_name: '', type: '', count: 1 }]);
  };

  const handleRemoveBedroom = index => {
    if (bedrooms.length > 1) {
      setBedrooms(bedrooms.filter((_, i) => i !== index));
    }
  };

  const handleBedroomChange = (index, field, value) => {
    const updated = [...bedrooms];
    updated[index][field] = value;
    setBedrooms(updated);
  };
  return (
    <>
      <div className="grid grid-cols-2 gap-[24px]">
        <CounterInput
          title="ظرفیت استاندارد"
          value={standardCapacity}
          min={1}
          onChange={setStandardCapacity}
        />
        <CounterInput title="حداکثر ظرفیت" value={maxCapacity} min={1} onChange={setMaxCapacity} />
      </div>

      <div className="mt-[24px] grid grid-cols-2 gap-[24px] items-end">
        <div className="grid grid-cols-1 gap-[11px]">
          <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
            متراژ زمین و محوطه اقامتگاه
          </p>

          <CustomInput
            inputClassName="pl-10"
            variant="with-text"
            type="number"
            text="متراژ"
            textClassName="text-[#0C0C0C] text-[16px]"
            value={landArea}
            onChange={e => setLandArea(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-1 gap-[11px]">
          <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
            متراژ زیربنای اقامتگاه
          </p>

          <CustomInput
            inputClassName="pl-10"
            variant="with-text"
            type="number"
            text="متر"
            textClassName="text-[#0C0C0C] text-[16px]"
            value={area}
            onChange={e => setArea(e.target.value)}
          />
        </div>
      </div>

      {/* Bedrooms Section - Only show if NOT ecolodge */}
      {selectedAccomType !== 'ecolodge' && (
        <div className="mt-[24px] grid grid-cols-1 gap-[16px]">
          <div className="flex items-center justify-between">
            <p className="text-right text-[20px] font-[700] text-[#0c0c0c]">اتاق‌های خواب</p>
            <button
              type="button"
              onClick={handleAddBedroom}
              className="bg-brand-primary hover:bg-brand-primary/80 flex items-center gap-[8px] rounded-[8px] px-[16px] py-[8px] text-[14px] text-white transition-all"
            >
              <Icon name={PlusCircleIcon} className="icon-20 icon-white" />
              افزودن اتاق
            </button>
          </div>

          {bedrooms.map((bedroom, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-[16px] rounded-[12px] border border-[#E0E6F2] bg-[#fafafa] p-[16px]"
            >
              <div className="flex items-center justify-between">
                <p className="text-[16px] font-[600] text-[#0c0c0c]">اتاق خواب {index + 1}</p>
                {bedrooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveBedroom(index)}
                    className="flex items-center gap-[4px] text-[14px] text-red-600 transition-all hover:text-red-800"
                  >
                    <Icon name={TrashIcon} className="h-[18px] w-[18px]" />
                    حذف
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2">
                <div className="grid grid-cols-1 gap-[8px]">
                  <label className="text-[14px] font-[500] text-[#0c0c0c]">
                    نام اتاق <span className="text-red-500">*</span>
                  </label>
                  <CustomInput
                    placeholder="نام اتاق (مثال: اتاق اصلی، اتاق مهمان)"
                    variant="base"
                    value={bedroom.room_name}
                    onChange={e => handleBedroomChange(index, 'room_name', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-[8px]">
                  <label className="text-[14px] font-[500] text-[#0c0c0c]">
                    نوع تخت خواب <span className="text-red-500">*</span>
                  </label>
                  <CustomSelect
                    selectClassName="!bg-white data-[placeholder]:!text-[14px]"
                    variant="base"
                    placeholder="نوع تخت خواب را انتخاب کنید..."
                    value={bedroom.type}
                    onValueChange={value => handleBedroomChange(index, 'type', value)}
                    items={
                      isLoading ? (
                        <SelectItem value="loading">
                          <DotsLoading />
                        </SelectItem>
                      ) : (
                        sleepingSpaceTypes.map((item, idx) => (
                          <SelectItem key={idx} value={item.key}>
                            {item.label}
                          </SelectItem>
                        ))
                      )
                    }
                  />
                </div>

                <div className="grid grid-cols-1">
                  <label className="text-[14px] font-[500] text-[#0c0c0c]">
                    تعداد <span className="text-red-500">*</span>
                  </label>
                  <CounterInput
                    value={bedroom.count}
                    min={1}
                    onChange={value => handleBedroomChange(index, 'count', value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default DescriptionsForms;
