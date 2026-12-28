import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
    getAdminJustDropped,
    getPublicJustDropped,
    updateAdminJustDropped,
} from './just-dropped.controller';
import { justDroppedSettingsSchema } from './just-dropped.schemas';

export const justDroppedPublicRoutes = Router();
export const adminJustDroppedRoutes = Router();

// Public: read by the storefront homepage.
justDroppedPublicRoutes.get('/', getPublicJustDropped as RequestHandler);

// Admin: the one place the homepage "Just dropped" picks are managed.
adminJustDroppedRoutes.use(...adminGuard);
adminJustDroppedRoutes.get('/', getAdminJustDropped as RequestHandler);
adminJustDroppedRoutes.put(
    '/',
    validate({ body: justDroppedSettingsSchema }),
    updateAdminJustDropped as RequestHandler
);
