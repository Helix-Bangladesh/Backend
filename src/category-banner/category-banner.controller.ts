import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sanitizeValidationMessages } from '../middleware/error.middleware';
import {
  buildActivityChanges,
  recordActivity,
  resolveUpdateAction,
} from '../activity-log/activity-log.service';
import {
  createCategoryBanner,
  deleteCategoryBanner,
  getCategoryBannerById,
  listActiveCategoryBanners,
  listAllCategoryBanners,
  updateCategoryBanner,
} from './category-banner.service';
import type {
  CreateCategoryBannerInput,
  UpdateCategoryBannerInput,
} from './category-banner.schemas';

const getParamId = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? value[0] : value ?? '';

const isObjectId = (value: string): boolean => mongoose.Types.ObjectId.isValid(value);

const sendCategoryBannerError = (res: Response, error: unknown, label: string): void => {
  const err = error as { statusCode?: number; message?: string; code?: string };

  if (err.statusCode === 400 || err.statusCode === 404 || err.statusCode === 409) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: sanitizeValidationMessages(error),
    });
    return;
  }

  console.error(label, error);
  res.status(500).json({ success: false, message: 'Internal server error' });
};

/** Storefront: the active category banners. */
export const listPublicCategoryBanners = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  res.json({ success: true, banners: await listActiveCategoryBanners() });
};

export const listAdminCategoryBanners = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  res.json({ success: true, banners: await listAllCategoryBanners() });
};

export const createAdminCategoryBanner = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const banner = await createCategoryBanner(req.body as CreateCategoryBannerInput);

    await recordActivity(req, {
      action: 'CREATE',
      entityType: 'CATEGORY_BANNER',
      entityId: banner.id,
      entityName: banner.altText || banner.categorySlug,
      after: {
        categorySlug: banner.categorySlug,
        imageUrl: banner.imageUrl,
        targetUrl: banner.targetUrl,
        isActive: banner.isActive,
      },
    });

    res.status(201).json({ success: true, banner });
  } catch (error) {
    sendCategoryBannerError(res, error, '[createAdminCategoryBanner]');
  }
};

export const updateAdminCategoryBanner = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const id = getParamId(req.params.id);
    if (!isObjectId(id)) {
      res.status(400).json({ success: false, message: 'Invalid category banner ID' });
      return;
    }

    const before = await getCategoryBannerById(id);
    if (!before) {
      res.status(404).json({ success: false, message: 'Category banner not found' });
      return;
    }

    const banner = await updateCategoryBanner(id, req.body as UpdateCategoryBannerInput);
    if (!banner) {
      res.status(404).json({ success: false, message: 'Category banner not found' });
      return;
    }

    const changes = buildActivityChanges(
      before as unknown as Record<string, unknown>,
      banner as unknown as Record<string, unknown>
    );

    if (changes.changedFields.length > 0) {
      await recordActivity(req, {
        action: resolveUpdateAction(changes.changedFields),
        entityType: 'CATEGORY_BANNER',
        entityId: banner.id,
        entityName: banner.altText || banner.categorySlug,
        before: changes.before,
        after: changes.after,
        metadata: { changedFields: changes.changedFields },
      });
    }

    res.json({ success: true, banner });
  } catch (error) {
    sendCategoryBannerError(res, error, '[updateAdminCategoryBanner]');
  }
};

export const deleteAdminCategoryBanner = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const id = getParamId(req.params.id);
    if (!isObjectId(id)) {
      res.status(400).json({ success: false, message: 'Invalid category banner ID' });
      return;
    }

    const before = await getCategoryBannerById(id);
    const removed = await deleteCategoryBanner(id);

    if (!removed) {
      res.status(404).json({ success: false, message: 'Category banner not found' });
      return;
    }

    await recordActivity(req, {
      action: 'DELETE',
      entityType: 'CATEGORY_BANNER',
      entityId: id,
      entityName: before?.altText || before?.categorySlug,
      before: before
        ? {
            categorySlug: before.categorySlug,
            imageUrl: before.imageUrl,
            targetUrl: before.targetUrl,
            isActive: before.isActive,
          }
        : undefined,
    });

    res.json({ success: true });
  } catch (error) {
    sendCategoryBannerError(res, error, '[deleteAdminCategoryBanner]');
  }
};
