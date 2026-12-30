import { CardIconV3 } from '@/icons';
import Icon from '../../icon';
import { CustomInput } from '../../input';
import { Label } from '../../shadcn/label';
import { RadioGroup, RadioGroupItem } from '../../shadcn/radio-group';
import { Switch } from '../../shadcn/switch';
import { CustomToggle } from '../../toggle';
import { CustomSelect } from '../../select';
import { SelectItem } from '../../shadcn/select';
import { useEffect, useState } from 'react';
import { getAccommodationRules } from '@/lib/server/actions/accommodations';
import toast from 'react-hot-toast';
import { DotsLoading } from '../../loading';

function LawsAndDiscountsForms({
  isAllowedPets,
  setIsAllowedPets,
  isAllowedCeremonies,
  setIsAllowedCeremonies,
  isAllowedDrugs,
  setIsAllowedDrugs,
  moreRules,
  setMoreRules,
  selectedCancellationPolicy,
  setSelectedCancellationPolicy,
  shortDiscounts,
  setShortDiscounts,
  longDiscounts,
  setLongDiscounts,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [rules, setRules] = useState([]);

  const fetchRules = async () => {
    setIsLoading(true);
    const { rulesRes, rulesErr } = await getAccommodationRules();
    if (rulesRes) {
      setRules(rulesRes.data);
      console.log('RULES :', rulesRes?.data);
    } else if (rulesErr) {
      toast.error('مشکلی در برقراری ارتباط با سرور پیش آمده است. لطفا دوباره تلاش کنید.');
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchRules();
  }, []);

  return (
    <>
      <div className="grid w-full grid-cols-1 items-end gap-[24px] lg:grid-cols-2">
        <div className="grid w-full grid-cols-1 gap-[16px]">
          <p className="text-[18px] font-[600] text-[#0c0c0c]">همراه داشتن حیوان خانگی</p>
          <CustomToggle checked={isAllowedPets} onChange={setIsAllowedPets} />
        </div>
        <div className="grid w-full grid-cols-1 gap-[16px]">
          <p className="text-[18px] font-[600] text-[#0c0c0c]">برگزاری جشن و پخش موزیک</p>
          <CustomToggle checked={isAllowedCeremonies} onChange={setIsAllowedCeremonies} />
        </div>
        <div className="grid w-full grid-cols-1 gap-[16px]">
          <p className="text-[18px] font-[600] text-[#0c0c0c]">
            استعمال دخانیات (سیگارقلیان و..) داخل ساختمان
          </p>
          <CustomToggle checked={isAllowedDrugs} onChange={setIsAllowedDrugs} />
        </div>
        <div className="grid w-full grid-cols-1 gap-[16px]">
          <p className="text-[18px] font-[600] text-[#0c0c0c]">افزودن مقررات بیشتر</p>
          <CustomInput value={moreRules} onChange={e => setMoreRules(e.target.value)} />
        </div>
      </div>
      <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
        مقررات لغو رزرو را مطالعه کنید و سپس سیاست لغو مناسب شرایط اقامتگاه خود را از میان گزینه های
        زیر انتخاب کنید
      </p>
      <RadioGroup
        dir="rtl"
        className="w-full grid-cols-1 gap-[10px]"
        value={selectedCancellationPolicy}
        onValueChange={setSelectedCancellationPolicy}
      >
        {isLoading ? (
          <DotsLoading />
        ) : (
          rules.map((btn, index) => (
            <div
              key={index}
              className="border-brand-primary flex h-auto w-full flex-col items-start justify-start rounded-[8px] border bg-white p-[11px_14px] lg:h-[98px]"
            >
              <div className="flex w-full items-start justify-start gap-[12px]">
                <RadioGroupItem
                  value={btn.key}
                  id={btn.key}
                  className="border-brand-primary mt-[5px] cursor-pointer"
                  iconClassName="bg-brand-primary"
                />
                <Label
                  htmlFor={btn.key}
                  className="flex flex-col items-start justify-start text-right text-[16px] text-[#0c0c0c]"
                >
                  {btn.title}
                  <p className="text-right text-[12px] font-[600] text-[#0c0c0c]">{btn.value}</p>
                </Label>
              </div>
            </div>
          ))
        )}
      </RadioGroup>
      <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
        با اختصاص تخفیف برای رزروهای چند روزه باعث طولانی تر شدن رزرو میهمانان خود شوید.
      </p>
      <div className="grid w-full grid-cols-1 items-end justify-center gap-[30px] lg:grid-cols-2">
        <div className="grid grid-cols-1 items-end justify-center gap-[11px]">
          <p className="text-[18px] font-[600] text-[#0c0c0c]">تخفیف رزرو کوتاه مدت</p>
          <div className="flex h-[48px] items-center justify-start gap-[10px] whitespace-nowrap">
            <p className="flex-center h-full self-stretch text-center text-[16px]">رزرو از </p>
            <div className="col-span-2 w-full">
              <CustomInput
                inputClassName="pl-10"
                variant="with-text"
                type="number"
                text="شب بیشتر"
                textClassName="text-[#0C0C0C] text-[16px]"
                value={shortDiscounts.duration}
                onChange={e => setShortDiscounts(prev => ({ ...prev, duration: e.target.value }))}
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 items-end justify-center gap-[11px]">
          <div className="flex h-[48px] items-center justify-start gap-[10px] whitespace-nowrap">
            <p className="flex-center h-full self-stretch text-center text-[16px]">تخفیف</p>
            <div className="col-span-2 w-full">
              <CustomSelect
                variant="base"
                value={shortDiscounts.discount}
                onValueChange={value => setShortDiscounts(prev => ({ ...prev, discount: value }))}
                items={[
                  { value: 0, label: 'بدون تخفیف' },
                  { value: 5, label: '5 درصد' },
                  { value: 10, label: '10 درصد' },
                  { value: 15, label: '15 درصد' },
                  { value: 20, label: '20 درصد' },
                  { value: 25, label: '25 درصد' },
                ].map((item, index) => (
                  <SelectItem key={index} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="grid w-full grid-cols-1 items-end justify-center gap-[30px] lg:grid-cols-2">
        <div className="grid grid-cols-1 items-end justify-center gap-[11px]">
          <p className="text-[18px] font-[600] text-[#0c0c0c]">تخفیف رزرو بلند مدت</p>
          <div className="flex h-[48px] items-center justify-start gap-[10px] whitespace-nowrap">
            <p className="flex-center h-full self-stretch text-center text-[16px]">رزرو از </p>
            <div className="col-span-2 w-full">
              <CustomInput
                inputClassName="pl-10"
                variant="with-text"
                type="number"
                text="شب بیشتر"
                textClassName="text-[#0C0C0C] text-[16px]"
                value={longDiscounts.duration}
                onChange={e => setLongDiscounts(prev => ({ ...prev, duration: e.target.value }))}
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 items-end justify-center gap-[11px]">
          <div className="flex h-[48px] items-center justify-start gap-[10px] whitespace-nowrap">
            <p className="flex-center h-full self-stretch text-center text-[16px]">تخفیف</p>
            <div className="col-span-2 w-full">
              <CustomSelect
                variant="base"
                value={longDiscounts.discount}
                onValueChange={value => setLongDiscounts(prev => ({ ...prev, discount: value }))}
                items={[
                  { value: 0, label: 'بدون تخفیف' },
                  { value: 5, label: '5 درصد' },
                  { value: 10, label: '10 درصد' },
                  { value: 15, label: '15 درصد' },
                  { value: 20, label: '20 درصد' },
                  { value: 25, label: '25 درصد' },
                ].map((item, index) => (
                  <SelectItem key={index} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default LawsAndDiscountsForms;
