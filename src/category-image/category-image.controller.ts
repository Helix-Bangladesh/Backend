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
  getCategoryImageBySlug,
  listActiveCategoryImages,
  listAllCategoryImages,
  upsertCategoryImage,
} from './category-image.service';
import type { UpsertCategoryImageInput } from './category-image.schemas';

const sendCategoryImageError = (res: Response, error: unknown, label: string): void => {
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

/** Storefront: the active category images. */
export const listPublicCategoryImages = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  res.json({ success: true, images: await listActiveCategoryImages() });
};

export const listAdminCategoryImages = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  res.json({ success: true, images: await listAllCategoryImages() });
};

export const upsertAdminCategoryImage = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const input = req.body as UpsertCategoryImageInput;
    const before = await getCategoryImageBySlug(input.categorySlug);
    const image = await upsertCategoryImage(input);

    if (!before) {
      await recordActivity(req, {
        action: 'CREATE',
        entityType: 'CATEGORY_IMAGE',
        entityId: image.id,
        entityName: image.altText || image.categorySlug,
        after: {
          categorySlug: image.categorySlug,
          imageUrl: image.imageUrl,
          isActive: image.isActive,
        },
      });
    } else {
      const changes = buildActivityChanges(
        before as unknown as Record<string, unknown>,
        image as unknown as Record<string, unknown>
      );

      if (changes.changedFields.length > 0) {
        await recordActivity(req, {
          action: resolveUpdateAction(changes.changedFields),
          entityType: 'CATEGORY_IMAGE',
          entityId: image.id,
          entityName: image.altText || image.categorySlug,
          before: changes.before,
          after: changes.after,
          metadata: { changedFields: changes.changedFields },
        });
      }
    }

    res.status(before ? 200 : 201).json({ success: true, image });
  } catch (error) {
    sendCategoryImageError(res, error, '[upsertAdminCategoryImage]');
  }
};
