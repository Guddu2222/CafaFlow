import React, { useState, useEffect } from 'react';
import { Search, Filter, RotateCcw, ArrowUpDown } from 'lucide-react';
import { MenuQueryFilters } from '../../types';

interface MenuFiltersProps {
  filters: MenuQueryFilters;
  onFilterChange: (newFilters: Partial<MenuQueryFilters>) => void;
  onReset: () => void;
}

export const MenuFilters: React.FC<MenuFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const [searchTerm, setSearchTerm] = useState(filters.search || '');

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm !== (filters.search || '')) {
        onFilterChange({ search: searchTerm, page: 1 });
      }
    }, 350);

    return () => clearTimeout(handler);
  }, [searchTerm, filters.search, onFilterChange]);

  // Keep search input synced with prop changes
  useEffect(() => {
    setSearchTerm(filters.search || '');
  }, [filters.search]);

  return (
    <div className="bg-white rounded-2xl border border-espresso-200/80 p-4 shadow-subtle space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-espresso-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search items, ingredients, or tags (e.g. Latte, Matcha, Brownie)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-espresso-200 bg-espresso-50/50 text-xs text-espresso-900 placeholder:text-espresso-400 focus:outline-none focus:ring-2 focus:ring-espresso-900 focus:bg-white transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-espresso-400 hover:text-espresso-700"
            >
              ×
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {/* Veg Only Toggle Button */}
          <button
            type="button"
            onClick={() => onFilterChange({ isVeg: filters.isVeg ? undefined : true, page: 1 })}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all shrink-0 ${
              filters.isVeg
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-espresso-200 text-espresso-700 hover:bg-espresso-50'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${filters.isVeg ? 'bg-emerald-500' : 'bg-espresso-300'}`} />
            <span>Veg Only</span>
          </button>

          {/* Available Now Toggle Button */}
          <button
            type="button"
            onClick={() => onFilterChange({ isAvailable: filters.isAvailable ? undefined : true, page: 1 })}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all shrink-0 ${
              filters.isAvailable
                ? 'bg-brand-50 border-brand-300 text-brand-900'
                : 'bg-white border-espresso-200 text-espresso-700 hover:bg-espresso-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5 text-brand-600" />
            <span>Available Only</span>
          </button>

          {/* Sort Selector */}
          <div className="flex items-center gap-1 bg-espresso-50 border border-espresso-200 rounded-xl px-2 py-1 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-espresso-500" />
            <select
              value={filters.sort || 'newest'}
              onChange={(e) => onFilterChange({ sort: e.target.value as any, page: 1 })}
              className="bg-transparent text-xs font-semibold text-espresso-800 focus:outline-none cursor-pointer pr-1"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popular">Sort: Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A - Z</option>
            </select>
          </div>

          {/* Reset Filters Button */}
          {(filters.search || filters.isVeg || filters.isAvailable || (filters.category && filters.category !== 'all') || filters.sort !== 'newest') && (
            <button
              type="button"
              onClick={onReset}
              className="p-2 rounded-xl border border-espresso-200 bg-white hover:bg-espresso-100 text-espresso-600 transition-colors shrink-0"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
