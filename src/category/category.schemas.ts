import { z } from 'zod';
import { safeUrlSchema } from '../utils/validation';
import {
  MAX_CATEGORY_IMAGE_ALT_LENGTH,
  MAX_CATEGORY_IMAGE_URL_LENGTH,
  MAX_CATEGORY_NAME_LENGTH,
  MAX_CATEGORY_SLUG_LENGTH,
} from './category.model';

const nameField = z
  .string()
  .trim()
  .min(1, 'Category name is required')
  .max(MAX_CATEGORY_NAME_LENGTH, `Category name cannot exceed ${MAX_CATEGORY_NAME_LENGTH} characters`);

/** Optional on create — the service derives it from `name` when absent. */
const slugField = z
  .string()
  .trim()
  .max(MAX_CATEGORY_SLUG_LENGTH, `Category slug cannot exceed ${MAX_CATEGORY_SLUG_LENGTH} characters`);

const imageUrlField = safeUrlSchema().max(
  MAX_CATEGORY_IMAGE_URL_LENGTH,
  `Image URL cannot exceed ${MAX_CATEGORY_IMAGE_URL_LENGTH} characters`
);

const imageAltField = z
  .string()
  .trim()
  .max(MAX_CATEGORY_IMAGE_ALT_LENGTH, `Alt text cannot exceed ${MAX_CATEGORY_IMAGE_ALT_LENGTH} characters`);

export const createCategorySchema = z.object({
  name: nameField,
  slug: slugField.optional(),
  imageUrl: imageUrlField.optional(),
  imageAlt: imageAltField.optional(),
  order: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

/** No `slug`: the slug is fixed at creation so products keep pointing at it. */
export const updateCategorySchema = z.object({
  name: nameField.optional(),
  imageUrl: imageUrlField.optional(),
  imageAlt: imageAltField.optional(),
  order: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
