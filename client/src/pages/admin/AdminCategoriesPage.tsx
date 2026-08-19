import React, { useState } from 'react';
import { Plus, Edit2, Trash2, CheckCircle2, XCircle, Coffee, AlertCircle } from 'lucide-react';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../../hooks/useCategories';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';
import { Category } from '../../types';

export const AdminCategoriesPage: React.FC = () => {
  const { data: categories = [], isLoading } = useCategories();
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  // Deletion confirmation modal
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setImage('');
    setDisplayOrder(categories.length + 1);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setImage(cat.image || '');
    setDisplayOrder(cat.displayOrder || 0);
    setIsActive(cat.isActive);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await updateCategoryMutation.mutateAsync({
          id: editingCategory._id,
          data: { name, slug, description, image, displayOrder, isActive },
        });
        showToast('success', 'Category Updated', `Category '${name}' was successfully updated.`);
      } else {
        await createCategoryMutation.mutateAsync({
          name,
          slug: slug || undefined,
          description,
          image,
          displayOrder,
          isActive,
        });
        showToast('success', 'Category Created', `Category '${name}' was successfully created.`);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      showToast('error', 'Operation Failed', err.message || 'Could not save category.');
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;
    try {
      await deleteCategoryMutation.mutateAsync(deletingCategory._id);
      showToast('success', 'Category Removed', `Category '${deletingCategory.name}' has been deleted.`);
      setDeletingCategory(null);
    } catch (err: any) {
      showToast('error', 'Cannot Delete Category', err.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-espresso-900">Category Management</h1>
          <p className="text-xs text-espresso-500 mt-1">
            Organize café catalog into structured menu categories.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreateModal} leftIcon={<Plus className="w-4 h-4" />}>
          Add Category
        </Button>
      </div>

      {/* Categories Table / List */}
      <div className="bg-white rounded-2xl border border-espresso-200/80 shadow-subtle overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-espresso-500">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-xs text-espresso-500">No categories found. Click "Add Category" to create your first category.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-espresso-800">
              <thead className="bg-espresso-50/80 border-b border-espresso-200/80 text-[11px] uppercase tracking-wider text-espresso-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">Image</th>
                  <th className="py-3 px-4">Category Name</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Items Count</th>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso-100">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-espresso-50/50 transition-colors">
                    <td className="py-3 px-4">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-9 h-9 rounded-xl object-cover border border-espresso-200" />
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-espresso-100 flex items-center justify-center text-espresso-400">
                          <Coffee className="w-4 h-4" />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-espresso-900">{cat.name}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-espresso-600">{cat.slug}</td>
                    <td className="py-3 px-4">
                      <Badge variant="info">{cat.itemCount || 0} items</Badge>
                    </td>
                    <td className="py-3 px-4 font-semibold">{cat.displayOrder}</td>
                    <td className="py-3 px-4">
                      <Badge variant={cat.isActive ? 'success' : 'warning'}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <button
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 rounded-lg border border-espresso-200 hover:bg-espresso-100 text-espresso-700 transition-colors"
                        title="Edit category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingCategory(cat)}
                        className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 transition-colors"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Create / Edit Category */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Category Name"
            placeholder="e.g. Cold Beverages"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Custom Slug (Optional)"
            placeholder="e.g. cold-beverages"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />

          <div className="space-y-1">
            <label className="text-xs font-semibold text-espresso-800">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of category items..."
              className="w-full px-3 py-2 rounded-xl border border-espresso-200 text-xs focus:outline-none focus:ring-2 focus:ring-espresso-900"
            />
          </div>

          <Input
            label="Image URL"
            placeholder="https://images.unsplash.com/..."
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Display Order"
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 0)}
            />

            <div className="space-y-1 flex flex-col justify-end">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-espresso-800 pb-2">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-espresso-300 text-espresso-900 focus:ring-espresso-900"
                />
                <span>Category Active</span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-espresso-100 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={createCategoryMutation.isPending || updateCategoryMutation.isPending}
            >
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Delete Confirmation */}
      <Modal
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        title="Delete Category?"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">Safe Deletion Requirement</p>
              <p className="text-[11px] text-amber-800">
                Categories containing active menu items cannot be permanently deleted. Consider marking the category inactive instead.
              </p>
            </div>
          </div>

          <p className="text-xs text-espresso-700">
            Are you sure you want to delete category <strong>{deletingCategory?.name}</strong>?
          </p>

          <div className="pt-4 border-t border-espresso-100 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeletingCategory(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={deleteCategoryMutation.isPending}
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
