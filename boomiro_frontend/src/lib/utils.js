import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(...inputs));
}
export function groupByField(data, field) {
  return data?.reduce((acc, item) => {
    const value = item[field];

    if (!acc[value]) {
      acc[value] = {
        count: 0,
        items: [],
      };
    }

    acc[value].count += 1;
    acc[value].items.push(item);

    return acc;
  }, {});
}


