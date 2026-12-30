/**
 * 🔐 Hook امنیتی برای استفاده در کامپوننت‌های React
 * 
 * این hook امکان استفاده آسان از ابزارهای امنیتی را فراهم می‌کند
 */

import { useCallback, useState } from 'react';
import {
  sanitizeHTML,
  sanitizeURL,
  validateEmail,
  validateIranianPhone,
  validateNationalCode,
  validatePasswordStrength,
  limitLength,
  trimWhitespace,
  sanitizeFilename,
  isFileTypeAllowed,
  isFileSizeValid,
  maskSensitiveData,
} from '@/lib/security/sanitize';

export const useSecurity = () => {
  const [errors, setErrors] = useState({});

  /**
   * پاک‌سازی ورودی متنی
   */
  const sanitizeInput = useCallback((input, maxLength = 1000) => {
    const trimmed = trimWhitespace(input);
    const limited = limitLength(trimmed, maxLength);
    return sanitizeHTML(limited);
  }, []);

  /**
   * اعتبارسنجی فرم با قوانین مختلف
   */
  const validateForm = useCallback((formData, rules) => {
    const newErrors = {};
    
    Object.keys(rules).forEach((field) => {
      const value = formData[field];
      const fieldRules = rules[field];
      
      // بررسی required
      if (fieldRules.required && (!value || value.trim() === '')) {
        newErrors[field] = 'این فیلد الزامی است';
        return;
      }
      
      // بررسی email
      if (fieldRules.type === 'email' && value && !validateEmail(value)) {
        newErrors[field] = 'ایمیل نامعتبر است';
        return;
      }
      
      // بررسی phone
      if (fieldRules.type === 'phone' && value && !validateIranianPhone(value)) {
        newErrors[field] = 'شماره تلفن نامعتبر است';
        return;
      }
      
      // بررسی nationalCode
      if (fieldRules.type === 'nationalCode' && value && !validateNationalCode(value)) {
        newErrors[field] = 'کد ملی نامعتبر است';
        return;
      }
      
      // بررسی password
      if (fieldRules.type === 'password' && value) {
        const passwordResult = validatePasswordStrength(value);
        if (!passwordResult.isValid) {
          newErrors[field] = passwordResult.errors.join(', ');
          return;
        }
      }
      
      // بررسی minLength
      if (fieldRules.minLength && value && value.length < fieldRules.minLength) {
        newErrors[field] = `حداقل ${fieldRules.minLength} کاراکتر مجاز است`;
        return;
      }
      
      // بررسی maxLength
      if (fieldRules.maxLength && value && value.length > fieldRules.maxLength) {
        newErrors[field] = `حداکثر ${fieldRules.maxLength} کاراکتر مجاز است`;
        return;
      }
      
      // بررسی pattern
      if (fieldRules.pattern && value && !fieldRules.pattern.test(value)) {
        newErrors[field] = fieldRules.message || 'فرمت نامعتبر است';
        return;
      }
      
      // بررسی custom validator
      if (fieldRules.validator && typeof fieldRules.validator === 'function') {
        const customError = fieldRules.validator(value, formData);
        if (customError) {
          newErrors[field] = customError;
          return;
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, []);

  /**
   * اعتبارسنجی فایل آپلود
   */
  const validateFile = useCallback((file, options = {}) => {
    const {
      maxSize = 5, // MB
      allowedTypes = ['jpg', 'jpeg', 'png', 'gif', 'pdf'],
    } = options;
    
    const validationErrors = [];
    
    // بررسی وجود فایل
    if (!file) {
      validationErrors.push('فایلی انتخاب نشده است');
      return { isValid: false, errors: validationErrors };
    }
    
    // بررسی نوع فایل
    if (!isFileTypeAllowed(file.name, allowedTypes)) {
      validationErrors.push(`فرمت فایل باید یکی از موارد زیر باشد: ${allowedTypes.join(', ')}`);
    }
    
    // بررسی حجم فایل
    if (!isFileSizeValid(file.size, maxSize)) {
      validationErrors.push(`حجم فایل نباید بیشتر از ${maxSize} مگابایت باشد`);
    }
    
    return {
      isValid: validationErrors.length === 0,
      errors: validationErrors,
      sanitizedFilename: sanitizeFilename(file.name),
    };
  }, []);

  /**
   * پاک‌سازی URL قبل از استفاده
   */
  const sanitizeURLSafe = useCallback((url) => {
    return sanitizeURL(url);
  }, []);

  /**
   * ماسک کردن داده‌های حساس برای نمایش
   */
  const maskData = useCallback((data, visibleChars = 4) => {
    return maskSensitiveData(data, visibleChars);
  }, []);

  /**
   * پاک‌سازی تمام فیلدهای یک فرم
   */
  const sanitizeFormData = useCallback((formData) => {
    const sanitized = {};
    
    Object.keys(formData).forEach((key) => {
      const value = formData[key];
      
      if (typeof value === 'string') {
        sanitized[key] = sanitizeInput(value);
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map((item) => 
          typeof item === 'string' ? sanitizeInput(item) : item
        );
      } else {
        sanitized[key] = value;
      }
    });
    
    return sanitized;
  }, [sanitizeInput]);

  /**
   * بررسی قدرت رمز عبور
   */
  const checkPasswordStrength = useCallback((password) => {
    return validatePasswordStrength(password);
  }, []);

  /**
   * پاک کردن خطاهای فرم
   */
  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  /**
   * تنظیم خطای خاص برای یک فیلد
   */
  const setFieldError = useCallback((field, message) => {
    setErrors((prev) => ({
      ...prev,
      [field]: message,
    }));
  }, []);

  /**
   * حذف خطای یک فیلد خاص
   */
  const clearFieldError = useCallback((field) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  }, []);

  return {
    // State
    errors,
    
    // Functions
    sanitizeInput,
    validateForm,
    validateFile,
    sanitizeURLSafe,
    maskData,
    sanitizeFormData,
    checkPasswordStrength,
    
    // Error management
    clearErrors,
    setFieldError,
    clearFieldError,
  };
};

export default useSecurity;






