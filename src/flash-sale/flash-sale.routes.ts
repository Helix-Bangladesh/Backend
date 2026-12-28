import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { getAdminFlashSale, getPublicFlashSale, updateAdminFlashSale } from './flash-sale.controller';
import { flashSaleSettingsSchema } from './flash-sale.schemas';

export const flashSalePublicRoutes = Router();
export const adminFlashSaleRoutes = Router();

// Public: read by the storefront homepage.
flashSalePublicRoutes.get('/', getPublicFlashSale as RequestHandler);

// Admin: the one place the sale is managed. Every route here is admin-only.
adminFlashSaleRoutes.use(...adminGuard);
adminFlashSaleRoutes.get('/', getAdminFlashSale as RequestHandler);
adminFlashSaleRoutes.put(
    '/',
    validate({ body: flashSaleSettingsSchema }),
    updateAdminFlashSale as RequestHandler
);
