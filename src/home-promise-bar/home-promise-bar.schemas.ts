import { z } from 'zod';
import { safeUrlSchema } from '../utils/validation';
import {
  MAX_HOME_PROMISE_BAR_ALT_LENGTH,
  MAX_HOME_PROMISE_BAR_URL_LENGTH,
} from './home-promise-bar.model';

export const homePromiseBarSettingsSchema = z.object({
  enabled: z.boolean().optional(),
  imageUrl: safeUrlSchema()
    .max(
      MAX_HOME_PROMISE_BAR_URL_LENGTH,
      `Image URL cannot exceed ${MAX_HOME_PROMISE_BAR_URL_LENGTH} characters`
    )
    .optional(),
  mobileImageUrl: safeUrlSchema()
    .max(
      MAX_HOME_PROMISE_BAR_URL_LENGTH,
      `Mobile image URL cannot exceed ${MAX_HOME_PROMISE_BAR_URL_LENGTH} characters`
    )
    .optional(),
  altText: z
    .string()
    .trim()
    .max(
      MAX_HOME_PROMISE_BAR_ALT_LENGTH,
      `Alt text cannot exceed ${MAX_HOME_PROMISE_BAR_ALT_LENGTH} characters`
    )
    .optional(),
});

export type HomePromiseBarSettingsInput = z.infer<typeof homePromiseBarSettingsSchema>;
