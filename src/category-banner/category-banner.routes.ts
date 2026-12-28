import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { objectIdParam } from '../utils/validation';
import {
  createAdminCategoryBanner,
  deleteAdminCategoryBanner,
  listAdminCategoryBanners,
  listPublicCategoryBanners,
  updateAdminCategoryBanner,
} from './category-banner.controller';
import {
  createCategoryBannerSchema,
  updateCategoryBannerSchema,
} from './category-banner.schemas';

export const categoryBannerPublicRoutes = Router();
export const adminCategoryBannerRoutes = Router();

// Public: consumed by the homepage category sections.
categoryBannerPublicRoutes.get('/', listPublicCategoryBanners as RequestHandler);

// Admin: every route on this router is admin-only.
adminCategoryBannerRoutes.use(...adminGuard);

adminCategoryBannerRoutes.get('/', listAdminCategoryBanners as RequestHandler);

adminCategoryBannerRoutes.post(
  '/',
  validate({ body: createCategoryBannerSchema }),
  createAdminCategoryBanner as RequestHandler
);

adminCategoryBannerRoutes.patch(
  '/:id',
  validate({ params: objectIdParam('id'), message: 'Invalid category banner ID' }),
  validate({ body: updateCategoryBannerSchema }),
  updateAdminCategoryBanner as RequestHandler
);

adminCategoryBannerRoutes.delete(
  '/:id',
  validate({ params: objectIdParam('id'), message: 'Invalid category banner ID' }),
  deleteAdminCategoryBanner as RequestHandler
);

export default adminCategoryBannerRoutes;
