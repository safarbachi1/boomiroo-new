'use client';

import { useState } from 'react';
import { SearchIcon } from '@/icons';
import Icon from '@/components/ui/icon';
import { Input } from '@/components/ui/shadcn/input';

export default function FAQSearch() {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search functionality here
    console.log('Searching for:', searchTerm);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-txt-900 mb-4">
          چه چیزی دنبال می‌کنید؟
        </h2>
        <p className="text-txt-600 text-lg">
          سوال خود را جستجو کنید یا از دسته‌بندی‌های زیر استفاده کنید
        </p>
      </div>
      
      <form onSubmit={handleSearch} className="relative">
        <div className="flex items-center bg-white rounded-xl border border-input shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
          <Input
            type="text"
            placeholder="سوال خود را اینجا بنویسید..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 border-0 shadow-none text-lg placeholder:text-txt-400 focus-visible:ring-0 focus-visible:border-0"
          />
          <button
            type="submit"
            className="bg-brand-primary text-white p-3 rounded-lg hover:bg-brand-600 transition-colors duration-200 flex-shrink-0 ml-2"
          >
            <Icon name={SearchIcon} className="icon-20" />
          </button>
        </div>
      </form>

      {/* Popular searches */}
      <div className="mt-6 text-center">
        <p className="text-sm text-txt-500 mb-3">جستجوهای پرطرفدار:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {[
            'رزرو تور',
            'لغو رزرو', 
            'روش پرداخت',
            'بیمه سفر',
            'تخفیف گروهی',
            'اقامتگاه'
          ].map((tag, index) => (
            <button
              key={index}
              onClick={() => setSearchTerm(tag)}
              className="px-4 py-2 bg-gray-100 text-txt-600 rounded-full text-sm hover:bg-brand-primary/10 hover:text-brand-primary transition-colors duration-200"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
