'use server';

import http from '@/app/api/axiosInstance';

export const getAccommodations = async filters => {
  console.log('FILTERS :', filters);
  try {
    const response = await http({
      url: '/accommodations/search',
      method: 'POST',
      data: filters,
    });

    if (response.data) {
      return { accomRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching accommodations :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اقامتگاه‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accomErr: errObj };
  }
};
export const getAccommodationsSingle = async (id, headers) => {
  try {
    const response = await http({
      url: `/accommodations/${id}`,
      method: 'GET',
      headers,
    });

    if (response.data.data) {
      return { accomSingleRes: response.data.data };
    }
  } catch (err) {
    console.log('Error fetching accom single data :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اطلاعات اقامتگاه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accomSingleErr: errObj };
  }
};

export const getAccommodationsFilters = async () => {
  try {
    const response = await http({
      url: '/accommodations/filters',
      method: 'GET',
    });
    if (response.data) {
      return { accomFiltersRes: response.data };
    }
  } catch (err) {
    console.log('Error fethching accommodations filters :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت فیلترها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accomFiltersErr: errObj };
  }
};

export const getLastMinuteDiscounts = async () => {
  try {
    const response = await http({
      url: '/last-minute-discounts',
      method: 'GET',
    });
    if (response.data) {
      return { lastMinutesRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching last minute discounts :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت تخفیفات لحظه آخر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { lastMinutesErr: errObj };
  }
};

export const getLastReservedData = async token => {
  try {
    const response = await http({
      url: '/accommodation-steps/start',
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { lastRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching the last reservations data :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت آخرین رزروها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { lastErr: errObj };
  }
};

export const addAccommodation = async (token, id, step, bodyData, customHeaders = {}) => {
  console.log('========== addAccommodation Function ==========');
  console.log('Step:', step);
  console.log('ID:', id);
  console.log('BODY DATA TYPE:', bodyData instanceof FormData ? 'FormData' : typeof bodyData);

  if (bodyData instanceof FormData) {
    console.log('FormData entries:');
    for (let [key, value] of bodyData.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: [File: ${value.name}, ${value.size} bytes]`);
      } else {
        console.log(`  ${key}: ${value}`);
      }
    }
  } else {
    console.log('BODY DATA :', bodyData);
  }
  console.log('==============================================');

  try {
    const response = await http({
      url: `/accommodation-steps/${id}/step${step}`,
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}`, ...customHeaders },
    });

    if (response.data) {
      return { addAccomRes: response.data };
    }
  } catch (err) {
    console.log(`Error fetching accommodations add step ${step} :`, err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        `خطا در افزودن اقامتگاه - مرحله ${step}`,
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { addAccomErr: errObj };
  }
};

export const getAddedAccommodationInfo = async (token, id) => {
  try {
    const response = await http({
      url: `/accommodation/${id}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { addedAccomRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching added accommodation info :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اطلاعات اقامتگاه افزوده شده',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { addedAccomErr: errObj };
  }
};

export const getAccommodationRules = async () => {
  try {
    const response = await http({
      url: '/accommodation-lists/accommodation/cancellation-policies',
      method: 'GET',
    });

    if (response.data) {
      return { rulesRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching cancelation rules :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت قوانین لغو',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { rulesErr: errObj };
  }
};
export const accommodationToggleActive = async (id, token) => {
  try {
    const response = await http({
      url: `/boombaan/accommodations/${id}/toggle-status`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      console.log('RESPONSE TOGGLE :', response.data);
      return { toggleRes: response.data };
    }
  } catch (err) {
    console.log('Error toggling the accommodaiton :', err);
    return { toggleErr: err.response.data.message || 'خطا در تغییر وضعیت اقامتگاه !' };
  }
};
export const accommodationDelete = async (id, token) => {
  try {
    const response = await http({
      url: `/boombaan/accommodations/delete/${id}/`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { accomDelRes: response.data };
    }
  } catch (err) {
    return { accomDelErr: err.response?.data?.message || 'خطا در حذف اقامتگاه !' };
  }
};
