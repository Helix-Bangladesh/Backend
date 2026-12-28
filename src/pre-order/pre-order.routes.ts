import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { preOrderLimiter } from '../middleware/rateLimiter.middleware';
import { requireTurnstile } from '../turnstile/turnstile.middleware';
import { objectIdParam } from '../utils/validation';
import { createPreOrder, listPreOrders, updatePreOrderStatus } from './pre-order.controller';
import {
    createPreOrderSchema,
    listPreOrdersQuerySchema,
    updatePreOrderStatusSchema,
} from './pre-order.schemas';

export const preOrderPublicRoutes = Router();
export const adminPreOrderRoutes = Router();

// Public: the storefront's Pre-order form. Anonymous write, hence its own
// limiter and the bot check.
preOrderPublicRoutes.post(
    '/',
    preOrderLimiter,
    validate({ body: createPreOrderSchema }),
    requireTurnstile,
    createPreOrder as RequestHandler
);

// Admin: every route on this router is admin-only.
adminPreOrderRoutes.use(...adminGuard);

adminPreOrderRoutes.get(
    '/',
    validate({ query: listPreOrdersQuerySchema }),
    listPreOrders as RequestHandler
);

adminPreOrderRoutes.patch(
    '/:id/status',
    validate({ params: objectIdParam('id'), message: 'Invalid pre-order ID' }),
    validate({ body: updatePreOrderStatusSchema }),
    updatePreOrderStatus as RequestHandler
);
