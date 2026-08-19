import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import { categoryService } from '../services/category.service.js';
import { createCategorySchema, updateCategorySchema } from '../validations/categoryValidation.js';

export const getCategories = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const includeInactive = req.user?.role === 'ADMIN' || req.user?.role === 'MANAGER';
    const categories = await categoryService.getAllCategories(includeInactive);
    res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Category retrieved successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = createCategorySchema.parse(req.body);
    const category = await categoryService.createCategory(validated);
    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = updateCategorySchema.parse(req.body);
    const category = await categoryService.updateCategory(req.params.id, validated);
    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await categoryService.deleteCategory(req.params.id);
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
