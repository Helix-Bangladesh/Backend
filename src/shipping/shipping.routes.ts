import { Router, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { adminGuard, protect } from '../middleware/auth.middleware';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { guestOrderLimiter } from '../middleware/rateLimiter.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  getAdminShippingSettings,
  getPublicShippingRates,
  quoteShipping,
  updateAdminShippingSettings,
} from './shipping.controller';
import { shippingSettingsSchema } from './shipping.schemas';

export const shippingRoutes = Router();
export const adminShippingSettingsRoutes = Router();

shippingRoutes.get('/rates', getPublicShippingRates as RequestHandler);
shippingRoutes.post('/quote', protect as RequestHandler, quoteShipping as RequestHandler);

// The same quote for a shopper without an account. A throwaway user id means no
// per-customer coupon history is found at quote time; the real per-customer limit
// is still enforced when the order is placed.
shippingRoutes.post(
  '/quote-guest',
  guestOrderLimiter,
  ((req, _res, next) => {
    (req as AuthenticatedRequest).user = { id: new mongoose.Types.ObjectId().toString(), role: 'user' };
    next();
  }) as RequestHandler,
  quoteShipping as RequestHandler
);

// Every route on this router is admin-only.
adminShippingSettingsRoutes.use(...adminGuard);

adminShippingSettingsRoutes.get('/shipping', getAdminShippingSettings as RequestHandler);
adminShippingSettingsRoutes.put(
  '/shipping',
  validate({ body: shippingSettingsSchema }),
  updateAdminShippingSettings as RequestHandler
);

