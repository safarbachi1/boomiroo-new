/**
 * 🔐 ابزارهای امنیتی برای Sanitization و Validation
 * 
 * این فایل شامل توابعی برای پاک‌سازی و اعتبارسنجی ورودی‌های کاربر است
 * جهت جلوگیری از حملات XSS, SQL Injection و سایر تهدیدات امنیتی
 */

/**
 * پاک‌سازی HTML برای جلوگیری از حملات XSS
 * 
 * @param {string} input - متن ورودی
 * @returns {string} متن پاک‌سازی شده
 */
export const sanitizeHTML = (input) => {
  if (!input || typeof input !== 'string') return '';
  
  // حذف تگ‌های HTML و اسکریپت‌های مخرب
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  
  const reg = /[&<>"'/]/ig;
  return input.replace(reg, (match) => map[match]);
};

/**
 * پاک‌سازی URL برای جلوگیری از javascript: و data: URIs
 * 
 * @param {string} url - آدرس URL
 * @returns {string} URL پاک‌سازی شده یا رشته خالی
 */
export const sanitizeURL = (url) => {
  if (!url || typeof url !== 'string') return '';
  
  // حذف فضای خالی
  url = url.trim();
  
  // بررسی پروتکل‌های مجاز
  const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:'];
  
  try {
    const urlObj = new URL(url);
    
    // بررسی پروتکل‌های خطرناک
    if (dangerousProtocols.some(proto => urlObj.protocol === proto)) {
      console.warn('⚠️ پروتکل خطرناک شناسایی شد:', urlObj.protocol);
      return '';
    }
    
    // بررسی پروتکل‌های مجاز
    if (!allowedProtocols.includes(urlObj.protocol)) {
      console.warn('⚠️ پروتکل غیرمجاز:', urlObj.protocol);
      return '';
    }
    
    return url;
  } catch (e) {
    // اگر URL نامعتبر است، URL نسبی را بررسی می‌کنیم
    if (url.startsWith('/')) {
      return url;
    }
    console.warn('⚠️ URL نامعتبر:', url);
    return '';
  }
};

/**
 * اعتبارسنجی ایمیل
 * 
 * @param {string} email - آدرس ایمیل
 * @returns {boolean} معتبر یا نامعتبر
 */
export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * اعتبارسنجی شماره تلفن ایرانی
 * 
 * @param {string} phone - شماره تلفن
 * @returns {boolean} معتبر یا نامعتبر
 */
export const validateIranianPhone = (phone) => {
  if (!phone || typeof phone !== 'string') return false;
  
  // حذف فاصله و خط تیره
  const cleanPhone = phone.replace(/[\s-]/g, '');
  
  // الگوی شماره تلفن همراه ایرانی: 09xxxxxxxxx یا 9xxxxxxxxx
  const phoneRegex = /^(0?9\d{9})$/;
  return phoneRegex.test(cleanPhone);
};

/**
 * اعتبارسنجی کد ملی ایرانی
 * 
 * @param {string} nationalCode - کد ملی
 * @returns {boolean} معتبر یا نامعتبر
 */
export const validateNationalCode = (nationalCode) => {
  if (!nationalCode || typeof nationalCode !== 'string') return false;
  
  // حذف فاصله و خط تیره
  const code = nationalCode.replace(/[\s-]/g, '');
  
  // بررسی طول (باید 10 رقم باشد)
  if (code.length !== 10 || !/^\d{10}$/.test(code)) return false;
  
  // بررسی کدهای تکراری
  if (/^(\d)\1{9}$/.test(code)) return false;
  
  // محاسبه رقم کنترل
  const check = parseInt(code[9]);
  let sum = 0;
  
  for (let i = 0; i < 9; i++) {
    sum += parseInt(code[i]) * (10 - i);
  }
  
  const remainder = sum % 11;
  
  return (remainder < 2 && check === remainder) || (remainder >= 2 && check === 11 - remainder);
};

/**
 * پاک‌سازی متن برای استفاده در SQL (پیشنهاد: از ORM استفاده کنید)
 * 
 * @param {string} input - متن ورودی
 * @returns {string} متن پاک‌سازی شده
 */
export const sanitizeSQL = (input) => {
  if (!input || typeof input !== 'string') return '';
  
  // حذف کاراکترهای خطرناک SQL
  return input
    .replace(/'/g, "''")
    .replace(/;/g, '')
    .replace(/--/g, '')
    .replace(/\/\*/g, '')
    .replace(/\*\//g, '');
};

/**
 * اعتبارسنجی قدرت رمز عبور
 * 
 * @param {string} password - رمز عبور
 * @returns {object} نتیجه اعتبارسنجی
 */
export const validatePasswordStrength = (password) => {
  const result = {
    isValid: false,
    strength: 'weak',
    errors: [],
  };
  
  if (!password || typeof password !== 'string') {
    result.errors.push('رمز عبور نمی‌تواند خالی باشد');
    return result;
  }
  
  // بررسی طول
  if (password.length < 8) {
    result.errors.push('رمز عبور باید حداقل 8 کاراکتر باشد');
  }
  
  // بررسی وجود حروف بزرگ
  if (!/[A-Z]/.test(password)) {
    result.errors.push('رمز عبور باید شامل حداقل یک حرف بزرگ باشد');
  }
  
  // بررسی وجود حروف کوچک
  if (!/[a-z]/.test(password)) {
    result.errors.push('رمز عبور باید شامل حداقل یک حرف کوچک باشد');
  }
  
  // بررسی وجود عدد
  if (!/\d/.test(password)) {
    result.errors.push('رمز عبور باید شامل حداقل یک عدد باشد');
  }
  
  // بررسی وجود کاراکتر ویژه
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    result.errors.push('رمز عبور باید شامل حداقل یک کاراکتر ویژه باشد');
  }
  
  // تعیین قدرت رمز
  if (result.errors.length === 0) {
    result.isValid = true;
    if (password.length >= 12) {
      result.strength = 'strong';
    } else if (password.length >= 10) {
      result.strength = 'medium';
    } else {
      result.strength = 'weak';
    }
  }
  
  return result;
};

/**
 * محدود کردن طول متن (برای جلوگیری از حملات Buffer Overflow)
 * 
 * @param {string} input - متن ورودی
 * @param {number} maxLength - حداکثر طول
 * @returns {string} متن محدود شده
 */
export const limitLength = (input, maxLength = 1000) => {
  if (!input || typeof input !== 'string') return '';
  return input.slice(0, maxLength);
};

/**
 * حذف فضاهای خالی اضافی
 * 
 * @param {string} input - متن ورودی
 * @returns {string} متن تمیز شده
 */
export const trimWhitespace = (input) => {
  if (!input || typeof input !== 'string') return '';
  return input.trim().replace(/\s+/g, ' ');
};

/**
 * تبدیل نام فایل به فرمت امن
 * 
 * @param {string} filename - نام فایل
 * @returns {string} نام فایل امن
 */
export const sanitizeFilename = (filename) => {
  if (!filename || typeof filename !== 'string') return 'file';
  
  // حذف کاراکترهای خطرناک
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.+/g, '.')
    .replace(/_+/g, '_')
    .toLowerCase();
};

/**
 * بررسی نوع فایل مجاز
 * 
 * @param {string} filename - نام فایل
 * @param {string[]} allowedTypes - پسوندهای مجاز
 * @returns {boolean} مجاز یا غیرمجاز
 */
export const isFileTypeAllowed = (filename, allowedTypes = ['jpg', 'jpeg', 'png', 'gif', 'pdf']) => {
  if (!filename || typeof filename !== 'string') return false;
  
  const extension = filename.split('.').pop()?.toLowerCase();
  return extension ? allowedTypes.includes(extension) : false;
};

/**
 * بررسی حجم فایل
 * 
 * @param {number} fileSize - حجم فایل به بایت
 * @param {number} maxSize - حداکثر حجم مجاز به مگابایت
 * @returns {boolean} مجاز یا غیرمجاز
 */
export const isFileSizeValid = (fileSize, maxSize = 5) => {
  const maxSizeInBytes = maxSize * 1024 * 1024; // تبدیل MB به Byte
  return fileSize <= maxSizeInBytes;
};

/**
 * پاک‌سازی شیء JSON (حذف کلیدهای خطرناک)
 * 
 * @param {object} obj - شیء ورودی
 * @param {string[]} dangerousKeys - کلیدهای خطرناک
 * @returns {object} شیء پاک‌سازی شده
 */
export const sanitizeObject = (obj, dangerousKeys = ['__proto__', 'constructor', 'prototype']) => {
  if (!obj || typeof obj !== 'object') return {};
  
  const cleaned = {};
  
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && !dangerousKeys.includes(key)) {
      if (typeof obj[key] === 'string') {
        cleaned[key] = sanitizeHTML(obj[key]);
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        cleaned[key] = sanitizeObject(obj[key], dangerousKeys);
      } else {
        cleaned[key] = obj[key];
      }
    }
  }
  
  return cleaned;
};

