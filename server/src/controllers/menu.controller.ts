import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import { menuService } from '../services/menu.service.js';
import { createMenuItemSchema, updateMenuItemSchema, menuQuerySchema } from '../validations/menuValidation.js';

export const getMenuItems = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const query = menuQuerySchema.parse(req.query);
    const includeUnavailable = req.user?.role === 'ADMIN' || req.user?.role === 'MANAGER';
    
    const result = await menuService.getMenuItems({
      ...query,
      includeUnavailable,
    });

    res.status(200).json({
      success: true,
      message: 'Menu items retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getMenuItemByIdOrSlug = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const menuItem = await menuService.getMenuItemByIdOrSlug(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Menu item retrieved successfully',
      data: menuItem,
    });
  } catch (error) {
    next(error);
  }
};

export const createMenuItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = createMenuItemSchema.parse(req.body);
    const menuItem = await menuService.createMenuItem(validated);
    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      data: menuItem,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMenuItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = updateMenuItemSchema.parse(req.body);
    const menuItem = await menuService.updateMenuItem(req.params.id, validated);
    res.status(200).json({
      success: true,
      message: 'Menu item updated successfully',
      data: menuItem,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMenuItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await menuService.deleteMenuItem(req.params.id);
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export const getCatalogStats = async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await menuService.getCatalogStats();
    res.status(200).json({
      success: true,
      message: 'Catalog statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
