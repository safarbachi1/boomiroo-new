export default function TourCategoriesFilter({ tourCategories, activeCategory, onCategoryChange }) {
  return (
    <div className="hide-scrollbar flex items-center justify-start gap-2 overflow-x-auto lg:gap-4">
      {tourCategories.map(item => {
        const isActive = item.id === activeCategory;

        const activeClasses = 'text-brand-primary bg-[#DFFBFA] border-transparent !disabled';

        const inactiveClasses =
          'text-txt-500 bg-white hover:text-brand-primary hover:border-[#DFFBFA] border-transparent cursor-pointer';

        return (
          <button
            key={item.id}
            onClick={() => onCategoryChange(item.id)}
            className={`flex-center rounded-xl border px-3 py-2 whitespace-nowrap transition-all duration-200 lg:px-4 lg:py-3 ${isActive ? activeClasses : inactiveClasses}`}
          >
            {item.name}
          </button>
        );
      })}
    </div>
  );
}
