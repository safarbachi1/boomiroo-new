// ContactInfoFields.jsx (نسخه اصلاح شده)
import { CustomInput } from '@components/ui/input';

export default function ContactInfoFields({ formData, onFieldChange, disabled }) {
  const handleChange = (e, fieldName) => {
    onFieldChange(fieldName, e.target.value);
  };

  return (
    <div className="mb-10 flex w-full flex-col gap-6 md:flex-row">
      <div className="relative w-full">
        <CustomInput
          name="شماره همراه"
          value={formData.phoneNumber}
          onChange={e => handleChange(e, 'phoneNumber')}
          disabled={disabled}
          placeholder="912..."
          isRequired={true}
          inputClassName="pl-12 cursor-pointer !text-[14px] placeholder:!text-[14px] md:!text-[16px] md:placeholder:!text-[16px] !h-[56px]"
          variant={'contactUs'}
          hasClearButton={true}
          dir="ltr"
          type="number"
        />
        <span className="text-txt-400 flex-center absolute top-0 bottom-0 left-3 text-xs">98+</span>
        <div className="absolute top-1/2 left-10 h-3/5 w-px -translate-y-1/2 bg-gray-300" />
      </div>
      <div className="w-full">
        <CustomInput
          type="email"
          name="ایمیل"
          value={formData.email}
          onChange={e => handleChange(e, 'email')}
          disabled={disabled}
          placeholder="tripjet@gmail.com"
          isRequired={false}
          variant="contactUs"
          hasClearButton={true}
          dir="ltr"
          inputClassName="cursor-pointer !text-[14px] placeholder:!text-[14px] md:!text-[16px] md:placeholder:!text-[16px] !h-[56px]"
        />
      </div>
    </div>
  );
}
