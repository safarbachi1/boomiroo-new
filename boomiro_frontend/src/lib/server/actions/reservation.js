'use server';
import http from '@/app/api/axiosInstance';
import { getToken } from './cookies';

export const calculatePriceAccom = async bodyData => {
  try {
    const response = await http({
      url: '/invoice',
      method: 'POST',
      data: bodyData,
    });
    if (response.data) {
      return { calcRes: response.data };
    }
  } catch (err) {
    console.log('Error calculations :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در محاسبه قیمت',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { calcErr: errObj };
  }
};

export const sendReserveInfoAccommodations = async (bodyData, token) => {
  try {
    const response = await http({
      url: '/check-availability',
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data) {
      return { reserveRes: response.data };
    }
  } catch (err) {
    console.log('Error sending reservation info :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در بررسی در دسترس بودن',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { reserveErr: errObj };
  }
};
export const sendReserveInfoTours = async (bodyData, token) => {
  try {
    const response = await http({
      url: '/Tour/check-availability',
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('response :', response);

    console.log('response.data :', response.data);

    if (response.data) {
      return { reserveRes: response.data };
    }
  } catch (err) {
    console.log('Error sending reservation info :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در بررسی در دسترس بودن تور',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { reserveErr: errObj };
  }
};
export const sendPassengersInformations = async (bodyData, token) => {
  console.log('[sendPassengersInformations] payload:', JSON.stringify(bodyData, null, 2));
  console.log('[sendPassengersInformations] token present:', Boolean(token));

  try {
    const response = await http({
      url: '/reservations/passenger',
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log('[sendPassengersInformations] success:', JSON.stringify(response.data, null, 2));

    if (response.data) {
      return { accomRes: response.data };
    }
  } catch (err) {
    console.error('[sendPassengersInformations] failed:', {
      status: err?.response?.status,
      data: err?.response?.data,
      message: err?.message,
    });
    const errMessage =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      (typeof err?.response?.data === 'string' ? err.response.data : null) ||
      err?.message ||
      'خطا در ارسال اطلاعات مسافران';
    return { accomErr: errMessage };
  }
};
export const getPriceNights = async endpoint => {
  try {
    const response = await http({
      url: `/nights?${endpoint}`,
      method: 'GET',
    });

    if (response.data) {
      return { priceRes: response.data };
    }
  } catch (err) {
    console.log('Error getting price nights :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت قیمت',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { priceErr: errObj };
  }
};
export const cancelReservationAccommodation = async (id, token) => {
  try {
    const response = await http({
      url: `/accommodation/reservation/${id}/cancel`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data) {
      return { cancelRes: response.data };
    }
  } catch (err) {
    console.log('Error canceling the reservation : ', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در لغو رزرو اقامتگاه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { cancelErr: errObj };
  }
};
export const cancelReservationTours = async (id, token) => {
  try {
    const response = await http({
      url: `/Tour/reservation/${id}/cancel`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data) {
      return { cancelRes: response.data };
    }
  } catch (err) {
    console.log('Error canceling the reservation : ', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در لغو رزرو تور',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { cancelErr: errObj };
  }
};
export const payReservation = async (type, bodyData, token) => {
  const urlMap = {
    tour: '/Tour/reservations/payment',
    pay_down_accommodation: '/accommodation/pay-down-payment',
    pay_down_tour: '/Tour/pay-down-payment',
  };

  const url = urlMap[type] || '/reservations/payment';

  try {
    const response = await http({
      url, // ✅ use url from urlMap
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { payRes: response.data };
    }
    // if (response.data.ok === false) {
    //   console.log('RESPONSE ERROR :', response.data.error);

    //   throw new Error(response.data.error?.[0] || 'پرداخت ناموفق!');
    // }
  } catch (err) {
    console.log('Error paying reservation :', err);
    let message = 'مشکلی در برقراری ارتباط با سرور پیش آمده است. لطفا دوباره تلاش کنید.';
    console.log('ERRRRR :', err.data);
    console.log('ERR MESSSG :', err.message);
    console.log('ERRRRHAIRIAHR :', err.response.data);

    if (err.response?.data) {
      message =
        err.response.data.error ||
        err.response.data.error?.message ||
        JSON.stringify(err.response.data);
    } else if (err.message) {
      message = err.message;
    }

    return { payErr: message };
  }
};

export const getAccommodationReservationStatus = async (code, token) => {
  const url = `/accommodation/reservation-status/${code}`;
  console.log('[getAccommodationReservationStatus] request', {
    url,
    code,
    hasToken: Boolean(token),
    tokenLen: token?.length ?? 0,
  });

  try {
    const response = await http({
      url,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log('[getAccommodationReservationStatus] response', {
      httpStatus: response?.status,
      dataType: typeof response?.data,
      keys: response?.data && typeof response.data === 'object' ? Object.keys(response.data) : null,
      nestedDataKeys:
        response?.data?.data && typeof response.data.data === 'object'
          ? Object.keys(response.data.data)
          : null,
      status: response?.data?.status ?? response?.data?.data?.status,
      payloadPreview: JSON.stringify(response?.data)?.slice(0, 1200),
    });
    if (response.data) {
      return { statRes: response.data };
    }
    console.warn('[getAccommodationReservationStatus] empty response.data');
  } catch (err) {
    console.error('[getAccommodationReservationStatus] failed', {
      url,
      code,
      message: err?.message,
      httpStatus: err?.response?.status,
      responseData: err?.response?.data,
      codeAxios: err?.code,
    });
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت وضعیت رزرو اقامتگاه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { statErr: errObj };
  }
};

export const sendTourPassengerInformations = async (bodyData, token) => {
  console.log('[sendTourPassengerInformations] payload:', JSON.stringify(bodyData, null, 2));
  console.log('[sendTourPassengerInformations] token present:', Boolean(token));

  try {
    const response = await http({
      url: '/Tour/reservations/passenger',
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log('[sendTourPassengerInformations] success:', JSON.stringify(response.data, null, 2));

    if (response.data) {
      return { tourRes: response.data };
    }
  } catch (err) {
    console.error('[sendTourPassengerInformations] failed:', {
      status: err?.response?.status,
      data: err?.response?.data,
      message: err?.message,
    });
    const errMessage =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      (typeof err?.response?.data === 'string' ? err.response.data : null) ||
      err?.message ||
      'خطا در ارسال اطلاعات مسافران';
    return { tourErr: errMessage };
  }
};
export const getTourReservationStatus = async (code, token) => {
  try {
    const response = await http({
      url: `/Tour/reservation-status/${code}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (response.data) {
      return { statRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching status :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت وضعیت رزرو تور',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { statErr: errObj };
  }
};
