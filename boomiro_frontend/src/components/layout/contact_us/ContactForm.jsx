'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/shadcn/button';
import { ContactInfoFields, NameFields, TicketFields } from '@components/ui/form';

import http from '@/app/api/axiosInstance';
import { formatEnglishNumber } from '@/lib/client/convertors';

const initialFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  subject: '',
  message: '',
};

export default function ContactForm() {
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validateContactForm(values) {
    const errors = {};

    // First Name validation
    if (!values.firstName) {
      errors.firstName = { message: 'وارد کردن نام الزامی است.' };
    }

    // Last Name validation
    if (!values.lastName) {
      errors.lastName = { message: 'وارد کردن نام خانوادگی الزامی است.' };
    }

    // Phone Number validation
    if (!values.phoneNumber) {
      errors.phoneNumber = { message: 'وارد کردن شماره همراه الزامی است.' };
    } else if (values.phoneNumber.length < 10) {
      errors.phoneNumber = { message: 'شماره همراه باید حداقل ۱۰ رقم باشد.' };
    } else if (values.phoneNumber.length > 11) {
      errors.phoneNumber = { message: 'شماره همراه نمی‌تواند بیشتر از ۱۱ رقم باشد.' };
    }

    // Email validation (optional)
    if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) {
      errors.email = { message: 'لطفا یک ایمیل معتبر وارد کنید.' };
    }

    // Subject validation
    if (!values.subject) {
      errors.subject = { message: 'انتخاب موضوع الزامی است.' };
    }

    // Message validation
    if (!values.message || values.message.length < 10) {
      errors.message = { message: 'متن پیام باید حداقل ۱۰ کاراکتر باشد.' };
    }

    return errors;
  }

  const handleFieldChange = (fieldName, value) => {
    setFormData(prevData => ({
      ...prevData,
      [fieldName]: value,
    }));
  };

  const onSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);

    const clientValidationErrors = validateContactForm(formData);

    if (Object.keys(clientValidationErrors).length > 0) {
      const firstErrorField = Object.keys(clientValidationErrors)[0];
      const errorMessage = clientValidationErrors[firstErrorField].message;
      toast.error(errorMessage);
      setIsSubmitting(false);
      return;
    }

    const subjectToMessageType = {
      support: 'technical',
      booking: 'reservation',
      payment: 'payment',
      other: 'other',
    };

    const englishPhoneNumber = formatEnglishNumber(formData.phoneNumber);
    const formattedMobile =
      englishPhoneNumber.length === 10 ? `0${englishPhoneNumber}` : englishPhoneNumber;

    const apiPayload = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      mobile: formattedMobile,
      email: formData.email || null,
      message_type: subjectToMessageType[formData.subject],
      message: formData.message,
    };

    try {
      const response = await http.post('/contact', apiPayload);
      toast.success(response.data.message || 'پیام شما با موفقیت ارسال شد!');
      setFormData(initialFormData);
    } catch (error) {
      if (error.response) {
        toast.error(error.response.data.message || 'خطایی در ارسال اطلاعات رخ داد.');
      } else {
        toast.error(error.message || 'ارتباط با سرور برقرار نشد.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="border-txt-200 bg-back-50 w-full rounded-lg border px-6 py-8 shadow-md">
      <form noValidate onSubmit={onSubmit} className="w-full p-0">
        <NameFields formData={formData} onFieldChange={handleFieldChange} disabled={isSubmitting} />
        <ContactInfoFields
          formData={formData}
          onFieldChange={handleFieldChange}
          disabled={isSubmitting}
        />
        <TicketFields
          formData={formData}
          onFieldChange={handleFieldChange}
          disabled={isSubmitting}
        />
        <div className="flex w-full items-center justify-center md:justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-brand-primary hover:bg-brand-primary mt-10 h-[48px] w-full cursor-pointer hover:opacity-[0.9] lg:mt-30 lg:w-[150px]"
          >
            {isSubmitting ? 'در حال ارسال...' : 'تایید و ارسال'}
          </Button>
        </div>
      </form>
    </div>
  );
}
