import { z } from 'zod';
import { MAX_FLASH_SALE_PRODUCTS, MAX_FLASH_SALE_TITLE_LENGTH } from './flash-sale.model';

const objectIdString = z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'Not a valid product id');

/** An ISO date-time, or null/empty to clear it. */
const dateField = z
    .union([z.string().trim().datetime({ offset: true }), z.literal(''), z.null()])
    .optional();

/**
 * Body of `PUT /api/admin/flash-sale`. Every field is optional; a missing field
 * resets to its default (the service owns that, like the announcement bar).
 */
export const flashSaleSettingsSchema = z.object({
    enabled: z.boolean().optional(),
    title: z
        .string()
        .trim()
        .min(1, 'Give Exclusive Offers a title')
        .max(MAX_FLASH_SALE_TITLE_LENGTH, `Title must be ${MAX_FLASH_SALE_TITLE_LENGTH} characters or fewer`)
        .optional(),
    startsAt: dateField,
    endsAt: dateField,
    productIds: z
        .array(objectIdString)
        .max(MAX_FLASH_SALE_PRODUCTS, `Choose at most ${MAX_FLASH_SALE_PRODUCTS} products`)
        .optional(),
    dealProductId: z.union([objectIdString, z.literal(''), z.null()]).optional(),
});

export type FlashSaleSettingsInput = z.infer<typeof flashSaleSettingsSchema>;
