import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../shadcn/select';

function ToursReserveBoxSelect({ placeholder, items, value, onValueChange }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="bg-secondary-shade-600 h-[36px] w-full border border-[#E0E6F2] !text-white !outline-none data-[state=open]:rounded-b-none data-[state=open]:border-b-0 lg:!h-[51px] [&>svg]:size-4 [&>svg]:stroke-white lg:[&>svg]:size-6">
        <SelectValue placeholder={placeholder} className={'!text-[18px]'} />
      </SelectTrigger>
      <SelectContent className="bg-secondary-shade-600 w-[var(--radix-select-trigger-width)] !translate-y-0 !rounded-t-[0px] border-[#E0E6F2] text-white data-[state=open]:rounded-b-[8px] data-[state=open]:border-t-0">
        {items.map(option => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="cursor-pointer !rounded-none [&>svg]:!text-white"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default ToursReserveBoxSelect;
