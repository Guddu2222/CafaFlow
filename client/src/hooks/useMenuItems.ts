import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { menuApi } from '../services/menuApi';
import { MenuQueryFilters, CreateMenuItemDTO, UpdateMenuItemDTO, PaginatedMenuItems } from '../types';

export const MENU_QUERY_KEY = ['menuItems'];
export const CATALOG_STATS_QUERY_KEY = ['catalogStats'];

export const useMenuItems = (filters: MenuQueryFilters = {}) => {
  return useQuery<PaginatedMenuItems>({
    queryKey: [...MENU_QUERY_KEY, filters],
    queryFn: async () => {
      const response = await menuApi.getMenuItems(filters);
      return response.data || {
        items: [],
        pagination: {
          page: 1,
          limit: 12,
          totalItems: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };
    },
    placeholderData: keepPreviousData,
  });
};

export const useMenuItem = (idOrSlug: string) => {
  return useQuery({
    queryKey: ['menuItem', idOrSlug],
    queryFn: async () => {
      if (!idOrSlug) return null;
      const response = await menuApi.getMenuItemByIdOrSlug(idOrSlug);
      return response.data || null;
    },
    enabled: Boolean(idOrSlug),
  });
};

export const useCatalogStats = () => {
  return useQuery({
    queryKey: CATALOG_STATS_QUERY_KEY,
    queryFn: async () => {
      const response = await menuApi.getCatalogStats();
      return response.data || {
        totalItems: 0,
        activeItems: 0,
        unavailableItems: 0,
        totalCategories: 0,
      };
    },
  });
};

export const useCreateMenuItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMenuItemDTO) => menuApi.createMenuItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CATALOG_STATS_QUERY_KEY });
    },
  });
};

export const useUpdateMenuItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMenuItemDTO }) =>
      menuApi.updateMenuItem(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['menuItem', variables.id] });
      queryClient.invalidateQueries({ queryKey: CATALOG_STATS_QUERY_KEY });
    },
  });
};

export const useDeleteMenuItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => menuApi.deleteMenuItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MENU_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CATALOG_STATS_QUERY_KEY });
    },
  });
};
