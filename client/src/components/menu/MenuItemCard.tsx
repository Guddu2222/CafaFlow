import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, Eye, AlertCircle } from 'lucide-react';
import { MenuItem } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface MenuItemCardProps {
  item: MenuItem;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item }) => {
  const categoryName = typeof item.categoryId === 'object' ? item.categoryId?.name : '';

  return (
    <div className="group bg-white rounded-2xl border border-espresso-200/80 shadow-subtle hover:shadow-dropdown hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between h-full">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-espresso-100 overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-espresso-100 text-espresso-400 font-medium text-xs">
            No Image Available
          </div>
        )}

        {/* Top Badges Overlay */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          {/* Veg / Non-Veg Indicator Badge */}
          <div
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 backdrop-blur-md border shadow-sm ${
              item.isVeg
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50'
                : 'bg-red-950/80 text-red-300 border-red-700/50'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                item.isVeg ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            <span>{item.isVeg ? 'VEG' : 'NON-VEG'}</span>
          </div>

          {/* Availability Badge */}
          {!item.isAvailable && (
            <Badge variant="warning" className="backdrop-blur-md shadow-sm">
              <AlertCircle className="w-3 h-3 mr-1" />
              Unavailable
            </Badge>
          )}
        </div>

        {/* Preparation Time Overlay */}
        <div className="absolute bottom-3 left-3 bg-espresso-950/80 text-espresso-200 backdrop-blur-md text-[11px] font-medium px-2.5 py-1 rounded-lg flex items-center gap-1">
          <Clock className="w-3 h-3 text-brand-400" />
          <span>{item.preparationTime} mins</span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {categoryName && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
              {categoryName}
            </span>
          )}
          <h3 className="font-display font-bold text-base text-espresso-900 line-clamp-1 group-hover:text-brand-700 transition-colors">
            {item.name}
          </h3>
          <p className="text-xs text-espresso-600 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Price & Action Footer */}
        <div className="pt-3 border-t border-espresso-100 flex items-center justify-between gap-2 mt-auto">
          <div>
            <span className="text-[10px] text-espresso-600 uppercase tracking-wider font-semibold block">
              Price
            </span>
            <span className="font-display font-bold text-lg text-espresso-900">
              ₹{item.price}
            </span>
          </div>

          <Link to={`/menu/${item.slug}`}>
            <Button
              variant={item.isAvailable ? 'primary' : 'outline'}
              size="sm"
              className="text-xs font-semibold"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Details
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
