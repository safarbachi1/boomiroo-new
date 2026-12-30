import Icon from '@/components/ui/icon';
import { 
  TicketIconV2, 
  CardIconV2, 
  UsersIcon, 
  MessagesIcon,
  ReceiptIcon,
  InfoCircleIcon 
} from '@/icons';

export default function FAQCategoriesSSR() {
  const categories = [
    {
      id: 'all',
      title: 'همه سوالات',
      icon: InfoCircleIcon,
      count: 25,
      gradient: 'from-gray-400 to-gray-500',
      bgGradient: 'from-gray-100 to-gray-200',
      emoji: '📋'
    },
    {
      id: 'booking',
      title: 'رزرو و بوکینگ',
      icon: TicketIconV2,
      count: 8,
      gradient: 'from-blue-400 to-blue-500',
      bgGradient: 'from-blue-100 to-blue-200',
      emoji: '🎫'
    },
    {
      id: 'payment',
      title: 'پرداخت',
      icon: CardIconV2,
      count: 5,
      gradient: 'from-green-400 to-green-500',
      bgGradient: 'from-green-100 to-green-200',
      emoji: '💳'
    },
    {
      id: 'accommodation',
      title: 'اقامتگاه',
      icon: UsersIcon,
      count: 6,
      gradient: 'from-purple-400 to-purple-500',
      bgGradient: 'from-purple-100 to-purple-200',
      emoji: '🏠'
    },
    {
      id: 'support',
      title: 'پشتیبانی',
      icon: MessagesIcon,
      count: 4,
      gradient: 'from-orange-400 to-orange-500',
      bgGradient: 'from-orange-100 to-orange-200',
      emoji: '💬'
    },
    {
      id: 'insurance',
      title: 'بیمه و قوانین',
      icon: ReceiptIcon,
      count: 2,
      gradient: 'from-red-400 to-red-500',
      bgGradient: 'from-red-100 to-red-200',
      emoji: '🛡️'
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-full mb-6 shadow-lg">
          <span className="text-2xl">📚</span>
        </div>
        <h3 className="text-3xl font-bold text-gray-800 mb-4 bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
          دسته‌بندی سوالات
        </h3>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          سوالات را بر اساس موضوع مورد نظر خود انتخاب کنید
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {categories.map((category) => (
          <div
            key={category.id}
            className="group cursor-pointer transform hover:-translate-y-2 transition-all duration-300"
          >
            <div className={`
              p-8 rounded-2xl border-2 border-white/50 shadow-lg hover:shadow-2xl transition-all duration-300 text-center
              bg-gradient-to-br ${category.bgGradient} hover:from-white hover:to-white/90 backdrop-blur-sm
              hover:border-green-400/50
            `}>
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <div className={`
                    p-4 rounded-full bg-gradient-to-br ${category.gradient} text-white shadow-lg
                    group-hover:scale-110 transition-transform duration-300
                  `}>
                    <Icon name={category.icon} className="icon-28" />
                  </div>
                  <div className="absolute -top-2 -right-2 text-lg">
                    {category.emoji}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-sm mb-2 text-gray-800 group-hover:text-green-600 transition-colors duration-200">
                    {category.title}
                  </h4>
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-2xl font-bold text-gray-700 group-hover:text-green-600 transition-colors duration-200">
                      {category.count}
                    </span>
                    <span className="text-xs text-gray-500">سوال</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info section */}
      <div className="mt-12 p-6 bg-gradient-to-r from-green-100/50 to-green-200/50 rounded-2xl border border-green-300/50 backdrop-blur-sm">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-green-700 font-medium">
            <span className="text-lg">💡</span>
            <span>برای مشاهده سوالات هر دسته، روی آن کلیک کنید</span>
          </div>
        </div>
      </div>
    </div>
  );
}
