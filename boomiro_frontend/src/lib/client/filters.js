export function buildFilters(paramsObj, keyMap = {}) {
  const filters = {};

  for (const key in paramsObj) {
    let value = paramsObj[key];
    const mappedKey = keyMap[key] || key;

    if (value === '') {
      const looseKey = keyMap.loose || 'loose';
      if (!filters[looseKey]) filters[looseKey] = [];
      filters[looseKey].push(mappedKey);
      continue;
    }

    if (['rooms', 'beds'].includes(key)) value = Number(value);

    if (key === 'zone_type') {
      try {
        value = JSON.parse(value);
      } catch {
        value = [];
      }
    }

    if (key === 'instant_reserve') {
      value = value === '1';
    }

    const classMatch = key.match(/^class\[\d+\]$/);
    if (classMatch) {
      const classKey = keyMap.class || 'class';
      if (!filters[classKey]) filters[classKey] = [];
      filters[classKey].push(value);
      continue;
    }

    filters[mappedKey] = value;
  }

  const pageKey = keyMap.page || 'page';
  if (!filters[pageKey]) {
    filters[pageKey] = 1;
  } else {
    filters[pageKey] = Number(filters[pageKey]);
  }

  return filters;
}
