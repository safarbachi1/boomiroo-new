import { SearchIcon } from '@/icons';
import Icon from '@/components/ui/icon';
import { Input } from '@/components/ui/shadcn/input';

export default function FAQSearchSSR() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-brand-primary to-brand-600 rounded-full mb-6 shadow-lg">
          <Icon name={SearchIcon} className="icon-24 text-white" />
        </div>
        <h2 className="text-4xl font-bold text-gray-800 mb-4 bg-gradient-to-r from-brand-primary to-brand-600 bg-clip-text text-transparent">
          چه چیزی دنبال می‌کنید؟
        </h2>
        <p className="text-gray-600 text-xl max-w-2xl mx-auto leading-relaxed">
          سوال خود را جستجو کنید و پاسخ فوری دریافت کنید
        </p>
      </div>
      
      <form className="relative mb-8">
        <div className="flex items-center bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-brand-primary/20 shadow-xl hover:shadow-2xl transition-all duration-300 p-6 hover:border-brand-primary/40">
          <Input
            type="text"
            name="search"
            placeholder="مثال: چگونه تور رزرو کنم؟"
            className="flex-1 border-0 shadow-none text-lg placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-0 bg-transparent"
          />
          <button
            type="submit"
            className="bg-gradient-to-r from-brand-primary to-brand-600 text-white p-4 rounded-xl hover:from-brand-600 hover:to-brand-700 transition-all duration-200 flex-shrink-0 ml-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <Icon name={SearchIcon} className="icon-24" />
          </button>
        </div>
      </form>

      {/* Popular searches */}
      <div className="text-center">
        <p className="text-gray-500 mb-4 font-medium">🔥 جستجوهای پرطرفدار:</p>
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { text: 'رزرو تور', icon: '🎫' },
            { text: 'لغو رزرو', icon: '❌' }, 
            { text: 'روش پرداخت', icon: '💳' },
            { text: 'بیمه سفر', icon: '🛡️' },
            { text: 'تخفیف گروهی', icon: '👥' },
            { text: 'اقامتگاه', icon: '🏠' }
          ].map((tag, index) => (
            <span
              key={index}
              className="px-6 py-3 bg-gradient-to-r from-brand-primary/10 to-brand-primary/15 text-gray-700 rounded-full text-sm cursor-pointer hover:from-brand-primary/20 hover:to-brand-primary/25 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 border border-brand-primary/20"
            >
              <span className="mr-2">{tag.icon}</span>
              {tag.text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
