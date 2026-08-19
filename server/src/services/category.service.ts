import { Category, ICategory } from '../models/Category.js';
import { MenuItem } from '../models/MenuItem.js';
import { ConflictError, NotFoundError, BadRequestError } from '../utils/errors.js';

const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export class CategoryService {
  async getAllCategories(includeInactive = false) {
    const query = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(query).sort({ displayOrder: 1, name: 1 });

    // Attach item count to each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const itemCount = await MenuItem.countDocuments({ categoryId: cat._id });
        return {
          ...cat.toObject(),
          itemCount,
        };
      })
    );

    return categoriesWithCount;
  }

  async getCategoryById(id: string) {
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }
    const itemCount = await MenuItem.countDocuments({ categoryId: category._id });
    return {
      ...category.toObject(),
      itemCount,
    };
  }

  async createCategory(data: Partial<ICategory>) {
    const slug = data.slug || generateSlug(data.name || '');
    
    const existing = await Category.findOne({ slug });
    if (existing) {
      throw new ConflictError(`Category with slug '${slug}' already exists`);
    }

    const category = await Category.create({
      ...data,
      slug,
    });

    return category;
  }

  async updateCategory(id: string, updates: Partial<ICategory>) {
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    if (updates.name && !updates.slug) {
      updates.slug = generateSlug(updates.name);
    }

    if (updates.slug && updates.slug !== category.slug) {
      const existing = await Category.findOne({ slug: updates.slug, _id: { $ne: id } });
      if (existing) {
        throw new ConflictError(`Category with slug '${updates.slug}' already exists`);
      }
    }

    Object.assign(category, updates);
    await category.save();

    return category;
  }

  async deleteCategory(id: string) {
    const category = await Category.findById(id);
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    const itemDependencyCount = await MenuItem.countDocuments({ categoryId: id });
    if (itemDependencyCount > 0) {
      throw new BadRequestError(
        `Cannot delete category '${category.name}' because it contains ${itemDependencyCount} menu item(s). Please move or delete the menu items first, or deactivate the category.`
      );
    }

    await Category.findByIdAndDelete(id);
    return { message: 'Category deleted successfully' };
  }
}

export const categoryService = new CategoryService();
