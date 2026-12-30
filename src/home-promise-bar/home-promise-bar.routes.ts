import { Router, RequestHandler } from 'express';
import { adminGuard } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  getAdminHomePromiseBar,
  getPublicHomePromiseBar,
  updateAdminHomePromiseBar,
} from './home-promise-bar.controller';
import { homePromiseBarSettingsSchema } from './home-promise-bar.schemas';

export const homePromiseBarPublicRoutes = Router();
export const adminHomePromiseBarRoutes = Router();

homePromiseBarPublicRoutes.get('/', getPublicHomePromiseBar as RequestHandler);

adminHomePromiseBarRoutes.use(...adminGuard);
adminHomePromiseBarRoutes.get('/', getAdminHomePromiseBar as RequestHandler);
adminHomePromiseBarRoutes.put(
  '/',
  validate({ body: homePromiseBarSettingsSchema }),
  updateAdminHomePromiseBar as RequestHandler
);
