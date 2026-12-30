export const updateUrlParamsSingleValue = (key, value, checked) => {
  const currentSearch = window.location.search;
  const params = new URLSearchParams(currentSearch);

  const rawParams = [];

  // پاک کردن page
  params.delete('page');

  // حذف همه class[...] و key مورد نظر
  for (const [k, v] of params.entries()) {
    if (k.match(/^class\[\d+\]$/) || k === key) continue;
    rawParams.push(`${k}=${v}`); // بدون encode
  }

  // اضافه کردن مقدار جدید اگه چک بود
  if (checked) {
    rawParams.push(`${key}=${value}`);
  }

  // بازسازی class[n] دستی بدون encode
  const classValues = Array.from(params.entries())
    .filter(([k]) => k.match(/^class\[\d+\]$/))
    .map(([, v]) => v);

  classValues.forEach((val, idx) => {
    rawParams.push(`class[${idx}]=${val}`);
  });

  const finalQuery = rawParams.join('&');
  const finalUrl = `${window.location.pathname}?${finalQuery}`;

  // تغییر URL بدون رفرش و بدون encode
  window.history.pushState({}, '', finalUrl);
};

export const updateUrlParamswithIndexValues = (value, checked) => {
  const currentParams = new URLSearchParams(window.location.search);

  const currentValues = Array.from(currentParams.entries())
    .filter(([key]) => key.startsWith('class['))
    .map(([, val]) => val);

  let updatedValues = checked
    ? currentValues.includes(value)
      ? currentValues
      : [...currentValues, value]
    : currentValues.filter(val => val !== value);

  const otherParams = Array.from(currentParams.entries())
    .filter(([key]) => !key.startsWith('class[') && key !== 'page')
    .map(([key, val]) => `${key}=${val}`);

  const classParams = updatedValues.map((val, idx) => `class[${idx}]=${val}`);
  const newQueryString = [...otherParams, ...classParams].join('&');

  const newUrl = `${window.location.pathname}?${newQueryString}`;
  window.history.pushState({}, '', newUrl);
};

export const updateUrlParamsOnlyValue = (value, checked) => {
  const currentParams = new URLSearchParams(window.location.search);
  const classValues = [];
  const looseValues = [];
  const keyValueParams = [];

  for (const [key, val] of currentParams.entries()) {
    if (key === 'page') continue;
    if (/^class\[\d+\]$/.test(key)) {
      classValues.push(val);
    } else if (val === '') {
      if (key !== value) looseValues.push(key);
    } else {
      keyValueParams.push(`${key}=${val}`);
    }
  }

  if (checked && !looseValues.includes(value)) {
    looseValues.push(value);
  }

  const newParams = [
    ...keyValueParams,
    ...classValues.map((val, i) => `class[${i}]=${val}`),
    ...looseValues,
  ];

  const newUrl = `${window.location.pathname}?${newParams.join('&')}`;
  window.history.pushState({}, '', newUrl);
};

export const updateUrlParamsArrayValue = (key, value, checked) => {
  const currentParams = new URLSearchParams(window.location.search);
  const classValues = [];
  const keyValueParams = [];
  const looseValues = [];

  for (const [k, v] of currentParams.entries()) {
    if (k === 'page') continue;
    if (/^class\[\d+\]$/.test(k)) {
      classValues.push(v);
    } else if (v === '') {
      looseValues.push(k);
    } else if (k !== key) {
      keyValueParams.push(`${k}=${v}`);
    }
  }

  let currentArray = [];
  try {
    const raw = currentParams.get(key);
    if (raw) {
      currentArray = JSON.parse(raw);
    }
  } catch {
    currentArray = [];
  }

  if (checked) {
    if (!currentArray.includes(value)) {
      currentArray.push(value);
    }
  } else {
    currentArray = currentArray.filter(v => v !== value);
  }

  if (currentArray.length > 0) {
    keyValueParams.push(`${key}=${JSON.stringify(currentArray)}`);
  }

  const newParams = [...keyValueParams];
  classValues.forEach((val, i) => {
    newParams.push(`class[${i}]=${val}`);
  });
  looseValues.forEach(v => {
    newParams.push(v);
  });

  window.history.pushState({}, '', `${window.location.pathname}?${newParams.join('&')}`);
};

export const updateMinMaxPriceInUrl = (min, max) => {
  const currentParams = new URLSearchParams(window.location.search);
  const classValues = [];
  const looseValues = [];
  const keyValueParams = [];

  for (const [key, val] of currentParams.entries()) {
    if (key === 'page') continue;
    if (/^class\[\d+\]$/.test(key)) {
      classValues.push(val);
    } else if (val === '') {
      looseValues.push(key);
    } else if (key !== 'min_price' && key !== 'max_price') {
      keyValueParams.push(`${key}=${val}`);
    }
  }

  keyValueParams.push(`min_price=${min}`);
  keyValueParams.push(`max_price=${max}`);

  const newParams = [
    ...keyValueParams,
    ...classValues.map((val, idx) => `class[${idx}]=${val}`),
    ...looseValues,
  ];

  const newUrl = `${window.location.pathname}?${newParams.join('&')}`;
  window.history.pushState({}, '', newUrl);
};

export function removeUrlKeys(keys = []) {
  const searchParams = new URLSearchParams(window.location.search);

  keys.forEach(key => {
    searchParams.delete(key);
  });

  const newUrl =
    window.location.pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');

  window.history.pushState({}, '', newUrl);
}
