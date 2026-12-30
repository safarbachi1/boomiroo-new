'use client';
import { SelectItem } from '@/components/ui/shadcn/select';
import CustomTextarea from '@components/ui/textarea/CustomTextarea';
import { CustomSelect } from '@components/ui/select';

const ticketSubjects = [
  { value: 'booking', label: 'پشتیبانی رزرو' },
  { value: 'support', label: 'پشتیبانی فنی' },
  { value: 'payment', label: 'مشکلات پرداخت' },
  { value: 'other', label: 'سایر موارد' },
];

export default function TicketFields({ formData, onFieldChange, disabled }) {
  return (
    <div className="w-full">
      <div className="w-full">
        <CustomSelect
          selectClassName={
            'text-txt-500 data-[placeholder]:text-400 !h-[52px] data-[placeholder]:!text-[15px] md:data-[placeholder]:!text-[18px]'
          }
          selectContentClassName={'text-txt-500 bg-back-50'}
          variant="base"
          placeholder="موضوع را انتخاب کنید"
          onValueChange={value => onFieldChange('subject', value)}
          value={formData.subject}
          disabled={disabled}
          items={ticketSubjects.map(item => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        />
      </div>
      <div className="mt-6">
        <CustomTextarea
          name="متن تیکت"
          value={formData.message}
          onChange={e => onFieldChange('message', e.target.value)}
          disabled={disabled}
          variant="contactUs"
          isRequired={true}
        />
      </div>
    </div>
  );
}
