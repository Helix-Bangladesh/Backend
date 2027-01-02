import { Router, type RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { createSingleFileUpload } from '../middleware/multipart-upload';
import {
  cubexoWarrantyCheckLimiter,
  cubexoWarrantyRegistrationLimiter,
} from '../middleware/rateLimiter.middleware';
import { validate } from '../middleware/validate.middleware';
import { requireTurnstile } from '../turnstile/turnstile.middleware';
import { objectIdParam } from '../utils/validation';
import { CUBEXO_INVOICE_MAX_BYTES } from './cubexo-warranty.constants';
import {
  adminCreateProduct,
  adminCreateSerial,
  adminDownloadInvoice,
  adminExportRegistrations,
  adminGetRegistration,
  adminImportSerials,
  adminListProducts,
  adminListRegistrations,
  adminListSerials,
  adminOverview,
  adminUpdateProduct,
  adminUpdateRegistration,
  adminUpdateRegistrationStatus,
  adminUpdateSerialStatus,
  publicCheckWarranty,
  publicListProducts,
  publicRegisterWarranty,
} from './cubexo-warranty.controller';
import {
  cubexoCheckWarrantySchema,
  cubexoCreateProductSchema,
  cubexoCreateSerialSchema,
  cubexoImportSerialsSchema,
  cubexoProductListQuerySchema,
  cubexoPublicRegistrationSchema,
  cubexoRegistrationListQuerySchema,
  cubexoSerialListQuerySchema,
  cubexoUpdateProductSchema,
  cubexoUpdateRegistrationSchema,
  cubexoUpdateRegistrationStatusSchema,
  cubexoUpdateSerialStatusSchema,
} from './cubexo-warranty.schemas';

export const cubexoPublicRoutes = Router();
export const adminCubexoWarrantyRoutes = Router();

const registrationUpload = createSingleFileUpload({
  maxBytes: CUBEXO_INVOICE_MAX_BYTES,
  tooLargeMessage: 'Receipt must be 5 MB or smaller',
});

/* ── Public CUBEXO HITECH warranty routes ─────────────────────────────── */

cubexoPublicRoutes.get('/products', publicListProducts as RequestHandler);

cubexoPublicRoutes.post(
  '/warranty',
  cubexoWarrantyRegistrationLimiter,
  requireTurnstile,
  registrationUpload,
  validate({
    body: cubexoPublicRegistrationSchema,
    message: 'Please check the registration details',
  }),
  publicRegisterWarranty as RequestHandler
);

cubexoPublicRoutes.post(
  '/check-warranty',
  cubexoWarrantyCheckLimiter,
  requireTurnstile,
  validate({ body: cubexoCheckWarrantySchema, message: 'Please check the verification details' }),
  publicCheckWarranty as RequestHandler
);

/* ── Admin CUBEXO warranty management (existing admin session) ────────── */

adminCubexoWarrantyRoutes.use(...adminGuard);

adminCubexoWarrantyRoutes.get('/overview', adminOverview as RequestHandler);

adminCubexoWarrantyRoutes.get(
  '/registrations',
  validate({ query: cubexoRegistrationListQuerySchema }),
  adminListRegistrations as RequestHandler
);

adminCubexoWarrantyRoutes.get(
  '/registrations/export',
  validate({ query: cubexoRegistrationListQuerySchema }),
  adminExportRegistrations as RequestHandler
);

adminCubexoWarrantyRoutes.get(
  '/registrations/:id',
  validate({ params: objectIdParam('id'), message: 'Invalid registration ID' }),
  adminGetRegistration as RequestHandler
);

adminCubexoWarrantyRoutes.get(
  '/registrations/:id/invoice',
  validate({ params: objectIdParam('id'), message: 'Invalid registration ID' }),
  adminDownloadInvoice as RequestHandler
);

adminCubexoWarrantyRoutes.patch(
  '/registrations/:id',
  validate({ params: objectIdParam('id'), message: 'Invalid registration ID' }),
  validate({ body: cubexoUpdateRegistrationSchema }),
  adminUpdateRegistration as unknown as RequestHandler
);

adminCubexoWarrantyRoutes.patch(
  '/registrations/:id/status',
  validate({ params: objectIdParam('id'), message: 'Invalid registration ID' }),
  validate({ body: cubexoUpdateRegistrationStatusSchema }),
  adminUpdateRegistrationStatus as unknown as RequestHandler
);

adminCubexoWarrantyRoutes.get(
  '/products',
  validate({ query: cubexoProductListQuerySchema }),
  adminListProducts as RequestHandler
);

adminCubexoWarrantyRoutes.post(
  '/products',
  validate({ body: cubexoCreateProductSchema }),
  adminCreateProduct as unknown as RequestHandler
);

adminCubexoWarrantyRoutes.patch(
  '/products/:id',
  validate({ params: objectIdParam('id'), message: 'Invalid product ID' }),
  validate({ body: cubexoUpdateProductSchema }),
  adminUpdateProduct as unknown as RequestHandler
);

adminCubexoWarrantyRoutes.get(
  '/serials',
  validate({ query: cubexoSerialListQuerySchema }),
  adminListSerials as RequestHandler
);

adminCubexoWarrantyRoutes.post(
  '/serials/import',
  validate({ body: cubexoImportSerialsSchema }),
  adminImportSerials as unknown as RequestHandler
);

adminCubexoWarrantyRoutes.post(
  '/serials',
  validate({ body: cubexoCreateSerialSchema }),
  adminCreateSerial as unknown as RequestHandler
);

adminCubexoWarrantyRoutes.patch(
  '/serials/:id/status',
  validate({ params: objectIdParam('id'), message: 'Invalid serial ID' }),
  validate({ body: cubexoUpdateSerialStatusSchema }),
  adminUpdateSerialStatus as unknown as RequestHandler
);
