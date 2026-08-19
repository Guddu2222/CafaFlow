import React from 'react';
import { Category } from '../../types';
import { Coffee, Sparkles } from 'lucide-react';

interface CategoryBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  isLoading?: boolean;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-10 w-28 bg-espresso-200/60 animate-pulse rounded-xl shrink-0" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-espresso-200/60">
      {/* All Items Button */}
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center gap-2 shrink-0 ${
          selectedCategory === 'all' || !selectedCategory
            ? 'bg-espresso-950 text-white shadow-card'
            : 'bg-white text-espresso-700 hover:bg-espresso-100/80 border border-espresso-200/80'
        }`}
      >
        <Sparkles className="w-3.5 h-3.5 text-brand-400" />
        <span>All Items</span>
      </button>

      {/* Categories */}
      {categories.map((cat) => {
        const isSelected = selectedCategory === cat.slug;
        return (
          <button
            key={cat._id}
            type="button"
            onClick={() => onSelectCategory(cat.slug)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center gap-2 shrink-0 ${
              isSelected
                ? 'bg-espresso-950 text-white shadow-card'
                : 'bg-white text-espresso-700 hover:bg-espresso-100/80 border border-espresso-200/80'
            }`}
          >
            {cat.image ? (
              <img src={cat.image} alt={cat.name} className="w-4 h-4 rounded-full object-cover" />
            ) : (
              <Coffee className="w-3.5 h-3.5 text-brand-500" />
            )}
            <span>{cat.name}</span>
            {cat.itemCount !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-espresso-800 text-espresso-200' : 'bg-espresso-100 text-espresso-600'
                }`}
              >
                {cat.itemCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
