import { z } from 'zod';
import { MAX_JUST_DROPPED_PRODUCTS } from './just-dropped.model';

const objectIdString = z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'Not a valid product id');

/**
 * Body of `PUT /api/admin/just-dropped`. `productIds` is the display order;
 * an absent list means "no picks", and the storefront then shows the newest products.
 */
export const justDroppedSettingsSchema = z.object({
    productIds: z
        .array(objectIdString)
        .max(MAX_JUST_DROPPED_PRODUCTS, `Choose at most ${MAX_JUST_DROPPED_PRODUCTS} products`)
        .optional(),
});

export type JustDroppedSettingsInput = z.infer<typeof justDroppedSettingsSchema>;