/**
 * اعتبارسنجی توکن (فرمت ساده)
 * 
 * @param {string} token - توکن
 * @returns {boolean} معتبر یا نامعتبر
 */
export const validateToken = (token) => {
  if (!token || typeof token !== 'string') return false;
  
  // بررسی فرمت Bearer Token
  const tokenRegex = /^[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*$/;
  return tokenRegex.test(token);
};

/**
 * رمزنگاری ساده متن (Base64 - فقط برای مخفی‌سازی، نه امنیت)
 * 
 * @param {string} text - متن ورودی
 * @returns {string} متن رمزنگاری شده
 */
export const encodeBase64 = (text) => {
  if (typeof window !== 'undefined') {
    return btoa(unescape(encodeURIComponent(text)));
  }
  return Buffer.from(text).toString('base64');
};

/**
 * رمزگشایی Base64
 * 
 * @param {string} encodedText - متن رمزنگاری شده
 * @returns {string} متن رمزگشایی شده
 */
export const decodeBase64 = (encodedText) => {
  try {
    if (typeof window !== 'undefined') {
      return decodeURIComponent(escape(atob(encodedText)));
    }
    return Buffer.from(encodedText, 'base64').toString('utf-8');
  } catch (e) {
    console.error('خطا در رمزگشایی:', e);
    return '';
  }
};

/**
 * ماسک کردن اطلاعات حساس (مثل شماره کارت)
 * 
 * @param {string} text - متن ورودی
 * @param {number} visibleChars - تعداد کاراکترهای قابل مشاهده از ابتدا و انتها
 * @returns {string} متن ماسک شده
 */
export const maskSensitiveData = (text, visibleChars = 4) => {
  if (!text || typeof text !== 'string' || text.length <= visibleChars * 2) {
    return text;
  }
  
  const start = text.slice(0, visibleChars);
  const end = text.slice(-visibleChars);
  const middle = '*'.repeat(text.length - visibleChars * 2);
  
  return `${start}${middle}${end}`;
};

export default {
  sanitizeHTML,
  sanitizeURL,
  validateEmail,
  validateIranianPhone,
  validateNationalCode,
  sanitizeSQL,
  validatePasswordStrength,
  limitLength,
  trimWhitespace,
  sanitizeFilename,
  isFileTypeAllowed,
  isFileSizeValid,
  sanitizeObject,
  validateToken,
  encodeBase64,
  decodeBase64,
  maskSensitiveData,
};






