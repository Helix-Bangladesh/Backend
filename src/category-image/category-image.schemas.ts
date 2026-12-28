import { z } from 'zod';
import { safeUrlSchema } from '../utils/validation';
import {
  CATEGORY_IMAGE_SLUGS,
  MAX_CATEGORY_IMAGE_ALT_LENGTH,
  MAX_CATEGORY_IMAGE_URL_LENGTH,
} from './category-image.model';

const imageUrlField = safeUrlSchema()
  .min(1, 'Image URL is required')
  .max(
    MAX_CATEGORY_IMAGE_URL_LENGTH,
    `Image URL cannot exceed ${MAX_CATEGORY_IMAGE_URL_LENGTH} characters`
  );

const altTextField = z
  .string()
  .trim()
  .max(
    MAX_CATEGORY_IMAGE_ALT_LENGTH,
    `Alt text cannot exceed ${MAX_CATEGORY_IMAGE_ALT_LENGTH} characters`
  );

export const upsertCategoryImageSchema = z.object({
  categorySlug: z.enum(CATEGORY_IMAGE_SLUGS),
  imageUrl: imageUrlField,
  altText: altTextField.optional(),
  isActive: z.boolean().optional(),
});

export type UpsertCategoryImageInput = z.infer<typeof upsertCategoryImageSchema>;
