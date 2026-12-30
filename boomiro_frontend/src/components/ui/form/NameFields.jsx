import { CustomInput } from '@components/ui/input';

export default function NameFields({ formData, onFieldChange, disabled }) {
  const handleChange = (e, fieldName) => {
    onFieldChange(fieldName, e.target.value);
  };

  return (
    <div className="mb-6 flex w-full flex-col gap-6 md:flex-row">
      <div className="w-full">
        <CustomInput
          name="نام"
          value={formData.firstName}
          onChange={e => handleChange(e, 'firstName')}
          disabled={disabled}
          variant={'contactUs'}
          placeholder="نام خود را وارد کنید..."
          isRequired={true}
          deleteButtonPosition="left"
          hasClearButton={true}
          inputClassName="cursor-pointer !text-[14px] placeholder:!text-[14px] md:!text-[16px] md:placeholder:!text-[16px] !h-[56px]"
        />
      </div>
      <div className="w-full">
        <CustomInput
          name="نام خانوادگی"
          value={formData.lastName}
          onChange={e => handleChange(e, 'lastName')}
          disabled={disabled}
          variant={'contactUs'}
          placeholder="نام خانوادگی خود را وارد کنید..."
          isRequired={true}
          hasClearButton={true}
          deleteButtonPosition="left"
          inputClassName="cursor-pointer !text-[14px] placeholder:!text-[14px] md:!text-[16px] md:placeholder:!text-[16px] !h-[56px]"
        />
      </div>
    </div>
  );
}
