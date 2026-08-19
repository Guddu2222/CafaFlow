export interface CustomizationOption {
  name: string;
  priceModifier: number;
}

export interface CustomizationGroup {
  name: string;
  required: boolean;
  options: CustomizationOption[];
}

export interface MenuItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: {
    _id: string;
    name: string;
    slug: string;
  } | string;
  price: number;
  image?: string;
  images: string[];
  isVeg: boolean;
  isAvailable: boolean;
  preparationTime: number;
  tags: string[];
  ingredients: string[];
  allergens: string[];
  calories?: number;
  customizationGroups: CustomizationGroup[];
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuQueryFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  tags?: string;
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'name_asc' | 'newest';
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedMenuItems {
  items: MenuItem[];
  pagination: PaginationMeta;
}

export interface CatalogStats {
  totalItems: number;
  activeItems: number;
  unavailableItems: number;
  totalCategories: number;
}

export interface CreateMenuItemDTO {
  name: string;
  slug?: string;
  description: string;
  categoryId: string;
  price: number;
  image?: string;
  images?: string[];
  isVeg?: boolean;
  isAvailable?: boolean;
  preparationTime?: number;
  tags?: string[];
  ingredients?: string[];
  allergens?: string[];
  calories?: number;
  customizationGroups?: CustomizationGroup[];
  displayOrder?: number;
}

export type UpdateMenuItemDTO = Partial<CreateMenuItemDTO>;
