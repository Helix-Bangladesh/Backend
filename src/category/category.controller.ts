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
  categorySnapshot,
  createCategory,
  deleteCategory,
  listActiveCategories,
  listAllCategories,
  updateCategory,
} from './category.service';
import type { CreateCategoryInput, UpdateCategoryInput } from './category.schemas';

const getParamId = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? value[0] : value ?? '';

const isObjectId = (value: string): boolean => mongoose.Types.ObjectId.isValid(value);

const sendCategoryError = (res: Response, error: unknown, label: string): void => {
  const err = error as { statusCode?: number; message?: string; code?: string };

  if (err.statusCode === 400 || err.statusCode === 404 || err.statusCode === 409) {
    res.status(err.statusCode).json({ success: false, message: err.message, code: err.code });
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

  if ((error as { code?: number }).code === 11000) {
    res.status(409).json({ success: false, message: 'Category slug must be unique' });
    return;
  }

  console.error(label, error);
  res.status(500).json({ success: false, message: 'Internal server error' });
};

/* ─────────────────────────── public reads ─────────────────────────── */

export const listPublicCategories = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  res.json({ success: true, categories: await listActiveCategories() });
};

/* ──────────────────────────── admin reads ─────────────────────────── */

export const listAdminCategories = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  res.json({ success: true, categories: await listAllCategories() });
};

/* ──────────────────────────── admin writes ────────────────────────── */

export const createAdminCategory = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const category = await createCategory(req.body as CreateCategoryInput);

    await recordActivity(req, {
      action: 'CREATE',
      entityType: 'CATEGORY',
      entityId: category.id,
      entityName: category.name,
      after: categorySnapshot(category),
    });

    res.status(201).json({ success: true, category });
  } catch (error) {
    sendCategoryError(res, error, '[createAdminCategory]');
  }
};

export const updateAdminCategory = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const id = getParamId(req.params.id);
    if (!isObjectId(id)) {
      res.status(400).json({ success: false, message: 'Invalid category ID' });
      return;
    }

    const result = await updateCategory(id, req.body as UpdateCategoryInput);

    if (!result) {
      res.status(404).json({ success: false, message: 'Category not found' });
      return;
    }

    const changes = buildActivityChanges(
      categorySnapshot(result.before),
      categorySnapshot(result.after)
    );

    if (changes.changedFields.length > 0) {
      await recordActivity(req, {
        action: resolveUpdateAction(changes.changedFields),
        entityType: 'CATEGORY',
        entityId: result.after.id,
        entityName: result.after.name,
        before: changes.before,
        after: changes.after,
        metadata: { changedFields: changes.changedFields },
      });
    }

    res.json({ success: true, category: result.after });
  } catch (error) {
    sendCategoryError(res, error, '[updateAdminCategory]');
  }
};

export const deleteAdminCategory = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const id = getParamId(req.params.id);
    if (!isObjectId(id)) {
      res.status(400).json({ success: false, message: 'Invalid category ID' });
      return;
    }

    const category = await deleteCategory(id);

    if (!category) {
      res.status(404).json({ success: false, message: 'Category not found' });
      return;
    }

    await recordActivity(req, {
      action: 'DELETE',
      entityType: 'CATEGORY',
      entityId: category.id,
      entityName: category.name,
      before: categorySnapshot(category),
    });

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    sendCategoryError(res, error, '[deleteAdminCategory]');
  }
};
