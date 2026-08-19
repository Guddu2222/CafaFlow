import { apiClient } from './apiClient';
import {
  MenuItem,
  CreateMenuItemDTO,
  UpdateMenuItemDTO,
  MenuQueryFilters,
  PaginatedMenuItems,
  CatalogStats,
  ApiResponse,
} from '../types';

export const menuApi = {
  getMenuItems: async (filters: MenuQueryFilters = {}): Promise<ApiResponse<PaginatedMenuItems>> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.isVeg !== undefined) params.append('isVeg', filters.isVeg.toString());
    if (filters.isAvailable !== undefined) params.append('isAvailable', filters.isAvailable.toString());
    if (filters.tags) params.append('tags', filters.tags);
    if (filters.sort) params.append('sort', filters.sort);

    const queryString = params.toString();
    const endpoint = `/menu${queryString ? `?${queryString}` : ''}`;
    return apiClient.get<PaginatedMenuItems>(endpoint);
  },

  getMenuItemByIdOrSlug: async (idOrSlug: string): Promise<ApiResponse<MenuItem>> => {
    return apiClient.get<MenuItem>(`/menu/${idOrSlug}`);
  },

  getCatalogStats: async (): Promise<ApiResponse<CatalogStats>> => {
    return apiClient.get<CatalogStats>('/menu/stats');
  },

  createMenuItem: async (data: CreateMenuItemDTO): Promise<ApiResponse<MenuItem>> => {
    return apiClient.post<MenuItem>('/menu', data);
  },

  updateMenuItem: async (id: string, data: UpdateMenuItemDTO): Promise<ApiResponse<MenuItem>> => {
    return apiClient.patch<MenuItem>(`/menu/${id}`, data);
  },

  deleteMenuItem: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.delete<{ message: string }>(`/menu/${id}`);
  },
};
