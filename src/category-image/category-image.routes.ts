import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  listAdminCategoryImages,
  listPublicCategoryImages,
  upsertAdminCategoryImage,
} from './category-image.controller';
import { upsertCategoryImageSchema } from './category-image.schemas';

export const categoryImagePublicRoutes = Router();
export const adminCategoryImageRoutes = Router();

// Public: consumed by the homepage categories, shop circles and menu tiles.
categoryImagePublicRoutes.get('/', listPublicCategoryImages as RequestHandler);

// Admin: every route on this router is admin-only.
adminCategoryImageRoutes.use(...adminGuard);

adminCategoryImageRoutes.get('/', listAdminCategoryImages as RequestHandler);

adminCategoryImageRoutes.post(
  '/',
  validate({ body: upsertCategoryImageSchema }),
  upsertAdminCategoryImage as RequestHandler
);

export default adminCategoryImageRoutes;
