import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { warrantyRegistrationLimiter } from '../middleware/rateLimiter.middleware';
import { requireTurnstile } from '../turnstile/turnstile.middleware';
import { objectIdParam } from '../utils/validation';
import {
    createWarrantyRegistration,
    listWarrantyRegistrations,
    updateWarrantyRegistrationStatus,
} from './warranty-registration.controller';
import {
    createWarrantyRegistrationSchema,
    listWarrantyRegistrationsQuerySchema,
    updateWarrantyStatusSchema,
} from './warranty-registration.schemas';

export const warrantyRegistrationPublicRoutes = Router();
export const adminWarrantyRegistrationRoutes = Router();

// Public: the storefront's Warranty Registration form. Anonymous write, hence
// its own limiter and the bot check.
warrantyRegistrationPublicRoutes.post(
    '/',
    warrantyRegistrationLimiter,
    validate({ body: createWarrantyRegistrationSchema }),
    requireTurnstile,
    createWarrantyRegistration as RequestHandler
);

// Admin: every route on this router is admin-only.
adminWarrantyRegistrationRoutes.use(...adminGuard);

adminWarrantyRegistrationRoutes.get(
    '/',
    validate({ query: listWarrantyRegistrationsQuerySchema }),
    listWarrantyRegistrations as RequestHandler
);

adminWarrantyRegistrationRoutes.patch(
    '/:id/status',
    validate({ params: objectIdParam('id'), message: 'Invalid registration ID' }),
    validate({ body: updateWarrantyStatusSchema }),
    updateWarrantyRegistrationStatus as RequestHandler
);
