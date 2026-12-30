export function isValidIranianMobile(number) {
  // اطمینان از اینکه ورودی رشته است
  const str = number.toString().trim();

  // تبدیل اعداد فارسی به انگلیسی
  const persianToEnglish = str.replace(/[۰-۹]/g, match => {
    return String.fromCharCode(match.charCodeAt(0) - '۰'.charCodeAt(0) + '0'.charCodeAt(0));
  });

  // الگوی شماره موبایل ایران: 09xxxxxxxxx
  const regex = /^09\d{9}$/;

  return regex.test(persianToEnglish);
}

// utils/validatePassword.js
export function validatePassword(password) {
  const errors = [];

  // شرط 1: حداقل 8 کاراکتر
  if (!password || password.length < 8) {
    errors.push('رمز عبور باید حداقل ۸ کاراکتر باشد.');
  }

  // شرط 2: حداقل یک حرف بزرگ
  if (!/[A-Z]/.test(password)) {
    errors.push('رمز عبور باید حداقل یک حرف بزرگ داشته باشد.');
  }

  // شرط 3: حداقل یک کاراکتر خاص (مثل -)
  if (!/[-!@#$%^&*()_+={}[\]|\\:;"'<>,.?/~`]/.test(password)) {
    errors.push('رمز عبور باید حداقل یک کاراکتر خاص مانند "-" داشته باشد.');
  }

  // شرط 4: ترکیبی از حروف و اعداد
  if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
    errors.push('رمز عبور باید ترکیبی از حروف و اعداد باشد.');
  }

  return errors;
}
