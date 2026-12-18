import { useRef, type KeyboardEvent } from 'react';
import type { CategoryFilter } from '@/src/data/catalogue';
import { getNextTabIndex, getRovingTabIndex } from '@/src/utils/keyboardNav';

interface CategoryTabsProps {
  categories: CategoryFilter[];
  activeCategory: CategoryFilter;
  categoryCounts: Record<CategoryFilter, number>;
  onSelectCategory: (category: CategoryFilter) => void;
}

export function CategoryTabs({
  categories,
  activeCategory,
  categoryCounts,
  onSelectCategory,
}: CategoryTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(0, categories.indexOf(activeCategory));

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIndex = getNextTabIndex(index, event.key, categories.length);
    if (nextIndex === null) {
      return;
    }
    event.preventDefault();
    const nextCategory = categories[nextIndex];
    onSelectCategory(nextCategory);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="border-b border-[#E5E7EB]">
      <h2 id="category-tabs-heading" className="sr-only">
        Product Categories
      </h2>
      <div
        role="tablist"
        aria-labelledby="category-tabs-heading"
        className="flex flex-wrap items-center gap-2 py-2"
      >
        {categories.map((category, index) => {
          const isSelected = category === activeCategory;
          const count = categoryCounts[category] ?? 0;

          return (
            <button
              key={category}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`tab-${category.toLowerCase()}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls="catalogue-panel"
              tabIndex={getRovingTabIndex(index, activeIndex)}
              onClick={() => onSelectCategory(category)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-[#111827] text-white'
                  : 'bg-[#F3F4F6] text-[#1F2937] hover:bg-[#E5E7EB]'
              }`}
            >
              <span>{category}</span>
              <span
                className={`ml-2 text-xs tabular-nums ${
                  isSelected ? 'text-[#E5E7EB]' : 'text-[#4B5563]'
                }`}
              >
                {count.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
