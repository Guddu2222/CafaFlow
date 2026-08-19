import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCategories } from '../../hooks/useCategories';
import { useCreateMenuItem } from '../../hooks/useMenuItems';
import { MenuItemForm } from '../../components/admin/MenuItemForm';
import { useToast } from '../../components/ui/Toast';
import { CreateMenuItemDTO } from '../../types';

export const CreateMenuItemPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { data: categories = [], isLoading: isCategoriesLoading } = useCategories();
  const createMenuItemMutation = useCreateMenuItem();

  const handleSubmit = async (data: CreateMenuItemDTO) => {
    try {
      await createMenuItemMutation.mutateAsync(data);
      showToast('success', 'Menu Item Created', `Product '${data.name}' has been added to the catalog.`);
      navigate('/admin/menu');
    } catch (err: any) {
      showToast('error', 'Creation Failed', err.message || 'Could not create menu item.');
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/admin/menu"
        className="inline-flex items-center gap-2 text-xs font-semibold text-espresso-700 hover:text-brand-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Catalog</span>
      </Link>

      <div>
        <h1 className="font-display text-2xl font-bold text-espresso-900">Add New Menu Item</h1>
        <p className="text-xs text-espresso-500 mt-1">
          Create a new product with customization options, pricing, and ingredients.
        </p>
      </div>

      {isCategoriesLoading ? (
        <div className="p-8 text-center text-xs text-espresso-500">Loading category configurations...</div>
      ) : (
        <MenuItemForm
          categories={categories}
          onSubmit={handleSubmit}
          isLoading={createMenuItemMutation.isPending}
          submitLabel="Create Menu Item"
          onCancel={() => navigate('/admin/menu')}
        />
      )}
    </div>
  );
};
