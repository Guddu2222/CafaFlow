import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search, Coffee, Check, X, AlertCircle } from 'lucide-react';
import { useMenuItems, useUpdateMenuItem, useDeleteMenuItem } from '../../hooks/useMenuItems';
import { useCategories } from '../../hooks/useCategories';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { MenuItem } from '../../types';

export const AdminMenuPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { data: categories = [] } = useCategories();
  const { data: menuData, isLoading } = useMenuItems({
    search: search || undefined,
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    limit: 50,
  });

  const updateMenuItemMutation = useUpdateMenuItem();
  const deleteMenuItemMutation = useDeleteMenuItem();

  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);

  const items = menuData?.items || [];

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      await updateMenuItemMutation.mutateAsync({
        id: item._id,
        data: { isAvailable: !item.isAvailable },
      });
      showToast(
        'success',
        'Status Updated',
        `Item '${item.name}' marked ${!item.isAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message || 'Could not update availability.');
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteMenuItemMutation.mutateAsync(deletingItem._id);
      showToast('success', 'Item Deleted', `Menu item '${deletingItem.name}' removed from catalog.`);
      setDeletingItem(null);
    } catch (err: any) {
      showToast('error', 'Delete Failed', err.message || 'Could not delete menu item.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-espresso-900">Menu Item Catalog</h1>
          <p className="text-xs text-espresso-500 mt-1">
            Manage café menu items, pricing, availability, and customizations.
          </p>
        </div>
        <Link to="/admin/menu/new">
          <Button variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
            Add Menu Item
          </Button>
        </Link>
      </div>

      {/* Filter & Search Controls */}
      <div className="bg-white p-4 rounded-2xl border border-espresso-200/80 shadow-subtle flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-espresso-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search menu items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-espresso-200 text-xs bg-espresso-50/50 focus:outline-none focus:ring-2 focus:ring-espresso-900"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-xs font-semibold text-espresso-600 shrink-0">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-espresso-200 text-xs bg-white text-espresso-900 focus:outline-none focus:ring-2 focus:ring-espresso-900"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-2xl border border-espresso-200/80 shadow-subtle overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-espresso-500">Loading catalog items...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-xs text-espresso-500">
            No menu items found. Click "Add Menu Item" to create a new product.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-espresso-800">
              <thead className="bg-espresso-50/80 border-b border-espresso-200/80 text-[11px] uppercase tracking-wider text-espresso-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">Image</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Veg</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso-100">
                {items.map((item) => {
                  const categoryName = typeof item.categoryId === 'object' ? item.categoryId?.name : '';
                  return (
                    <tr key={item._id} className="hover:bg-espresso-50/50 transition-colors">
                      <td className="py-3 px-4">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-10 h-10 rounded-xl object-cover border border-espresso-200" />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-espresso-100 flex items-center justify-center text-espresso-400">
                            <Coffee className="w-4 h-4" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-espresso-900 block">{item.name}</span>
                        <span className="text-[11px] text-espresso-500 line-clamp-1">{item.description}</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-brand-700">{categoryName || 'N/A'}</td>
                      <td className="py-3 px-4 font-display font-bold text-espresso-900">₹{item.price}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.isVeg ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                          {item.isVeg ? 'VEG' : 'NON-VEG'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleAvailability(item)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-all ${
                            item.isAvailable
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                          }`}
                          title="Click to toggle availability"
                        >
                          {item.isAvailable ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-amber-600" />}
                          <span>{item.isAvailable ? 'Available' : 'Unavailable'}</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          onClick={() => navigate(`/admin/menu/${item._id}/edit`)}
                          className="p-1.5 rounded-lg border border-espresso-200 hover:bg-espresso-100 text-espresso-700 transition-colors"
                          title="Edit Menu Item"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingItem(item)}
                          className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 transition-colors"
                          title="Delete Menu Item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Delete Menu Item?"
      >
        <div className="space-y-4">
          <p className="text-xs text-espresso-700">
            Are you sure you want to delete <strong>{deletingItem?.name}</strong> from the catalog? This action will remove the item permanently.
          </p>

          <div className="pt-4 border-t border-espresso-100 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeletingItem(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={deleteMenuItemMutation.isPending}
              onClick={handleDelete}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
