'use client';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/shadcn/pagination';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

function CustomPagination({ pages }) {
  const links = pages?.links || [];
  const searchParams = useSearchParams();

  const currentPage = parseInt(searchParams.get('page') || '1');

  const updatePageParam = newPage => {
    const currentParams = new URLSearchParams(window.location.search);
    const classValues = [];
    const looseValues = [];
    const keyValueParams = [];

    for (const [key, val] of currentParams.entries()) {
      if (/^class\[\d+\]$/.test(key)) {
        classValues.push(val);
      } else if (val === '') {
        looseValues.push(key);
      } else if (key !== 'page') {
        keyValueParams.push(`${key}=${val}`);
      }
    }

    if (newPage !== 1) {
      keyValueParams.push(`page=${newPage}`);
    }

    const newParams = [
      ...keyValueParams,
      ...classValues.map((val, idx) => `class[${idx}]=${val}`),
      ...looseValues,
    ];

    const newUrl = `${window.location.pathname}?${newParams.join('&')}`;
    window.history.pushState({}, '', newUrl);

    // اگر لازم است که رفرش یا fetch شود، اینجا هندل شود
  };

  const internalLinks = links.filter(
    item => item.label !== '&laquo; قبلی' && item.label !== 'بعدی &raquo;',
  );

  const renderLinks = () => {
    const total = internalLinks.length;
    const current = currentPage;

    if (total <= 6) {
      return internalLinks.map((item, index) => (
        <PaginationItem key={index}>
          <PaginationLink
            isActive={item.active}
            onClick={() => updatePageParam(index + 1)}
            className={cn(
              'flex-center h-[32px] w-[32px] cursor-pointer rounded-[8px] border-[1.5px] border-[#D1D5DB] text-[14px]',
              item.active
                ? 'bg-brand-primary hover:bg-brand-primary border-[0px] text-white hover:text-white'
                : 'text-txt-900 hover:text-txt-900 bg-white hover:bg-white',
            )}
          >
            {item.label}
          </PaginationLink>
        </PaginationItem>
      ));
    }

    // وقتی صفحات > 6 باشه
    let pagesToShow = [];

    // همیشه صفحه اول
    pagesToShow.push(1);

    // دو تا قبل و دو تا بعد از صفحه فعال
    for (let i = current - 2; i <= current + 2; i++) {
      if (i > 1 && i < total) {
        pagesToShow.push(i);
      }
    }

    // همیشه صفحه آخر
    pagesToShow.push(total);

    // حذف تکراری و مرتب‌سازی
    pagesToShow = [...new Set(pagesToShow)].sort((a, b) => a - b);

    const items = [];

    for (let i = 0; i < pagesToShow.length; i++) {
      const page = pagesToShow[i];

      // فاصله بیشتر از 1 → سه نقطه
      if (i > 0 && page - pagesToShow[i - 1] > 1) {
        items.push(
          <PaginationItem key={`ellipsis-${i}`}>
            <PaginationEllipsis className="h-[32px] w-[32px] rounded-[8px] border-[1.5px] border-[#D1D5DB] bg-white" />
          </PaginationItem>,
        );
      }

      // خود صفحه
      items.push(
        <PaginationItem key={page}>
          <PaginationLink
            isActive={page === current}
            onClick={() => updatePageParam(page)}
            className={cn(
              'flex-center h-[32px] w-[32px] cursor-pointer rounded-[8px] border-[1.5px] border-[#D1D5DB] text-[14px]',
              page === current
                ? 'bg-brand-primary hover:bg-brand-primary border-[0px] text-white hover:text-white'
                : 'text-txt-900 hover:text-txt-900 bg-white hover:bg-white',
            )}
          >
            {page}
          </PaginationLink>
        </PaginationItem>,
      );
    }

    return items;
  };

  return (
    <Pagination className="dir-ltr col-span-1 mt-[10px] lg:col-span-2 xl:col-span-3">
      <PaginationContent>
        <PaginationItem>
          <PaginationNext
            onClick={() => (currentPage > 1 ? updatePageParam(Math.max(currentPage - 1, 1)) : null)}
            className="flex-center h-[32px] w-[32px] cursor-pointer rounded-[8px] border-[1.5px] border-[#D1D5DB] bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </PaginationNext>
        </PaginationItem>

        {renderLinks()}

        <PaginationItem>
          <PaginationPrevious
            onClick={() =>
              currentPage < internalLinks.length ? updatePageParam(currentPage + 1) : null
            }
            className="flex-center h-[32px] w-[32px] cursor-pointer rounded-[8px] border-[1.5px] border-[#D1D5DB] bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </PaginationPrevious>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export default CustomPagination;
