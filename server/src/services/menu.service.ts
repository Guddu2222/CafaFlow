import { MenuItem, IMenuItem, ICreateMenuItemInput, IUpdateMenuItemInput } from '../models/MenuItem.js';
import { Category } from '../models/Category.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';
import { Types } from 'mongoose';

const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export interface IMenuQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  tags?: string;
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'name_asc' | 'newest';
  includeUnavailable?: boolean;
}

export class MenuService {
  async getMenuItems(options: IMenuQueryOptions) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 12));
    const skip = (page - 1) * limit;

    const filter: any = {};

    // Availability filter
    if (options.isAvailable !== undefined) {
      filter.isAvailable = options.isAvailable;
    } else if (!options.includeUnavailable) {
      // By default customers see all items but can filter available ones
    }

    // Vegetarian filter
    if (options.isVeg !== undefined) {
      filter.isVeg = options.isVeg;
    }

    // Category filter (can be slug or ObjectId)
    if (options.category && options.category !== 'all') {
      if (Types.ObjectId.isValid(options.category)) {
        filter.categoryId = new Types.ObjectId(options.category);
      } else {
        const cat = await Category.findOne({ slug: options.category });
        if (cat) {
          filter.categoryId = cat._id;
        } else {
          // Non-existent category returns empty set
          filter.categoryId = new Types.ObjectId();
        }
      }
    }

    // Tags filter
    if (options.tags) {
      const tagList = options.tags.split(',').map((t) => t.trim());
      filter.tags = { $in: tagList };
    }

    // Search query (sanitized, regex-safe)
    if (options.search && options.search.trim() !== '') {
      const searchRegex = new RegExp(options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { tags: searchRegex },
        { ingredients: searchRegex },
      ];
    }

    // Sorting
    let sortOption: any = { displayOrder: 1, createdAt: -1 };
    if (options.sort === 'price_asc') {
      sortOption = { price: 1 };
    } else if (options.sort === 'price_desc') {
      sortOption = { price: -1 };
    } else if (options.sort === 'name_asc') {
      sortOption = { name: 1 };
    } else if (options.sort === 'newest') {
      sortOption = { createdAt: -1 };
    } else if (options.sort === 'popular') {
      sortOption = { displayOrder: 1, createdAt: -1 };
    }

    const totalItems = await MenuItem.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / limit) || 1;

    const items = await MenuItem.find(filter)
      .populate('categoryId', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    return {
      items,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async getMenuItemByIdOrSlug(identifier: string) {
    let item;
    if (Types.ObjectId.isValid(identifier)) {
      item = await MenuItem.findById(identifier).populate('categoryId', 'name slug');
    }
    if (!item) {
      item = await MenuItem.findOne({ slug: identifier }).populate('categoryId', 'name slug');
    }
    if (!item) {
      throw new NotFoundError('Menu item not found');
    }
    return item;
  }

  async createMenuItem(data: ICreateMenuItemInput) {
    const category = await Category.findById(data.categoryId);
    if (!category) {
      throw new NotFoundError('Invalid category ID');
    }

    const slug = data.slug || generateSlug(data.name || '');

    const existing = await MenuItem.findOne({ slug });
    if (existing) {
      throw new ConflictError(`Menu item with slug '${slug}' already exists`);
    }

    const menuItem = await MenuItem.create({
      ...data,
      slug,
      image: data.image || (data.images && data.images.length > 0 ? data.images[0] : ''),
    });

    return menuItem.populate('categoryId', 'name slug');
  }

  async updateMenuItem(id: string, updates: IUpdateMenuItemInput) {
    const menuItem = await MenuItem.findById(id);
    if (!menuItem) {
      throw new NotFoundError('Menu item not found');
    }

    if (updates.categoryId) {
      const category = await Category.findById(updates.categoryId);
      if (!category) {
        throw new NotFoundError('Invalid category ID');
      }
    }

    if (updates.name && !updates.slug) {
      updates.slug = generateSlug(updates.name);
    }

    if (updates.slug && updates.slug !== menuItem.slug) {
      const existing = await MenuItem.findOne({ slug: updates.slug, _id: { $ne: id } });
      if (existing) {
        throw new ConflictError(`Menu item with slug '${updates.slug}' already exists`);
      }
    }

    if (updates.images && updates.images.length > 0 && !updates.image) {
      updates.image = updates.images[0];
    }

    Object.assign(menuItem, updates);
    await menuItem.save();

    return menuItem.populate('categoryId', 'name slug');
  }

  async deleteMenuItem(id: string) {
    const menuItem = await MenuItem.findById(id);
    if (!menuItem) {
      throw new NotFoundError('Menu item not found');
    }

    await MenuItem.findByIdAndDelete(id);
    return { message: 'Menu item deleted successfully' };
  }

  async getCatalogStats() {
    const totalItems = await MenuItem.countDocuments();
    const activeItems = await MenuItem.countDocuments({ isAvailable: true });
    const unavailableItems = await MenuItem.countDocuments({ isAvailable: false });
    const totalCategories = await Category.countDocuments();

    return {
      totalItems,
      activeItems,
      unavailableItems,
      totalCategories,
    };
  }
}

export const menuService = new MenuService();
