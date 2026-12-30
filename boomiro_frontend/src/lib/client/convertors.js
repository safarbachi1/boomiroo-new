import moment from 'jalali-moment';

export const convertToGregorian = (year, month, day, hour, minute) => {
  // تعریف ماه‌های جلالی
  const jalaliMonths = [
    'فروردین',
    'اردیبهشت',
    'خرداد',
    'تیر',
    'مرداد',
    'شهریور',
    'مهر',
    'آبان',
    'آذر',
    'دی',
    'بهمن',
    'اسفند',
  ];

  let monthIndex;

  if (typeof month !== 'number') {
    // پیدا کردن اندیس ماه (عدد ماه جلالی)
    monthIndex = jalaliMonths.indexOf(month) + 1;
    console.log(month);

    if (monthIndex === 0) {
      throw new Error('ماه وارد شده نامعتبر است.');
    }
  } else if (typeof month === 'number') {
    monthIndex = month;
  }

  // تعیین آیا ساعت و دقیقه ارائه شده‌اند
  const hasTime = hour !== undefined && minute !== undefined;

  // ساخت تاریخ جلالی
  const jalaliDate = `${year}-${monthIndex.toString().padStart(2, '0')}-${day
    .toString()
    .padStart(2, '0')}${
    hasTime ? ` ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}` : ''
  }`;

  // انتخاب فرمت ورودی و خروجی بر اساس وجود زمان
  const inputFormat = hasTime ? 'jYYYY-jMM-jDD HH:mm' : 'jYYYY-jMM-jDD';
  const outputFormat = hasTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD';

  // تبدیل به تاریخ میلادی
  const gregorianDate = moment(jalaliDate, inputFormat).format(outputFormat);

  return gregorianDate;
};

// utils/numberFormat.js
// فقط برای متن و ساعت
export function formatEnglishNumberText(input) {
  if (input === null || input === undefined) return '';
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const englishDigits = '0123456789';
  return String(input).replace(/[۰-۹]/g, d => englishDigits[persianDigits.indexOf(d)]);
}

export function formatPersianNumber(number) {
  const num = parseFloat(number);
  if (isNaN(num)) return '';

  const groupedNumber = num.toLocaleString('en-US');

  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return groupedNumber.replace(/\d/g, digit => persianDigits[digit]);
}

export function formatEnglishNumber(input) {
  if (input === null || input === undefined) return '';

  // Step 1: Convert Persian digits to English
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const englishDigits = '0123456789';
  const englishStr = String(input).replace(/[۰-۹]/g, d => englishDigits[persianDigits.indexOf(d)]);

  // Step 2: Parse as number
  const num = parseFloat(englishStr);
  if (isNaN(num)) return '';

  // Step 3: Format with commas
  return num.toLocaleString('en-US');
}

export function convertPhoneToEnglish(phoneNumber) {
  if (!phoneNumber) return '';
  
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const englishDigits = '0123456789';
  
  return String(phoneNumber).replace(/[۰-۹]/g, d => englishDigits[persianDigits.indexOf(d)]);
}
