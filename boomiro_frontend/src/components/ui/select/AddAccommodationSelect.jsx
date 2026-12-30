'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/shadcn/select';

function AddAccommodationSelect({ title, placeholder }) {
  return (
    <div className="grid w-full grid-cols-1 gap-[11px]">
      <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">{title}</p>
      <Select>
        <SelectTrigger className="!h-[48px] w-full !text-[16px] text-[#0c0c0c] transition-all duration-100 hover:shadow-sm data-[placeholder]:!text-[16px] data-[placeholder]:text-[#0c0c0c]">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="item_1">آیتم 1</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

export default AddAccommodationSelect;
