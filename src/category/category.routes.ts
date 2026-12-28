import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { objectIdParam } from '../utils/validation';
import {
  createAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  listPublicCategories,
  updateAdminCategory,
} from './category.controller';
import { createCategorySchema, updateCategorySchema } from './category.schemas';

export const categoryPublicRoutes = Router();
export const adminCategoryRoutes = Router();

// Public: the storefront's categories (home bento, shop, menus, search).
categoryPublicRoutes.get('/', listPublicCategories as RequestHandler);

// Admin: categories are added, edited, hidden and deleted here.
adminCategoryRoutes.use(...adminGuard);

adminCategoryRoutes.get('/', listAdminCategories as RequestHandler);

adminCategoryRoutes.post(
  '/',
  validate({ body: createCategorySchema }),
  createAdminCategory as RequestHandler
);

adminCategoryRoutes.patch(
  '/:id',
  validate({ body: updateCategorySchema }),
  validate({ params: objectIdParam('id'), message: 'Invalid category ID' }),
  updateAdminCategory as RequestHandler
);

adminCategoryRoutes.delete(
  '/:id',
  validate({ params: objectIdParam('id'), message: 'Invalid category ID' }),
  deleteAdminCategory as RequestHandler
);
