'use client';

import { useState } from 'react';
import Icon from '@/components/ui/icon';
import { 
  TicketIconV2, 
  CardIconV2, 
  UsersIcon, 
  MessagesIcon,
  ReceiptIcon,
  InfoCircleIcon 
} from '@/icons';

export default function FAQCategories() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    {
      id: 'all',
      title: 'همه سوالات',
      icon: InfoCircleIcon,
      count: 25,
      color: 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    },
    {
      id: 'booking',
      title: 'رزرو و بوکینگ',
      icon: TicketIconV2,
      count: 8,
      color: 'bg-blue-100 text-blue-700 hover:bg-blue-200'
    },
    {
      id: 'payment',
      title: 'پرداخت',
      icon: CardIconV2,
      count: 5,
      color: 'bg-green-100 text-green-700 hover:bg-green-200'
    },
    {
      id: 'accommodation',
      title: 'اقامتگاه',
      icon: UsersIcon,
      count: 6,
      color: 'bg-purple-100 text-purple-700 hover:bg-purple-200'
    },
    {
      id: 'support',
      title: 'پشتیبانی',
      icon: MessagesIcon,
      count: 4,
      color: 'bg-orange-100 text-orange-700 hover:bg-orange-200'
    },
    {
      id: 'insurance',
      title: 'بیمه و قوانین',
      icon: ReceiptIcon,
      count: 2,
      color: 'bg-red-100 text-red-700 hover:bg-red-200'
    }
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-txt-900 mb-2">
          دسته‌بندی سوالات
        </h3>
        <p className="text-txt-600">
          سوالات را بر اساس موضوع مورد نظر خود فیلتر کنید
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`
              p-6 rounded-xl border-2 transition-all duration-200 text-center group
              ${selectedCategory === category.id 
                ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' 
                : 'border-gray-200 hover:border-gray-300'
              }
              ${category.color}
            `}
          >
            <div className="flex flex-col items-center space-y-3">
              <div className={`
                p-3 rounded-full transition-colors duration-200
                ${selectedCategory === category.id 
                  ? 'bg-brand-primary text-white' 
                  : 'bg-white/80 group-hover:bg-white'
                }
              `}>
                <Icon name={category.icon} className="icon-24" />
              </div>
              
              <div>
                <h4 className="font-semibold text-sm mb-1">
                  {category.title}
                </h4>
                <span className="text-xs opacity-75">
                  {category.count} سوال
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Selected category info */}
      {selectedCategory !== 'all' && (
        <div className="mt-8 p-4 bg-brand-primary/5 rounded-lg border border-brand-primary/20">
          <p className="text-center text-brand-primary">
            در حال نمایش سوالات دسته‌بندی: 
            <span className="font-semibold mr-2">
              {categories.find(cat => cat.id === selectedCategory)?.title}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
