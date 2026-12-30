import moment from 'jalali-moment';

// 🔧 Utility function to normalize Jalali date string to match DB format
export function normalizeDateStr(dateStr) {
  const persianToEnglishDigits = str => str.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  return persianToEnglishDigits(dateStr).replace(/-/g, '/');
}
export function persianToGregorian(persianDateStr) {
  if (!persianDateStr) return null;

  // Normalize Persian digits to English digits
  const normalizedDate = persianDateStr.replace(
    /[۰-۹]/g,
    d => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)],
  );

  // Parse as Jalali date and convert to Gregorian
  const gregorianDate = moment(normalizedDate, 'jYYYY-jMM-jDD').format('YYYY-MM-DD');

  return gregorianDate;
}

