'use server';
import http from '@/app/api/axiosInstance';

export const toggleFavorites = async (endpoint, token, bodyData) => {
  try {
    const response = await http({
      url: `/favorites/${endpoint}`,
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data) {
      return { submitRes: response.data };
    }
  } catch (err) {
    console.log('Error adding item to favorites :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در افزودن به علاقه‌مندی‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { submitErr: errObj };
  }
};

export const getAllProvinces = async () => {
  try {
    const response = await http({
      url: '/provinces',
      method: 'GET',
    });
    if (response.data.data) {
      return { provinceRes: response.data.data };
    }
  } catch (err) {
    console.log('Error fetching provinces :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت استان‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { provinceErr: errObj };
  }
};
export const getAllCities = async id => {
  const endpoint = id ? `?province_id=${id}` : '';
  try {
    const response = await http({
      url: `/cities${endpoint}`,
      method: 'GET',
    });
    if (response.data.data) {
      return { citiesRes: response.data.data };
    }
  } catch (err) {
    console.log('Error fetching cities :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت شهرها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { citiesErr: errObj };
  }
};

export const getAllVillages = async (token, id) => {
  try {
    const response = await http({
      url: `/accommodation-lists/villages/${id}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { villagesRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching vilages :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت روستاها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { villagesErr: errObj };
  }
};
export const getProvinceStats = async () => {
  try {
    const response = await http({
      url: '/stats/provinces',
      method: 'GET',
    });
    if (response.data) {
      return { statRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching provinces :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت آمار استان‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { statErr: errObj };
  }
};

export const getBanner = async (type, position, target_id, target_type, trip_type) => {
  try {
    const endpoint =
      target_id && target_type ? `&target_id=${target_id}&target_type=${target_type}` : '';

    const tour_trip_type_endpoint = trip_type ? `&trip_type=${trip_type}` : '';

    const position_endpoint = position ? `&position=${position}` : '';

    const response = await http({
      url: `/banners?type=${type}${tour_trip_type_endpoint}${position_endpoint}${endpoint}`,
      method: 'GET',
    });
    if (response.data.data) {
      return { bannerRes: response.data.data };
    }
  } catch (err) {
    console.log('Error fetching banner :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت بنر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { bannerErr: errObj };
  }
};
export const getFaqs = async () => {
  try {
    const response = await http({});
  } catch (err) {
    console.log('Error fetching FAQS :', err);
  }
};

export const applyGiftCode = async (token, code) => {
  try {
    const response = await http({
      url: '/gift-codes/apply',
      method: 'POST',
      data: { code },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { giftRes: response.data };
    }
  } catch (err) {
    console.log('Error applying gift code :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در اعمال کد هدیه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { giftErr: errObj };
  }
};
export const getAccomTypes = async token => {
  try {
    const response = await http({
      url: '/accommodation-lists/accommodation-types',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { accomTypesRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching accom types :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت انواع اقامتگاه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accomTypesErr: errObj };
  }
};
export const getAccomSpaces = async token => {
  try {
    const response = await http({
      url: '/accommodation-lists/space-types',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { accomSpacesRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching accom spaces :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت فضاهای اقامتگاه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accomSpacesErr: errObj };
  }
};
export const getAccomAreas = async token => {
  try {
    const response = await http({
      url: '/accommodation-lists/area-types',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { accomAreasRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching accom spaces :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت نواحی اقامتگاه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accomAreasErr: errObj };
  }
};
export const getAccomPermits = async token => {
  try {
    const response = await http({
      url: '/accommodation-lists/permit-types',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { accomPermitsRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching accom spaces :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت مجوزهای اقامتگاه',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accomPermitsErr: errObj };
  }
};

export const getSleepingSpaceTypes = async token => {
  try {
    const response = await http({
      url: 'accommodation-lists/sleeping-space-types',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { sleepingSpaceTypesRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching sleeping space types :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت انواع فضای خواب',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { sleepingSpaceTypesErr: errObj };
  }
};

export const getFacilities = async token => {
  try {
    const response = await http({
      url: '/accommodation-lists/facilities',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { facilitiesRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching facilities :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت امکانات',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { facilitiesErr: errObj };
  }
};
export const getFooterLinks = async () => {
  try {
    const response = await http({
      url: '/footer',
      method: 'GET',
    });

    if (response.data) {
      return { footerRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching footer links :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت لینک‌های فوتر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { footerErr: errObj };
  }
};

export const getEducationLevels = async token => {
  try {
    const response = await http({
      url: '/passenger/educations',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { educationLevelsRes: response.data };
  } catch (err) {
    console.log('Error fetching education levels :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت سطوح تحصیلی',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { educationLevelsErr: errObj };
  }
};

export const getReligions = async token => {
  try {
    const response = await http({
      url: '/passenger/religions',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { religionsRes: response.data };
  } catch (err) {
    console.log('Error fetching religions :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت دین‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { religionsErr: errObj };
  }
};

export const getBeliefs = async token => {
  try {
    const response = await http({
      url: '/passenger/mazhabs',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { mazhabsRes: response.data };
  } catch (err) {
    console.log('Error fetching mazhabs :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت مذهب‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { mazhabsErr: errObj };
  }
};
export const getHomeSearchbarData = async () => {
  try {
    const response = await http({
      url: '/accommodations/home-search',
      method: 'GET',
    });

    if (response.data) {
      return { searchRes: response.data };
    }
  } catch (err) {
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اطلاعات',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { searchErr: errObj };
  }
};

export const getNoroozBanner = async () => {
  try {
    const response = await http({
      url: '/banners/norooz',
      method: 'GET',
    });

    if (response.data) {
      return { noroozBannerRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching norooz banner :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت بنر نوروزی',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { noroozBannerErr: errObj };
  }
};
