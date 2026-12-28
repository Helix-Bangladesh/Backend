import { Router, RequestHandler } from 'express';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { requireTurnstile } from '../turnstile/turnstile.middleware';
import { objectIdParam } from '../utils/validation';
import { createGuestOrderSchema, createOrderSchema, trackOrderSchema } from './order.schemas';
import {
  createGuestOrder,
  createOrder,
  getMyOrders,
  getOrderById,
  trackOrderByPhone,
} from './order.controller';
import { guestOrderLimiter, orderLookupLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// `protect` runs first so the controller has req.user; validation runs before the
// controller, which casts req.body to the schema's inferred type.
// `requireTurnstile` sits last (after protect and validate) so an unauthenticated
// or malformed request never spends a Siteverify call — see its ordering note.
router.post(
  '/',
  protect as RequestHandler,
  validate({ body: createOrderSchema }),
  requireTurnstile,
  createOrder as RequestHandler
);
// Guest checkout: no account. Rate limited and bot-checked like the other anonymous writes.
router.post(
  '/guest',
  guestOrderLimiter,
  validate({ body: createGuestOrderSchema }),
  requireTurnstile,
  createGuestOrder as RequestHandler
);
// Look an order up by number + phone (guests have no order history page).
router.post(
  '/track',
  orderLookupLimiter,
  validate({ body: trackOrderSchema }),
  requireTurnstile,
  trackOrderByPhone as RequestHandler
);
router.get('/', protect as RequestHandler, getMyOrders as RequestHandler);
// The handler refuses a malformed id with 'Invalid order ID'; the param schema
// does it first, with that same wording, so the response is unchanged (P1.6.1).
router.get(
  '/:id',
  protect as RequestHandler,
  validate({ params: objectIdParam('id'), message: 'Invalid order ID' }),
  getOrderById as RequestHandler
);

export default router;
