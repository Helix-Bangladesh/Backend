import { z } from 'zod';
import { safeUrlSchema } from '../utils/validation';
import {
  MAX_CATEGORY_BANNER_ALT_LENGTH,
  MAX_CATEGORY_BANNER_URL_LENGTH,
} from './category-banner.model';

const imageUrlField = safeUrlSchema()
  .min(1, 'Image URL is required')
  .max(MAX_CATEGORY_BANNER_URL_LENGTH, `Image URL cannot exceed ${MAX_CATEGORY_BANNER_URL_LENGTH} characters`);

const targetUrlField = safeUrlSchema().max(
  MAX_CATEGORY_BANNER_URL_LENGTH,
  `Target URL cannot exceed ${MAX_CATEGORY_BANNER_URL_LENGTH} characters`
);

const altTextField = z
  .string()
  .trim()
  .max(MAX_CATEGORY_BANNER_ALT_LENGTH, `Alt text cannot exceed ${MAX_CATEGORY_BANNER_ALT_LENGTH} characters`);

export const createCategoryBannerSchema = z.object({
  categorySlug: z
    .string()
    .trim()
    .min(1, 'Category is required')
    .max(80, 'Category slug cannot exceed 80 characters'),
  imageUrl: imageUrlField,
  targetUrl: targetUrlField.optional(),
  altText: altTextField.optional(),
  isActive: z.boolean().optional(),
});

export const updateCategoryBannerSchema = createCategoryBannerSchema.partial();

export type CreateCategoryBannerInput = z.infer<typeof createCategoryBannerSchema>;
export type UpdateCategoryBannerInput = z.infer<typeof updateCategoryBannerSchema>;
