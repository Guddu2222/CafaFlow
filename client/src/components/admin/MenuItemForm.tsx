import React, { useState } from 'react';
import { Plus, Trash2, Coffee, Check, AlertCircle } from 'lucide-react';
import { Category, CreateMenuItemDTO, CustomizationGroup, MenuItem } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface MenuItemFormProps {
  categories: Category[];
  initialValues?: Partial<MenuItem>;
  onSubmit: (data: CreateMenuItemDTO) => Promise<void>;
  isLoading?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
}

export const MenuItemForm: React.FC<MenuItemFormProps> = ({
  categories,
  initialValues,
  onSubmit,
  isLoading = false,
  submitLabel = 'Save Menu Item',
  onCancel,
}) => {
  const [name, setName] = useState(initialValues?.name || '');
  const [slug, setSlug] = useState(initialValues?.slug || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [categoryId, setCategoryId] = useState<string>(
    typeof initialValues?.categoryId === 'object'
      ? initialValues.categoryId._id
      : initialValues?.categoryId || (categories[0]?._id || '')
  );
  const [price, setPrice] = useState<number>(initialValues?.price ?? 149);
  const [image, setImage] = useState(initialValues?.image || '');
  const [isVeg, setIsVeg] = useState<boolean>(initialValues?.isVeg ?? true);
  const [isAvailable, setIsAvailable] = useState<boolean>(initialValues?.isAvailable ?? true);
  const [preparationTime, setPreparationTime] = useState<number>(initialValues?.preparationTime ?? 12);
  const [calories, setCalories] = useState<number | undefined>(initialValues?.calories);

  // Array string inputs
  const [tagsStr, setTagsStr] = useState(initialValues?.tags?.join(', ') || '');
  const [ingredientsStr, setIngredientsStr] = useState(initialValues?.ingredients?.join(', ') || '');
  const [allergensStr, setAllergensStr] = useState(initialValues?.allergens?.join(', ') || '');

  // Customization groups
  const [customizationGroups, setCustomizationGroups] = useState<CustomizationGroup[]>(
    initialValues?.customizationGroups || []
  );

  const handleAddGroup = () => {
    setCustomizationGroups([
      ...customizationGroups,
      {
        name: 'New Customization Group',
        required: false,
        options: [{ name: 'Option 1', priceModifier: 0 }],
      },
    ]);
  };

  const handleRemoveGroup = (groupIndex: number) => {
    setCustomizationGroups(customizationGroups.filter((_, idx) => idx !== groupIndex));
  };

  const handleAddOption = (groupIndex: number) => {
    const updated = [...customizationGroups];
    updated[groupIndex].options.push({ name: '', priceModifier: 0 });
    setCustomizationGroups(updated);
  };

  const handleRemoveOption = (groupIndex: number, optionIndex: number) => {
    const updated = [...customizationGroups];
    updated[groupIndex].options = updated[groupIndex].options.filter((_, idx) => idx !== optionIndex);
    setCustomizationGroups(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const tags = tagsStr
      ? tagsStr.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const ingredients = ingredientsStr
      ? ingredientsStr.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const allergens = allergensStr
      ? allergensStr.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const payload: CreateMenuItemDTO = {
      name,
      slug: slug || undefined,
      description,
      categoryId,
      price: Number(price),
      image,
      images: image ? [image] : [],
      isVeg,
      isAvailable,
      preparationTime: Number(preparationTime),
      tags,
      ingredients,
      allergens,
      calories: calories !== undefined ? Number(calories) : undefined,
      customizationGroups,
    };

    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
      {/* 1. Basic Information Card */}
      <div className="bg-white rounded-2xl border border-espresso-200/80 p-6 shadow-subtle space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-espresso-900 border-b border-espresso-100 pb-3">
          1. Basic Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Item Name *"
            placeholder="e.g. Hazelnut Cafe Latte"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="space-y-1">
            <label className="text-xs font-semibold text-espresso-800">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-espresso-200 text-xs bg-white text-espresso-900 focus:outline-none focus:ring-2 focus:ring-espresso-900"
              required
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-espresso-800">Description *</label>
          <textarea
            rows={3}
            placeholder="Detailed description of taste, ingredients, and texture..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-espresso-200 text-xs focus:outline-none focus:ring-2 focus:ring-espresso-900"
            required
          />
        </div>
      </div>

      {/* 2. Pricing, Prep & Attributes Card */}
      <div className="bg-white rounded-2xl border border-espresso-200/80 p-6 shadow-subtle space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-espresso-900 border-b border-espresso-100 pb-3">
          2. Pricing & Attributes
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Base Price (INR ₹) *"
            type="number"
            value={price}
            onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
            required
          />

          <Input
            label="Prep Time (Minutes)"
            type="number"
            value={preparationTime}
            onChange={(e) => setPreparationTime(parseInt(e.target.value, 10) || 1)}
            required
          />

          <Input
            label="Calories (kcal, optional)"
            type="number"
            value={calories ?? ''}
            onChange={(e) => setCalories(e.target.value ? parseInt(e.target.value, 10) : undefined)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <label className="flex items-center gap-3 p-3 rounded-xl border border-espresso-200 cursor-pointer bg-espresso-50/50">
            <input
              type="checkbox"
              checked={isVeg}
              onChange={(e) => setIsVeg(e.target.checked)}
              className="rounded border-espresso-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
            />
            <div>
              <span className="text-xs font-bold text-espresso-900 block">Vegetarian Item</span>
              <span className="text-[11px] text-espresso-500">Uncheck for Non-Vegetarian products</span>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-xl border border-espresso-200 cursor-pointer bg-espresso-50/50">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="rounded border-espresso-300 text-brand-600 focus:ring-brand-500 w-4 h-4"
            />
            <div>
              <span className="text-xs font-bold text-espresso-900 block">Available Now</span>
              <span className="text-[11px] text-espresso-500">Visible & orderable in customer menu</span>
            </div>
          </label>
        </div>
      </div>

      {/* 3. Media & Metadata Card */}
      <div className="bg-white rounded-2xl border border-espresso-200/80 p-6 shadow-subtle space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-espresso-900 border-b border-espresso-100 pb-3">
          3. Media & Metadata
        </h2>

        <Input
          label="Primary Image URL"
          placeholder="https://images.unsplash.com/photo-..."
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Tags (Comma-separated)"
            placeholder="Popular, Cold, Sweet"
            value={tagsStr}
            onChange={(e) => setTagsStr(e.target.value)}
          />

          <Input
            label="Ingredients (Comma-separated)"
            placeholder="Espresso, Oat milk, Cinnamon"
            value={ingredientsStr}
            onChange={(e) => setIngredientsStr(e.target.value)}
          />

          <Input
            label="Allergens (Comma-separated)"
            placeholder="Dairy, Nuts, Gluten"
            value={allergensStr}
            onChange={(e) => setAllergensStr(e.target.value)}
          />
        </div>
      </div>

      {/* 4. Customization Groups Card */}
      <div className="bg-white rounded-2xl border border-espresso-200/80 p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between border-b border-espresso-100 pb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-espresso-900">
            4. Customization Options (e.g. Size, Add-ons)
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddGroup}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Customization Group
          </Button>
        </div>

        {customizationGroups.length === 0 ? (
          <p className="text-xs text-espresso-500 italic py-2">
            No customization groups added yet. Click "Add Customization Group" to configure options like sizes, milk choices, or syrups.
          </p>
        ) : (
          <div className="space-y-6">
            {customizationGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="p-4 rounded-xl border border-espresso-200 bg-espresso-50/50 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <input
                      type="text"
                      placeholder="Group Name (e.g. Size, Milk Preference)"
                      value={group.name}
                      onChange={(e) => {
                        const updated = [...customizationGroups];
                        updated[groupIdx].name = e.target.value;
                        setCustomizationGroups(updated);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-espresso-200 text-xs font-bold text-espresso-900 flex-1 focus:outline-none focus:ring-1 focus:ring-espresso-900"
                    />

                    <label className="flex items-center gap-1.5 text-xs font-semibold text-espresso-700 cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={group.required}
                        onChange={(e) => {
                          const updated = [...customizationGroups];
                          updated[groupIdx].required = e.target.checked;
                          setCustomizationGroups(updated);
                        }}
                        className="rounded border-espresso-300 text-espresso-900"
                      />
                      <span>Required</span>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveGroup(groupIdx)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                    title="Remove Group"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Options List */}
                <div className="space-y-2 pt-2 border-t border-espresso-200/60">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-espresso-600 block">
                    Options & Price Modifiers (₹)
                  </span>

                  {group.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Option Name (e.g. Large 400ml)"
                        value={opt.name}
                        onChange={(e) => {
                          const updated = [...customizationGroups];
                          updated[groupIdx].options[optIdx].name = e.target.value;
                          setCustomizationGroups(updated);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-espresso-200 text-xs text-espresso-800 flex-1 bg-white"
                      />

                      <div className="flex items-center gap-1 w-32">
                        <span className="text-xs font-semibold text-espresso-500">+₹</span>
                        <input
                          type="number"
                          placeholder="0"
                          value={opt.priceModifier}
                          onChange={(e) => {
                            const updated = [...customizationGroups];
                            updated[groupIdx].options[optIdx].priceModifier = parseFloat(e.target.value) || 0;
                            setCustomizationGroups(updated);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-espresso-200 text-xs text-espresso-800 w-full bg-white font-semibold"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveOption(groupIdx, optIdx)}
                        className="text-red-500 hover:text-red-700 text-xs px-1 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => handleAddOption(groupIdx)}
                    className="text-xs font-semibold text-brand-700 hover:underline flex items-center gap-1 pt-1"
                  >
                    + Add Option
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Submission Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4">
        {onCancel && (
          <Button type="button" variant="outline" size="md" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" size="md" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
};
