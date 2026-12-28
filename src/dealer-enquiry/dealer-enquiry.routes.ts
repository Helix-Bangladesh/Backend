import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { dealerEnquiryLimiter } from '../middleware/rateLimiter.middleware';
import { requireTurnstile } from '../turnstile/turnstile.middleware';
import { objectIdParam } from '../utils/validation';
import {
    createDealerEnquiry,
    listDealerEnquiries,
    updateDealerEnquiryStatus,
} from './dealer-enquiry.controller';
import {
    createDealerEnquirySchema,
    listDealerEnquiriesQuerySchema,
    updateDealerEnquiryStatusSchema,
} from './dealer-enquiry.schemas';

export const dealerEnquiryPublicRoutes = Router();
export const adminDealerEnquiryRoutes = Router();

// Public: the storefront's Dealer Enquiry form. Anonymous write, hence its own
// limiter and the bot check.
dealerEnquiryPublicRoutes.post(
    '/',
    dealerEnquiryLimiter,
    validate({ body: createDealerEnquirySchema }),
    requireTurnstile,
    createDealerEnquiry as RequestHandler
);

// Admin: every route on this router is admin-only.
adminDealerEnquiryRoutes.use(...adminGuard);

adminDealerEnquiryRoutes.get(
    '/',
    validate({ query: listDealerEnquiriesQuerySchema }),
    listDealerEnquiries as RequestHandler
);

adminDealerEnquiryRoutes.patch(
    '/:id/status',
    validate({ params: objectIdParam('id'), message: 'Invalid enquiry ID' }),
    validate({ body: updateDealerEnquiryStatusSchema }),
    updateDealerEnquiryStatus as RequestHandler
);
