import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useCategories } from '../../hooks/useCategories';
import { useMenuItem, useUpdateMenuItem } from '../../hooks/useMenuItems';
import { MenuItemForm } from '../../components/admin/MenuItemForm';
import { useToast } from '../../components/ui/Toast';
import { CreateMenuItemDTO } from '../../types';

export const EditMenuItemPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: categories = [], isLoading: isCategoriesLoading } = useCategories();
  const { data: menuItem, isLoading: isItemLoading, isError } = useMenuItem(id || '');
  const updateMenuItemMutation = useUpdateMenuItem();

  const handleSubmit = async (data: CreateMenuItemDTO) => {
    if (!id) return;
    try {
      await updateMenuItemMutation.mutateAsync({ id, data });
      showToast('success', 'Menu Item Updated', `Product '${data.name}' was successfully updated.`);
      navigate('/admin/menu');
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message || 'Could not update menu item.');
    }
  };

  if (isItemLoading || isCategoriesLoading) {
    return <div className="p-8 text-center text-xs text-espresso-500">Loading item configuration...</div>;
  }

  if (isError || !menuItem) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-red-200 text-center space-y-4 max-w-md mx-auto my-12">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
        <h2 className="font-bold text-sm text-espresso-900">Menu Item Not Found</h2>
        <Link to="/admin/menu">
          <button className="px-4 py-2 bg-espresso-950 text-white rounded-xl text-xs font-semibold">
            Return to Catalog
          </button>
        </Link>
      </div>
    );
  }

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
        <h1 className="font-display text-2xl font-bold text-espresso-900">Edit Menu Item</h1>
        <p className="text-xs text-espresso-500 mt-1">
          Update product details, pricing, availability, and customizations for <strong>{menuItem.name}</strong>.
        </p>
      </div>

      <MenuItemForm
        categories={categories}
        initialValues={menuItem}
        onSubmit={handleSubmit}
        isLoading={updateMenuItemMutation.isPending}
        submitLabel="Save Changes"
        onCancel={() => navigate('/admin/menu')}
      />
    </div>
  );
};
