'use server';

import http from '@/app/api/axiosInstance';

const toErr = (err, fallback) => ({
  message:
    err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || fallback,
  status: err?.response?.status,
  data: err?.response?.data,
});

export const getBlogLanding = async (params = {}) => {
  try {
    const response = await http({ url: '/blog/landing', method: 'GET', params });
    if (response.data) {
      return { landingRes: response.data.data };
    }
  } catch (err) {
    console.log('Error fetching blog landing :', err);
    return { landingErr: toErr(err, 'خطا در دریافت مطالب بلاگ') };
  }
};

export const getBlogPosts = async (params = {}) => {
  try {
    const response = await http({ url: '/blog/posts', method: 'GET', params });
    if (response.data) {
      return { postsRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching blog posts :', err);
    return { postsErr: toErr(err, 'خطا در دریافت مطالب بلاگ') };
  }
};

export const searchBlogPosts = async (params = {}) => {
  try {
    const response = await http({ url: '/blog/posts/search', method: 'GET', params });
    if (response.data) {
      return { searchRes: response.data };
    }
  } catch (err) {
    console.log('Error searching blog posts :', err);
    return { searchErr: toErr(err, 'خطا در جستجوی مطالب بلاگ') };
  }
};

export const getBlogPost = async (slugOrId, params = {}) => {
  try {
    const response = await http({ url: `/blog/posts/${slugOrId}`, method: 'GET', params });
    if (response.data) {
      return { postRes: response.data.data };
    }
  } catch (err) {
    console.log('Error fetching blog post :', err);
    return { postErr: toErr(err, 'خطا در دریافت مطلب') };
  }
};

export const getBlogCategories = async () => {
  try {
    const response = await http({ url: '/blog/categories', method: 'GET' });
    if (response.data) {
      return { categoriesRes: response.data.data };
    }
  } catch (err) {
    console.log('Error fetching blog categories :', err);
    return { categoriesErr: toErr(err, 'خطا در دریافت دسته‌بندی‌ها') };
  }
};
