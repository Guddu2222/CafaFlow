import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Coffee, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';
import { useMenuItems } from '../hooks/useMenuItems';
import { CategoryBar } from '../components/menu/CategoryBar';
import { MenuFilters } from '../components/menu/MenuFilters';
import { MenuItemCard } from '../components/menu/MenuItemCard';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { MenuQueryFilters } from '../types';

export const CustomerMenuPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse filters from URL
  const filters = useMemo<MenuQueryFilters>(() => {
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = 12;
    const search = searchParams.get('search') || undefined;
    const category = searchParams.get('category') || 'all';
    const isVeg = searchParams.get('veg') === 'true' ? true : undefined;
    const isAvailable = searchParams.get('available') === 'true' ? true : undefined;
    const sort = (searchParams.get('sort') as any) || 'newest';

    return { page, limit, search, category, isVeg, isAvailable, sort };
  }, [searchParams]);

  // Fetch queries
  const { data: categories = [], isLoading: isCategoriesLoading } = useCategories();
  const {
    data: menuData,
    isLoading: isMenuLoading,
    isError,
    error,
    refetch,
  } = useMenuItems(filters);

  const items = menuData?.items || [];
  const pagination = menuData?.pagination;

  // Handler to update URL search params cleanly
  const updateFilters = (newFilters: Partial<MenuQueryFilters>) => {
    const updated = new URLSearchParams(searchParams);

    if (newFilters.page !== undefined) {
      if (newFilters.page > 1) updated.set('page', newFilters.page.toString());
      else updated.delete('page');
    }

    if (newFilters.category !== undefined) {
      if (newFilters.category && newFilters.category !== 'all') updated.set('category', newFilters.category);
      else updated.delete('category');
    }

    if (newFilters.search !== undefined) {
      if (newFilters.search) updated.set('search', newFilters.search);
      else updated.delete('search');
    }

    if (newFilters.isVeg !== undefined) {
      if (newFilters.isVeg) updated.set('veg', 'true');
      else updated.delete('veg');
    }

    if (newFilters.isAvailable !== undefined) {
      if (newFilters.isAvailable) updated.set('available', 'true');
      else updated.delete('available');
    }

    if (newFilters.sort !== undefined) {
      if (newFilters.sort && newFilters.sort !== 'newest') updated.set('sort', newFilters.sort);
      else updated.delete('sort');
    }

    setSearchParams(updated);
  };

  const handleReset = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Hero Section */}
        <div className="bg-espresso-950 text-white rounded-3xl p-8 sm:p-12 shadow-dropdown relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold border border-brand-500/30">
              <Coffee className="w-3.5 h-3.5 text-brand-400" />
              <span>CaféFlow Artisanal Catalog</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              Our Menu
            </h1>
            <p className="text-espresso-300 text-sm sm:text-base leading-relaxed">
              Freshly prepared favorites, crafted for every mood. Explore handcrafted beverages, artisanal breads, and gourmet desserts.
            </p>
          </div>

          <div className="relative z-10 hidden md:block">
            <div className="w-24 h-24 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Coffee className="w-12 h-12" />
            </div>
          </div>
        </div>

        {/* Category Navigation Bar */}
        <CategoryBar
          categories={categories}
          selectedCategory={filters.category || 'all'}
          onSelectCategory={(catSlug) => updateFilters({ category: catSlug, page: 1 })}
          isLoading={isCategoriesLoading}
        />

        {/* Search and Filters Bar */}
        <MenuFilters
          filters={filters}
          onFilterChange={updateFilters}
          onReset={handleReset}
        />

        {/* Menu Items Content Area */}
        {isMenuLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-4 border border-espresso-200 space-y-4">
                <Skeleton className="h-44 w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <div className="pt-2 flex justify-between">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-8 w-24 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="bg-white rounded-2xl p-8 border border-red-200 text-center space-y-4 max-w-md mx-auto">
            <p className="text-sm font-semibold text-red-800">
              Failed to load menu items: {(error as any)?.message || 'Something went wrong.'}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()} leftIcon={<RefreshCw className="w-4 h-4" />}>
              Try Again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No menu items found"
            description="We couldn't find any items matching your current filters or search terms. Try selecting a different category or clearing search filters."
            actionLabel="Reset All Filters"
            onAction={handleReset}
          />
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((item) => (
                <MenuItemCard key={item._id} item={item} />
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-espresso-200/80 pt-6">
                <p className="text-xs text-espresso-600 font-medium">
                  Showing <span className="font-bold text-espresso-900">{items.length}</span> of{' '}
                  <span className="font-bold text-espresso-900">{pagination.totalItems}</span> items (Page {pagination.page} of {pagination.totalPages})
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPreviousPage}
                    onClick={() => updateFilters({ page: pagination.page - 1 })}
                    leftIcon={<ChevronLeft className="w-4 h-4" />}
                  >
                    Previous
                  </Button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => updateFilters({ page: pageNum })}
                          className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${
                            pageNum === pagination.page
                              ? 'bg-espresso-950 text-white shadow-sm'
                              : 'bg-white border border-espresso-200 text-espresso-700 hover:bg-espresso-100'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    onClick={() => updateFilters({ page: pagination.page + 1 })}
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
