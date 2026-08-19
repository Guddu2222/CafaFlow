import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Clock, ArrowLeft, ShieldAlert, CheckCircle2, Flame, AlertCircle, ShoppingBag } from 'lucide-react';
import { useMenuItem } from '../hooks/useMenuItems';
import { addToCart } from '../store/cartSlice';
import { Skeleton } from '../components/ui/Skeleton';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const MenuItemDetailPage: React.FC = () => {
  const dispatch = useDispatch();
  const { slug } = useParams<{ slug: string }>();
  const { data: item, isLoading, isError } = useMenuItem(slug || '');

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <Skeleton className="h-8 w-32 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-8 rounded-3xl border border-espresso-200">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-10 w-36 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 border border-espresso-200 text-center space-y-4 max-w-md">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-espresso-900">Item Not Found</h2>
          <p className="text-xs text-espresso-600">
            We couldn't find the menu item you are looking for. It may have been removed or renamed.
          </p>
          <Link to="/menu">
            <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const categoryName = typeof item.categoryId === 'object' ? item.categoryId?.name : '';
  const currentImage = selectedImage || item.image || (item.images && item.images[0]);

  // Calculate customized price
  let extraPrice = 0;
  item.customizationGroups?.forEach((group) => {
    const selectedOptionName = selectedOptions[group.name];
    if (selectedOptionName) {
      const opt = group.options.find((o) => o.name === selectedOptionName);
      if (opt) extraPrice += opt.priceModifier;
    }
  });

  const totalPrice = item.price + extraPrice;

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-xs font-semibold text-espresso-700 hover:text-brand-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu Catalog</span>
        </Link>

        {/* Main Card Grid */}
        <div className="bg-white rounded-3xl border border-espresso-200/80 shadow-dropdown overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left Column: Media & Gallery (5 cols) */}
          <div className="md:col-span-5 p-6 sm:p-8 bg-espresso-50/50 flex flex-col justify-between border-b md:border-b-0 md:border-r border-espresso-200/60">
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-espresso-100 border border-espresso-200/80 shadow-subtle">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-espresso-400 text-xs">
                    No Image
                  </div>
                )}

                {/* Dietary badge */}
                <div
                  className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border shadow-sm ${
                    item.isVeg
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50'
                      : 'bg-red-950/80 text-red-300 border-red-700/50'
                  }`}
                >
                  {item.isVeg ? '🌱 VEGETARIAN' : '🥩 NON-VEGETARIAN'}
                </div>
              </div>

              {/* Thumbnails */}
              {item.images && item.images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {item.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                        currentImage === imgUrl ? 'border-espresso-900 scale-105' : 'border-espresso-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt={`${item.name} thumb ${idx}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Preparation & Nutritional Highlights */}
            <div className="pt-6 mt-6 border-t border-espresso-200/60 grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white border border-espresso-200/80 flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-brand-600 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-espresso-600 block">Prep Time</span>
                  <span className="font-semibold text-espresso-900">{item.preparationTime} Mins</span>
                </div>
              </div>

              {item.calories !== undefined && (
                <div className="p-3 rounded-xl bg-white border border-espresso-200/80 flex items-center gap-2.5">
                  <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-espresso-600 block">Energy</span>
                    <span className="font-semibold text-espresso-900">{item.calories} kcal</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Details & Customizations (7 cols) */}
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              {/* Header Info */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  {categoryName && (
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                      {categoryName}
                    </span>
                  )}
                  <Badge variant={item.isAvailable ? 'success' : 'warning'}>
                    {item.isAvailable ? 'Available Now' : 'Currently Unavailable'}
                  </Badge>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-espresso-900">
                  {item.name}
                </h1>
                <p className="text-sm text-espresso-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Price Display */}
              <div className="p-4 rounded-2xl bg-espresso-50 border border-espresso-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-espresso-600 uppercase tracking-wider block">
                    Calculated Price
                  </span>
                  <span className="font-display text-2xl font-bold text-espresso-900">
                    ₹{totalPrice}
                  </span>
                </div>
                {extraPrice > 0 && (
                  <span className="text-xs font-semibold text-brand-700 bg-brand-100 px-2.5 py-1 rounded-full">
                    Includes +₹{extraPrice} customizations
                  </span>
                )}
              </div>

              {/* Customization Groups */}
              {item.customizationGroups && item.customizationGroups.length > 0 && (
                <div className="space-y-4 pt-2 border-t border-espresso-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-espresso-900">
                    Customization Options
                  </h3>

                  {item.customizationGroups.map((group) => (
                    <div key={group.name} className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-espresso-800">
                        <span>{group.name}</span>
                        {group.required && <span className="text-[10px] text-red-600 font-bold">*Required</span>}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {group.options.map((opt) => {
                          const isSelected = selectedOptions[group.name] === opt.name;
                          return (
                            <button
                              key={opt.name}
                              type="button"
                              onClick={() =>
                                setSelectedOptions({
                                  ...selectedOptions,
                                  [group.name]: opt.name,
                                })
                              }
                              className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${
                                isSelected
                                  ? 'border-espresso-900 bg-espresso-950 text-white shadow-sm'
                                  : 'border-espresso-200 bg-white text-espresso-800 hover:bg-espresso-50'
                              }`}
                            >
                              <span>{opt.name}</span>
                              <span className={`text-[11px] font-semibold ${isSelected ? 'text-brand-300' : 'text-espresso-500'}`}>
                                {opt.priceModifier > 0 ? `+₹${opt.priceModifier}` : 'Standard'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Ingredients & Allergens */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-espresso-100 text-xs">
                {item.ingredients && item.ingredients.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-bold text-espresso-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Key Ingredients
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {item.ingredients.map((ing) => (
                        <span key={ing} className="px-2 py-0.5 rounded-md bg-espresso-100 text-espresso-800 text-[11px]">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {item.allergens && item.allergens.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-bold text-espresso-900 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                      Allergen Information
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {item.allergens.map((all) => (
                        <span key={all} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px]">
                          {all}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Add to Cart CTA */}
            <div className="pt-6 border-t border-espresso-200/80 space-y-3">
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  className="flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2"
                  disabled={!item.isAvailable}
                  onClick={() => {
                    const selectedList = Object.entries(selectedOptions).map(([groupName, optionName]) => {
                      const group = item.customizationGroups?.find((g) => g.name === groupName);
                      const opt = group?.options.find((o) => o.name === optionName);
                      return {
                        groupName,
                        optionName,
                        priceModifier: opt?.priceModifier || 0,
                      };
                    });

                    dispatch(
                      addToCart({
                        menuItemId: item._id,
                        name: item.name,
                        image: selectedImage || item.image || '',
                        basePrice: item.price,
                        quantity: 1,
                        selectedCustomizations: selectedList,
                      })
                    );
                  }}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{item.isAvailable ? 'Add to Cart' : 'Currently Unavailable'}</span>
                </Button>
              </div>
              <p className="text-[11px] text-center text-espresso-500">
                Customizations are saved and server-validated at checkout.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
