import { apiClient } from './apiClient';
import { Category, CreateCategoryDTO, UpdateCategoryDTO, ApiResponse } from '../types';

export const categoryApi = {
  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    return apiClient.get<Category[]>('/categories');
  },

  getCategoryById: async (id: string): Promise<ApiResponse<Category>> => {
    return apiClient.get<Category>(`/categories/${id}`);
  },

  createCategory: async (data: CreateCategoryDTO): Promise<ApiResponse<Category>> => {
    return apiClient.post<Category>('/categories', data);
  },

  updateCategory: async (id: string, data: UpdateCategoryDTO): Promise<ApiResponse<Category>> => {
    return apiClient.patch<Category>(`/categories/${id}`, data);
  },

  deleteCategory: async (id: string): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.delete<{ message: string }>(`/categories/${id}`);
  },
};
